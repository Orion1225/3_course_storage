package ru.ulstu.is.server.repository;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import ru.ulstu.is.server.entity.FileEntity;

public interface FileRepository extends JpaRepository<FileEntity, Long> {
    // Файлы, которые загрузили, но так и не привязали к сущности (старше порога)
    @Query("SELECT f FROM FileEntity f WHERE f.linked = false AND f.createdAt < :threshold")
    List<FileEntity> findOrphanedFiles(@Param("threshold") LocalDateTime threshold);
}
