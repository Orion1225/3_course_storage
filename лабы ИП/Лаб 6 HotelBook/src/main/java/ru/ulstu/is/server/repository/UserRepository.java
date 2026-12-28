package ru.ulstu.is.server.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import ru.ulstu.is.server.entity.GuestStatsProjection;
import ru.ulstu.is.server.entity.UserEntity;

public interface UserRepository extends JpaRepository<UserEntity, Long> {

    // Отчёт: гости с количеством и суммой бронирований с заданным статусом;
    // HAVING отсекает гостей, у которых бронирований меньше минимума.
    @Query("SELECT u AS guest, " +
            "       COUNT(b) AS bookingsCount, " +
            "       SUM(b.totalPrice) AS totalSpent " +
            "FROM UserEntity u JOIN u.bookings b " +
            "WHERE b.status = :status " +
            "GROUP BY u " +
            "HAVING COUNT(b) >= :minBookings " +
            "ORDER BY SUM(b.totalPrice) DESC")
    List<GuestStatsProjection> getGuestsStatistics(
            @Param("status") String status,
            @Param("minBookings") Long minBookings);

    // Профиль гостя учётной записи
    Optional<UserEntity> findByAccountId(Long accountId);
}
