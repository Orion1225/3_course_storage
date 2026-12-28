package ru.ulstu.is.server.entity;

public interface GuestStatsProjection {
    UserEntity getGuest();

    Long getBookingsCount();

    Double getTotalSpent();
}
