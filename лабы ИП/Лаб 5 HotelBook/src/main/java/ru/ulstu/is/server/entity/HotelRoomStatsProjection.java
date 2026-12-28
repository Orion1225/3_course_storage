package ru.ulstu.is.server.entity;

public interface HotelRoomStatsProjection {
    HotelEntity getHotel();

    Long getRoomsCount();

    Double getAvgPrice();

    Double getMinPrice();

    Double getMaxPrice();
}
