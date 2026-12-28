package ru.ulstu.is.server.service;

import java.util.List;
import java.util.Optional;

import org.springframework.core.io.Resource;
import org.springframework.web.multipart.MultipartFile;

import ru.ulstu.is.server.api.file.FileRs;
import ru.ulstu.is.server.entity.FileEntity;

/**
 * Работа с файлами. Реализация зависит от профиля: локальный диск (по умолчанию)
 * или S3-совместимое хранилище (профиль s3).
 */
public interface FileService {
    Optional<FileEntity> getEntity(Long id);

    List<FileEntity> getEntities(Iterable<Long> ids);

    FileRs get(Long id);

    FileRs upload(MultipartFile file);

    Resource download(Long id);

    void delete(Long id);

    /**
     * Привязывает загруженный файл newId к сущности вместо current: новый файл
     * помечается привязанным, прежний (если был) удаляется. Возвращает файл,
     * который нужно записать в сущность (null, если файла больше нет).
     * Вызывается из транзакции сервиса сущности.
     */
    FileEntity replace(FileEntity current, Long newId);

    // Удаляет файлы, которые загрузили, но не привязали к сущности
    void cleanupOrphanedFiles();
}
