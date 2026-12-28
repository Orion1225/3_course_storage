package ru.ulstu.is.server.api;

import java.util.List;
import java.util.concurrent.ConcurrentLinkedQueue;
import java.util.concurrent.atomic.AtomicInteger;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import ru.ulstu.is.server.configuration.Constants;

@RestController
@RequestMapping(Constants.API_URL + BookingController.URL)
public class BookingController {
    public static final String URL = "/booking";

    private final Logger log = LoggerFactory.getLogger(BookingController.class);
    private final AtomicInteger idGenerator = new AtomicInteger();

    private final ConcurrentLinkedQueue<BookingDto> bookings = new ConcurrentLinkedQueue<>(List.of(
            new BookingDto(
                    idGenerator.incrementAndGet(),
                    1,
                    1,
                    1,
                    "15.10.2026",
                    "18.10.2026",
                    1,
                    10500.0,
                    "Подтверждено"),
            new BookingDto(
                    idGenerator.incrementAndGet(),
                    2,
                    2,
                    3,
                    "20.10.2026",
                    "23.10.2026",
                    2,
                    25500.0,
                    "Подтверждено"),
            new BookingDto(
                    idGenerator.incrementAndGet(),
                    3,
                    3,
                    5,
                    "01.11.2026",
                    "05.11.2026",
                    2,
                    24000.0,
                    "Отменено")));

    @GetMapping
    public List<BookingDto> getAll() {
        log.debug("Get all bookings");
        return bookings.stream().toList();
    }

    @GetMapping("/{id}")
    public BookingDto get(@PathVariable int id) {
        log.debug("Get booking with id {}", id);
        return bookings.stream()
                .filter(booking -> booking.getId() == id)
                .findAny()
                .orElseThrow(() -> new NotFoundException("Booking", id));
    }

    @PostMapping
    public BookingDto create(@RequestBody BookingDto newBooking) {
        log.debug("Create booking with data {}", newBooking);

        newBooking.setId(idGenerator.incrementAndGet());
        bookings.add(newBooking);

        return newBooking;
    }

    @PutMapping("/{id}")
    public BookingDto edit(@PathVariable int id, @RequestBody BookingDto newBooking) {
        log.debug("Edit booking with id {} and data {}", id, newBooking);

        final BookingDto existsBooking = get(id);

        existsBooking.setUserId(newBooking.getUserId());
        existsBooking.setHotelId(newBooking.getHotelId());
        existsBooking.setRoomId(newBooking.getRoomId());
        existsBooking.setCheckIn(newBooking.getCheckIn());
        existsBooking.setCheckOut(newBooking.getCheckOut());
        existsBooking.setGuests(newBooking.getGuests());
        existsBooking.setTotalPrice(newBooking.getTotalPrice());
        existsBooking.setStatus(newBooking.getStatus());

        return existsBooking;
    }

    @DeleteMapping("/{id}")
    public BookingDto delete(@PathVariable int id) {
        log.debug("Delete booking with id {}", id);

        final BookingDto booking = get(id);
        bookings.remove(booking);

        return booking;
    }
}