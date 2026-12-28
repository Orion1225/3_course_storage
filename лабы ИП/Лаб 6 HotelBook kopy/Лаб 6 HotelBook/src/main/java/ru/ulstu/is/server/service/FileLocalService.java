package ru.ulstu.is.server.service;

import java.io.IOException;
import java.io.InputStream;
import java.net.MalformedURLException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Profile;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import ru.ulstu.is.server.entity.FileEntity;
import ru.ulstu.is.server.error.FileErrorException;
import ru.ulstu.is.server.repository.FileRepository;

/**
 * Хранение файлов в каталоге на диске (используется, когда профиль s3 не включён).
 */
@Service
@Profile("!s3")
class FileLocalService extends FileCommonService {
    private final Path storagePath;

    public FileLocalService(@Value("${storage.path}") String storagePathString, FileRepository repository) {
        super(repository);
        this.storagePath = Paths.get(storagePathString).toAbsolutePath().normalize();
        try {
            Files.createDirectories(this.storagePath);
        } catch (IOException e) {
            throw new FileErrorException("Can't create local storage directory", e);
        }
    }

    // Путь внутри каталога хранилища; выход за его пределы запрещён
    private Path resolve(String path) {
        final Path destination = storagePath.resolve(path).normalize();
        if (!destination.startsWith(storagePath)) {
            throw new FileErrorException("Invalid file path " + path);
        }
        return destination;
    }

    @Override
    protected void writeToStorage(InputStream inputStream, String path) throws IOException {
        Files.copy(inputStream, resolve(path), StandardCopyOption.REPLACE_EXISTING);
    }

    @Override
    protected String getErrorMessage() {
        return "File save on disk error";
    }

    @Override
    @Transactional(readOnly = true)
    public Resource download(Long id) {
        final FileEntity entity = getEntityOrThrow(id);
        try {
            final Resource resource = new UrlResource(resolve(entity.getPath()).toUri());
            if (resource.exists() && resource.isReadable()) {
                return resource;
            }
            throw new FileErrorException("Can't get file " + entity.getPath());
        } catch (MalformedURLException e) {
            throw new FileErrorException("Can't download file from local storage", e);
        }
    }

    @Override
    @Transactional
    public void delete(Long id) {
        final FileEntity entity = getEntityOrThrow(id);
        try {
            Files.deleteIfExists(resolve(entity.getPath()));
            repository.delete(entity);
        } catch (IOException e) {
            throw new FileErrorException("Can't remove file from disk: " + entity.getPath(), e);
        }
    }
}
