package ru.ulstu.is.server.repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import ru.ulstu.is.server.entity.BookingEntity;
import ru.ulstu.is.server.entity.HotelRevenueProjection;

public interface BookingRepository extends JpaRepository<BookingEntity, Long>, JpaSpecificationExecutor<BookingEntity> {

    // Отчёт: выручка по отелям за период (фильтр по статусу и дате заезда,
    // группировка по отелю, COUNT / SUM / AVG).
    @Query("SELECT r.hotel AS hotel, " +
            "       COUNT(b) AS bookingsCount, " +
            "       SUM(b.totalPrice) AS revenue, " +
            "       AVG(b.totalPrice) AS avgBookingPrice " +
            "FROM BookingEntity b JOIN b.room r " +
            "WHERE b.status = :status AND b.checkIn >= :dateFrom AND b.checkIn <= :dateTo " +
            "GROUP BY r.hotel " +
            "ORDER BY SUM(b.totalPrice) DESC")
    List<HotelRevenueProjection> getHotelsRevenue(
            @Param("status") String status,
            @Param("dateFrom") LocalDate dateFrom,
            @Param("dateTo") LocalDate dateTo);

    // Занятость номеров отеля на период: пары (id номера, число подтверждённых броней,
    // пересекающихся с периодом). Условие пересечения то же, что в countOverlappingBookings,
    // поэтому счётчик свободных номеров и проверка при бронировании не расходятся.
    @Query("SELECT b.room.id, COUNT(b) FROM BookingEntity b " +
            "WHERE b.room.hotel.id = :hotelId AND b.status = :status " +
            "AND b.checkIn < :checkOut AND b.checkOut > :checkIn " +
            "GROUP BY b.room.id")
    List<Object[]> countBusyByHotel(
            @Param("hotelId") Long hotelId,
            @Param("status") String status,
            @Param("checkIn") LocalDate checkIn,
            @Param("checkOut") LocalDate checkOut);

    // Сколько подтверждённых броней номера пересекаются с периодом [checkIn,
    // checkOut).
    // День выезда одного гостя свободен для заезда другого.
    // excludeId исключает саму редактируемую бронь из подсчёта.
    @Query("SELECT COUNT(b) FROM BookingEntity b " +
            "WHERE b.room.id = :roomId AND b.status = :status " +
            "AND b.checkIn < :checkOut AND b.checkOut > :checkIn " +
            "AND b.id <> :excludeId")
    long countOverlappingBookings(
            @Param("roomId") Long roomId,
            @Param("status") String status,
            @Param("checkIn") LocalDate checkIn,
            @Param("checkOut") LocalDate checkOut,
            @Param("excludeId") Long excludeId);

    // «Мои бронирования»: бронирования, созданные от имени учётной записи
    Page<BookingEntity> findByAccountId(Long accountId, Pageable pageable);

    // Бронирование учётной записи по id (чужое не находится)
    Optional<BookingEntity> findByIdAndAccountId(Long id, Long accountId);
}
