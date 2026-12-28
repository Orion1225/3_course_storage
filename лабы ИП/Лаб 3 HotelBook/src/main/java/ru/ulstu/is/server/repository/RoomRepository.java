package ru.ulstu.is.server.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import ru.ulstu.is.server.entity.RoomEntity;

public interface RoomRepository extends JpaRepository<RoomEntity, Long> {
}
