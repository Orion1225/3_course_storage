package ru.ulstu.is.server.api.booking;

import ru.ulstu.is.server.configuration.Constants;
import ru.ulstu.is.server.entity.BookingEntity;

public record BookingRs(
        Long id,
        Long userId,
        Long hotelId,
        Long roomId,
        String checkIn,
        String checkOut,
        Integer guests,
        Double totalPrice,
        String status) {
    public static BookingRs fromEntity(BookingEntity entity) {
        return new BookingRs(
                entity.getId(),
                entity.getUser().getId(),
                entity.getRoom().getHotel().getId(),
                entity.getRoom().getId(),
                entity.getCheckIn().format(Constants.DATE_FORMATTER),
                entity.getCheckOut().format(Constants.DATE_FORMATTER),
                entity.getGuests(),
                entity.getTotalPrice(),
                entity.getStatus());
    }
}
