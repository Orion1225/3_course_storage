package ru.ulstu.is.server.service;

import java.util.List;

import org.springframework.stereotype.Service;

import ru.ulstu.is.server.error.NotFoundException;
import ru.ulstu.is.server.api.room.RoomRq;
import ru.ulstu.is.server.api.room.RoomRs;
import ru.ulstu.is.server.entity.RoomEntity;
import ru.ulstu.is.server.repository.RoomRepository;

@Service
public class RoomService {
    private final RoomRepository repository;

    public RoomService(RoomRepository repository) {
        this.repository = repository;

        if (repository.findAll().isEmpty()) {
            create(new RoomRq(
                    1L,
                    "Одноместный",
                    1,
                    3500.0,
                    true,
                    5,
                    "/uploads/rooms/single.jpg"));

            create(new RoomRq(
                    1L,
                    "Двухместный",
                    2,
                    5500.0,
                    true,
                    4,
                    "/uploads/rooms/double_together.jpg"));

            create(new RoomRq(
                    2L,
                    "Люкс",
                    2,
                    8500.0,
                    true,
                    3,
                    "/uploads/rooms/lux.jpg"));

            create(new RoomRq(
                    2L, "Семейный", 4,
                    10000.0,
                    false,
                    0,
                    "/uploads/rooms/family.jpg"));

            create(new RoomRq(
                    3L,
                    "Двухместный раздельный",
                    2, 6000.0,
                    true,
                    5,
                    "/uploads/rooms/double_separate.jpg"));
        }
    }

    private RoomEntity getEntity(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new NotFoundException("Room", id));
    }

    public List<RoomRs> getAll() {
        return repository.findAll()
                .stream()
                .map(RoomRs::fromEntity)
                .toList();
    }

    public RoomRs get(Long id) {
        return RoomRs.fromEntity(getEntity(id));
    }

    public RoomRs create(RoomRq dto) {
        RoomEntity entity = new RoomEntity();
        fillEntity(entity, dto);

        return RoomRs.fromEntity(repository.save(entity));
    }

    public RoomRs update(Long id, RoomRq dto) {
        RoomEntity entity = getEntity(id);
        fillEntity(entity, dto);

        return RoomRs.fromEntity(repository.save(entity));
    }

    public RoomRs delete(Long id) {
        RoomEntity entity = getEntity(id);
        repository.delete(entity);

        return RoomRs.fromEntity(entity);
    }

    private void fillEntity(RoomEntity entity, RoomRq dto) {
        entity.setHotelId(dto.hotelId());
        entity.setType(dto.type());
        entity.setCapacity(dto.capacity());
        entity.setPrice(dto.price());
        entity.setAvailable(dto.available());
        entity.setAvailableCount(dto.availableCount());
        entity.setImage(dto.image());
    }
}