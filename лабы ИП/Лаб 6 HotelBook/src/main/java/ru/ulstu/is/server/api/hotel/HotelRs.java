package ru.ulstu.is.server.api.hotel;

import ru.ulstu.is.server.entity.HotelEntity;

public record HotelRs(
        Long id,
        String name,
        String address,
        String city,
        Double rating,
        String description,
        String image,
        Long imageId) {
    public static HotelRs fromEntity(HotelEntity entity) {
        return new HotelRs(
                entity.getId(),
                entity.getName(),
                entity.getAddress(),
                entity.getCity(),
                entity.getRating(),
                entity.getDescription(),
                entity.getImage(),
                entity.getImageFile() == null ? null : entity.getImageFile().getId());
    }
}
