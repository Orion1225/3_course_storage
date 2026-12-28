package ru.ulstu.is.server.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import ru.ulstu.is.server.entity.HotelEntity;
import ru.ulstu.is.server.entity.HotelRoomStatsProjection;

public interface HotelRepository extends JpaRepository<HotelEntity, Long>, JpaSpecificationExecutor<HotelEntity> {

    // Постраничный поиск отелей по части названия города (без учёта регистра)
    Page<HotelEntity> findByCityContainingIgnoreCase(String city, Pageable pageable);

    // Отчёт: по каждому отелю количество и цены доступных номеров
    // (фильтрация по доступности и вместимости, группировка по отелю, агрегаты).
    @Query("SELECT h AS hotel, " +
            "       COUNT(r) AS roomsCount, " +
            "       AVG(r.price) AS avgPrice, " +
            "       MIN(r.price) AS minPrice, " +
            "       MAX(r.price) AS maxPrice " +
            "FROM HotelEntity h JOIN h.rooms r " +
            "WHERE r.available = true AND r.capacity >= :minCapacity " +
            "GROUP BY h " +
            "ORDER BY h.id ASC")
    List<HotelRoomStatsProjection> getAllHotelsRoomStatistics(@Param("minCapacity") Integer minCapacity);

    @Query("SELECT h AS hotel, " +
            "       COUNT(r) AS roomsCount, " +
            "       AVG(r.price) AS avgPrice, " +
            "       MIN(r.price) AS minPrice, " +
            "       MAX(r.price) AS maxPrice " +
            "FROM HotelEntity h JOIN h.rooms r " +
            "WHERE r.available = true AND h.id = :hotelId " +
            "GROUP BY h")
    Optional<HotelRoomStatsProjection> getHotelRoomStatistics(@Param("hotelId") Long hotelId);
}
