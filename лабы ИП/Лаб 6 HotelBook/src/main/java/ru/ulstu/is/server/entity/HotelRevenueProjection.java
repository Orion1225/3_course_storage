package ru.ulstu.is.server.entity;

public interface HotelRevenueProjection {
    HotelEntity getHotel();

    Long getBookingsCount();

    Double getRevenue();

    Double getAvgBookingPrice();
}
