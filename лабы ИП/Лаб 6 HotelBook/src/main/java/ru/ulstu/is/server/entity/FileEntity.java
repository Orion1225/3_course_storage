package ru.ulstu.is.server.entity;

import java.time.LocalDateTime;

import org.hibernate.annotations.CreationTimestamp;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;

/**
 * Метаданные загруженного файла. Сам файл лежит в хранилище (на диске или в S3)
 * под именем path, а сущности (отель, номер) ссылаются на эту запись.
 */
@Entity
@Table(name = "file_storage")
public class FileEntity extends BaseEntity {
    // исходное имя файла
    @Column(nullable = false)
    private String name;

    // имя файла в хранилище (UUID + расширение)
    @Column(nullable = false)
    private String path;

    // MIME-тип, определённый по содержимому файла
    @Column(nullable = false, length = 100)
    private String type;

    @Column(nullable = false)
    private Long size;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    // true, если файл привязан к сущности; непривязанные файлы удаляет планировщик
    @Column(nullable = false)
    private boolean linked = false;

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getPath() {
        return path;
    }

    public void setPath(String path) {
        this.path = path;
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public Long getSize() {
        return size;
    }

    public void setSize(Long size) {
        this.size = size;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public boolean isLinked() {
        return linked;
    }

    public void setLinked(boolean linked) {
        this.linked = linked;
    }

    @Override
    public int hashCode() {
        return super.hashCode();
    }

    @Override
    public boolean equals(Object obj) {
        return super.equals(obj);
    }
}
