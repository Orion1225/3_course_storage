package ru.ulstu.is.server.api.room;

import ru.ulstu.is.server.entity.RoomEntity;

public record RoomRs(
        Long id,
        Long hotelId,
        String type,
        Integer capacity,
        Double price,
        Boolean available,
        Integer availableCount,
        String image) {
    public static RoomRs fromEntity(RoomEntity entity) {
        return new RoomRs(
                entity.getId(),
                entity.getHotel().getId(),
                entity.getType(),
                entity.getCapacity(),
                entity.getPrice(),
                entity.getAvailable(),
                entity.getAvailableCount(),
                entity.getImage());
    }
}
