package ru.ulstu.is.server.api.booking;

import ru.ulstu.is.server.api.hotel.HotelRs;
import ru.ulstu.is.server.entity.HotelRevenueProjection;

public record HotelRevenueRs(
        HotelRs hotel,
        Long bookingsCount,
        Double revenue,
        Double avgBookingPrice) {
    public static HotelRevenueRs fromEntity(HotelRevenueProjection projection) {
        return new HotelRevenueRs(
                HotelRs.fromEntity(projection.getHotel()),
                projection.getBookingsCount(),
                projection.getRevenue() != null ? projection.getRevenue() : 0.0,
                projection.getAvgBookingPrice() != null
                        ? Math.round(projection.getAvgBookingPrice() * 100.0) / 100.0
                        : 0.0);
    }
}
