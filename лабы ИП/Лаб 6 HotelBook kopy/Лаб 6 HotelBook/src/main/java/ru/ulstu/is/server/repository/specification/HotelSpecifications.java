package ru.ulstu.is.server.repository.specification;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

import org.springframework.data.jpa.domain.Specification;

import jakarta.persistence.criteria.Predicate;
import jakarta.persistence.criteria.Root;
import jakarta.persistence.criteria.Subquery;
import ru.ulstu.is.server.configuration.Constants;
import ru.ulstu.is.server.entity.BookingEntity;
import ru.ulstu.is.server.entity.HotelEntity;
import ru.ulstu.is.server.entity.RoomEntity;

/**
 * Условия отбора отелей. Каждое условие необязательно: если параметр не задан,
 * он в запросе не участвует.
 */
public final class HotelSpecifications {
    private HotelSpecifications() {
    }

    /**
     * @param city      часть названия города (без учёта регистра)
     * @param minRating минимальный рейтинг отеля
     * @param checkIn   дата заезда; работает вместе с checkOut
     * @param checkOut  дата выезда; работает вместе с checkIn
     * @param guests    число гостей: нужен доступный номер такой вместимости
     *                  (если заданы даты, то свободный на эти даты)
     */
    public static Specification<HotelEntity> filter(
            String city, Double minRating, LocalDate checkIn, LocalDate checkOut, Integer guests) {
        return (root, query, cb) -> {
            final List<Predicate> predicates = new ArrayList<>();

            if (city != null && !city.isBlank()) {
                predicates.add(cb.like(
                        cb.lower(root.<String>get("city")),
                        "%" + city.trim().toLowerCase() + "%"));
            }
            if (minRating != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.<Double>get("rating"), minRating));
            }

            final boolean byDates = checkIn != null && checkOut != null;
            if (guests != null || byDates) {
                final int capacity = guests == null ? 1 : guests;

                // EXISTS: у отеля есть доступный номер нужной вместимости ...
                final Subquery<Long> rooms = query.subquery(Long.class);
                final Root<RoomEntity> room = rooms.from(RoomEntity.class);
                final List<Predicate> roomPredicates = new ArrayList<>();
                roomPredicates.add(cb.equal(room.get("hotel"), root));
                roomPredicates.add(cb.isTrue(room.<Boolean>get("available")));
                roomPredicates.add(cb.greaterThanOrEqualTo(room.<Integer>get("capacity"), capacity));

                if (byDates) {
                    // ... и число подтверждённых броней, пересекающихся с периодом,
                    // меньше числа номеров этого типа. День выезда свободен для заезда.
                    final Subquery<Long> busy = rooms.subquery(Long.class);
                    final Root<BookingEntity> booking = busy.from(BookingEntity.class);
                    busy.select(cb.count(booking)).where(
                            cb.equal(booking.get("room"), room),
                            cb.equal(booking.<String>get("status"), Constants.STATUS_CONFIRMED),
                            cb.lessThan(booking.<LocalDate>get("checkIn"), checkOut),
                            cb.greaterThan(booking.<LocalDate>get("checkOut"), checkIn));
                    roomPredicates.add(cb.lt(busy, room.<Integer>get("availableCount")));
                }

                rooms.select(room.<Long>get("id")).where(roomPredicates.toArray(new Predicate[0]));
                predicates.add(cb.exists(rooms));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }
}
