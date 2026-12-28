package ru.ulstu.is.server.entity;

import java.util.Objects;

import org.hibernate.Hibernate;

import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.MappedSuperclass;

@MappedSuperclass
public abstract class BaseEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE)
    protected Long id;

    protected BaseEntity() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    // hashCode не зависит от id: id появляется только после сохранения,
    // и сущность, уже лежащая в HashSet, иначе "потеряется" в коллекции.
    @Override
    public int hashCode() {
        return Hibernate.getClass(this).hashCode();
    }

    @Override
    public boolean equals(Object obj) {
        if (this == obj) {
            return true;
        }
        if (!(obj instanceof BaseEntity other)) {
            return false;
        }
        if (Hibernate.getClass(this) != Hibernate.getClass(other)) {
            return false;
        }
        return getId() != null && Objects.equals(getId(), other.getId());
    }
}
