package ru.ulstu.is.server.api.booking;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;

public record BookingRq(
        @NotNull @Positive Long userId,
        @NotNull @Positive Long hotelId,
        @NotNull @Positive Long roomId,
        @NotBlank String checkIn,
        @NotBlank String checkOut,
        @NotNull @Positive Integer guests,
        @NotNull @PositiveOrZero Double totalPrice,
        @NotBlank String status) {
}