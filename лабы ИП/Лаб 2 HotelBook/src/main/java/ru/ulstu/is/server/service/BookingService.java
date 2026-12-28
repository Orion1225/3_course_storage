package ru.ulstu.is.server.service;

import java.util.List;

import org.springframework.stereotype.Service;

import ru.ulstu.is.server.api.booking.BookingRq;
import ru.ulstu.is.server.api.booking.BookingRs;
import ru.ulstu.is.server.entity.BookingEntity;
import ru.ulstu.is.server.error.NotFoundException;
import ru.ulstu.is.server.repository.BookingRepository;

@Service
public class BookingService {
    private final BookingRepository repository;

    public BookingService(BookingRepository repository) {
        this.repository = repository;

        if (repository.findAll().isEmpty()) {
            create(new BookingRq(
                    1L, 1L, 1L,
                    "15.10.2026", "18.10.2026",
                    1, 10500.0, "Подтверждено"));

            create(new BookingRq(
                    2L, 2L, 3L,
                    "20.10.2026", "23.10.2026",
                    2, 25500.0, "Подтверждено"));

            create(new BookingRq(
                    3L, 3L, 5L,
                    "01.11.2026", "05.11.2026",
                    2, 24000.0, "Отменено"));
        }
    }

    private BookingEntity getEntity(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new NotFoundException("Booking", id));
    }

    public List<BookingRs> getAll() {
        return repository.findAll()
                .stream()
                .map(BookingRs::fromEntity)
                .toList();
    }

    public BookingRs get(Long id) {
        return BookingRs.fromEntity(getEntity(id));
    }

    public BookingRs create(BookingRq dto) {
        BookingEntity entity = new BookingEntity();
        fillEntity(entity, dto);

        return BookingRs.fromEntity(repository.save(entity));
    }

    public BookingRs update(Long id, BookingRq dto) {
        BookingEntity entity = getEntity(id);
        fillEntity(entity, dto);

        return BookingRs.fromEntity(repository.save(entity));
    }

    public BookingRs delete(Long id) {
        BookingEntity entity = getEntity(id);
        repository.delete(entity);

        return BookingRs.fromEntity(entity);
    }

    private void fillEntity(BookingEntity entity, BookingRq dto) {
        entity.setUserId(dto.userId());
        entity.setHotelId(dto.hotelId());
        entity.setRoomId(dto.roomId());
        entity.setCheckIn(dto.checkIn());
        entity.setCheckOut(dto.checkOut());
        entity.setGuests(dto.guests());
        entity.setTotalPrice(dto.totalPrice());
        entity.setStatus(dto.status());
    }
}