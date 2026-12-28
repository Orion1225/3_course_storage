package ru.ulstu.is.server.api.booking;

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
                entity.getUserId(),
                entity.getHotelId(),
                entity.getRoomId(),
                entity.getCheckIn(),
                entity.getCheckOut(),
                entity.getGuests(),
                entity.getTotalPrice(),
                entity.getStatus());
    }
}