package ru.ulstu.is.server.api.user;

import ru.ulstu.is.server.entity.GuestStatsProjection;

public record GuestStatsRs(
        UserRs guest,
        Long bookingsCount,
        Double totalSpent) {
    public static GuestStatsRs fromEntity(GuestStatsProjection projection) {
        return new GuestStatsRs(
                UserRs.fromEntity(projection.getGuest()),
                projection.getBookingsCount(),
                projection.getTotalSpent() != null ? projection.getTotalSpent() : 0.0);
    }
}
