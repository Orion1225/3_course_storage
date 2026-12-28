package ru.ulstu.is.server.service;

import java.io.BufferedInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.List;
import java.util.Objects;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;

import org.apache.tika.Tika;
import org.apache.tika.metadata.Metadata;
import org.apache.tika.metadata.TikaCoreProperties;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import ru.ulstu.is.server.api.file.FileRs;
import ru.ulstu.is.server.entity.FileEntity;
import ru.ulstu.is.server.error.FileErrorException;
import ru.ulstu.is.server.error.NotFoundException;
import ru.ulstu.is.server.repository.FileRepository;

/**
 * Общая часть работы с файлами: метаданные хранятся в БД, а сохранение самого
 * содержимого выполняют наследники (диск или S3).
 */
abstract class FileCommonService implements FileService {
    private static final Logger log = LoggerFactory.getLogger(FileCommonService.class);

    // Принимаются только растровые изображения (svg не допускается: в нём могут быть скрипты)
    private static final Set<String> ALLOWED_TYPES = Set.of(
            "image/jpeg", "image/png", "image/gif", "image/webp");

    // Через сколько часов удаляются непривязанные файлы
    private static final long ORPHAN_TTL_HOURS = 24;

    private final Tika tika;
    protected final FileRepository repository;

    protected FileCommonService(FileRepository repository) {
        this.tika = new Tika();
        this.repository = repository;
    }

    // Тип определяется по содержимому файла, а не по расширению или заголовку запроса
    protected String getMimeType(MultipartFile file) {
        try (
                final InputStream is = file.getInputStream();
                final BufferedInputStream bis = new BufferedInputStream(is)) {
            bis.mark(8192);
            final Metadata metadata = new Metadata();
            metadata.set(TikaCoreProperties.RESOURCE_NAME_KEY, file.getOriginalFilename());
            return tika.detect(bis, metadata);
        } catch (IOException e) {
            return null;
        }
    }

    @Override
    @Transactional(propagation = Propagation.MANDATORY)
    public Optional<FileEntity> getEntity(Long id) {
        return repository.findById(id);
    }

    @Transactional(propagation = Propagation.MANDATORY)
    public FileEntity getEntityOrThrow(Long id) {
        return repository.findById(id).orElseThrow(() -> new NotFoundException("File", id));
    }

    @Override
    public List<FileEntity> getEntities(Iterable<Long> ids) {
        return repository.findAllById(ids);
    }

    @Override
    @Transactional(readOnly = true)
    public FileRs get(Long id) {
        return FileRs.fromEntity(getEntityOrThrow(id));
    }

    protected abstract void writeToStorage(InputStream inputStream, String path) throws IOException;

    protected abstract String getErrorMessage();

    @Override
    @Transactional
    public FileRs upload(MultipartFile file) {
        if (file.isEmpty()) {
            throw new IllegalArgumentException("Empty file");
        }
        final String mimeType = getMimeType(file);
        if (mimeType == null || !ALLOWED_TYPES.contains(mimeType)) {
            throw new IllegalArgumentException("Unsupported file type. Allowed: JPEG, PNG, GIF, WEBP");
        }
        try (final InputStream inputStream = file.getInputStream()) {
            final String name = Optional.ofNullable(file.getOriginalFilename()).orElse("unnamed");
            final String ext = Optional.ofNullable(StringUtils.getFilenameExtension(name)).orElse("tmp");
            final String path = UUID.randomUUID() + "." + ext;
            this.writeToStorage(inputStream, path);

            final FileEntity entity = new FileEntity();
            entity.setName(name);
            entity.setPath(path);
            entity.setType(mimeType);
            entity.setSize(file.getSize());
            return FileRs.fromEntity(repository.save(entity));
        } catch (IOException e) {
            throw new FileErrorException(this.getErrorMessage(), e);
        }
    }

    @Override
    @Transactional(propagation = Propagation.MANDATORY)
    public FileEntity replace(FileEntity current, Long newId) {
        final Long currentId = current == null ? null : current.getId();
        if (Objects.equals(currentId, newId)) {
            return current;
        }
        FileEntity next = null;
        if (newId != null) {
            next = getEntityOrThrow(newId);
            next.setLinked(true);
        }
        if (currentId != null) {
            delete(currentId);
        }
        return next;
    }

    @Override
    @Transactional
    public void cleanupOrphanedFiles() {
        final LocalDateTime threshold = LocalDateTime.now(ZoneId.systemDefault()).minusHours(ORPHAN_TTL_HOURS);
        final List<FileEntity> orphanedFiles = repository.findOrphanedFiles(threshold);
        if (orphanedFiles.isEmpty()) {
            return;
        }
        log.info("{} orphaned files found for deletion", orphanedFiles.size());
        for (FileEntity file : orphanedFiles) {
            try {
                delete(file.getId());
                log.debug("File {} (id: {}) deleted by scheduler", file.getName(), file.getId());
            } catch (FileErrorException e) {
                log.error(e.getMessage(), e);
            }
        }
        log.info("Orphaned files cleanup completed");
    }
}
