package ru.ulstu.is.server.api.hotel;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record HotelRq(
        @NotBlank @Size(max = 150) String name,

        @NotBlank @Size(max = 250) String address,

        @NotBlank @Size(max = 100) String city,

        @NotNull @DecimalMin("0.0") @DecimalMax("5.0") Double rating,

        @Size(max = 1000) String description,

        @Size(max = 255) String image,
        // id загруженного файла изображения (POST /api/1.0/file); null - без загруженного изображения
        Long imageId) {
    // Конструктор без imageId: отель без загруженного изображения
    public HotelRq(String name, String address, String city, Double rating, String description, String image) {
        this(name, address, city, rating, description, image, null);
    }
}