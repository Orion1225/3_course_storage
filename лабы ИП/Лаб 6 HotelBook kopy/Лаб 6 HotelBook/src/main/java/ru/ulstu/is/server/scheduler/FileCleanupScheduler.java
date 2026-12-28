package ru.ulstu.is.server.scheduler;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import ru.ulstu.is.server.service.FileService;

/**
 * Раз в сутки удаляет файлы, которые загрузили, но не привязали к отелю или номеру
 * (например, администратор выбрал картинку и закрыл форму без сохранения).
 */
@Component
public class FileCleanupScheduler {
    private final FileService fileService;

    public FileCleanupScheduler(FileService fileService) {
        this.fileService = fileService;
    }

    @Scheduled(cron = "0 0 3 * * ?", zone = "Europe/Samara")
    public void cleanupOrphanedFiles() {
        fileService.cleanupOrphanedFiles();
    }
}
