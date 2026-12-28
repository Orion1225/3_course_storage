package ru.ulstu.is.server.api.room;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;

public record RoomRq(
        @NotNull @Positive Long hotelId,
        @NotBlank String type,
        @NotNull @Positive Integer capacity,
        @NotNull @PositiveOrZero Double price,
        @NotNull Boolean available,
        @NotNull @PositiveOrZero Integer availableCount,
        @Size(max = 500) String image) {
}