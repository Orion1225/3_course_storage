package ru.ulstu.is.server.api.file;

import ru.ulstu.is.server.entity.FileEntity;

public record FileRs(
        Long id,
        String name,
        String path,
        String type,
        Long size) {
    public static FileRs fromEntity(FileEntity file) {
        return new FileRs(
                file.getId(),
                file.getName(),
                file.getPath(),
                file.getType(),
                file.getSize());
    }
}
