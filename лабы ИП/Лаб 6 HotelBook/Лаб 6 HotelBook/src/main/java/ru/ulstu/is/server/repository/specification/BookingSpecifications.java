package ru.ulstu.is.server.repository.specification;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

import org.springframework.data.jpa.domain.Specification;

import jakarta.persistence.criteria.Path;
import jakarta.persistence.criteria.Predicate;
import ru.ulstu.is.server.entity.BookingEntity;

/**
 * Условия отбора бронирований. Каждое условие необязательно: если параметр не
 * задан, он в запросе не участвует.
 */
public final class BookingSpecifications {
    private BookingSpecifications() {
    }

    /**
     * @param hotelId  отель, в котором забронирован номер
     * @param status   статус брони
     * @param dateFrom дата заезда не раньше этой даты
     * @param dateTo   дата заезда не позже этой даты
     * @param guest    часть фамилии или имени гостя (без учёта регистра)
     */
    public static Specification<BookingEntity> filter(
            Long hotelId, String status, LocalDate dateFrom, LocalDate dateTo, String guest) {
        return (root, query, cb) -> {
            final List<Predicate> predicates = new ArrayList<>();

            if (hotelId != null) {
                final Path<Long> hotel = root.get("room").get("hotel").get("id");
                predicates.add(cb.equal(hotel, hotelId));
            }
            if (status != null && !status.isBlank()) {
                predicates.add(cb.equal(root.<String>get("status"), status));
            }
            if (dateFrom != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.<LocalDate>get("checkIn"), dateFrom));
            }
            if (dateTo != null) {
                predicates.add(cb.lessThanOrEqualTo(root.<LocalDate>get("checkIn"), dateTo));
            }
            if (guest != null && !guest.isBlank()) {
                final String pattern = "%" + guest.trim().toLowerCase() + "%";
                final Path<String> lastName = root.get("user").get("lastName");
                final Path<String> firstName = root.get("user").get("firstName");
                predicates.add(cb.or(
                        cb.like(cb.lower(lastName), pattern),
                        cb.like(cb.lower(firstName), pattern)));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }
}
