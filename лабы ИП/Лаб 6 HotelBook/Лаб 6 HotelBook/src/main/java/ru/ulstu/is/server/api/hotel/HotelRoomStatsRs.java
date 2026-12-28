package ru.ulstu.is.server.api.hotel;

import ru.ulstu.is.server.entity.HotelRoomStatsProjection;

public record HotelRoomStatsRs(
        HotelRs hotel,
        Long roomsCount,
        Double avgPrice,
        Double minPrice,
        Double maxPrice) {
    public static HotelRoomStatsRs fromEntity(HotelRoomStatsProjection projection) {
        return new HotelRoomStatsRs(
                HotelRs.fromEntity(projection.getHotel()),
                projection.getRoomsCount(),
                projection.getAvgPrice() != null ? Math.round(projection.getAvgPrice() * 100.0) / 100.0 : 0.0,
                projection.getMinPrice() != null ? projection.getMinPrice() : 0.0,
                projection.getMaxPrice() != null ? projection.getMaxPrice() : 0.0);
    }
}
