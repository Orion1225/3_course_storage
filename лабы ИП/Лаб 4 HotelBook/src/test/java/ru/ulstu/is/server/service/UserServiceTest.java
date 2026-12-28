package ru.ulstu.is.server.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import ru.ulstu.is.server.api.booking.BookingRq;
import ru.ulstu.is.server.api.hotel.HotelRq;
import ru.ulstu.is.server.api.room.RoomRq;
import ru.ulstu.is.server.api.user.UserRq;
import ru.ulstu.is.server.api.user.UserRs;
import ru.ulstu.is.server.configuration.Constants;
import ru.ulstu.is.server.error.NotFoundException;

@SpringBootTest
@Transactional
class UserServiceTest {
    @Autowired
    private UserService service;
    @Autowired
    private HotelService hotelService;
    @Autowired
    private RoomService roomService;
    @Autowired
    private BookingService bookingService;

    private UserRq userRq(String firstName) {
        return new UserRq(firstName, "Иванов", firstName + "@example.com", "+79990000000");
    }

    @Test
    void getPageTest() {
        for (int i = 1; i <= 5; i++) {
            service.create(userRq("Имя" + i));
        }
        final var first = service.getPage(0, 2);
        assertEquals(2, first.data().size());
        assertEquals(3, first.pages());
        assertEquals(5L, first.items());
        assertEquals(1, service.getPage(2, 2).data().size());
    }

    @Test
    void getAllTest() {
        assertEquals(0, service.getAll().size());
        service.create(userRq("Иван"));
        service.create(userRq("Пётр"));
        assertEquals(2, service.getAll().size());
    }

    @Test
    void getTest() {
        final UserRs created = service.create(userRq("Иван"));
        final UserRs found = service.get(created.id());
        assertEquals(created.id(), found.id());
        assertEquals("Иван", found.firstName());
        assertEquals("Иван@example.com", found.email());
    }

    @Test
    void getNotFoundTest() {
        assertThrows(NotFoundException.class, () -> service.get(0L));
    }

    @Test
    void createTest() {
        final UserRs created = service.create(userRq("Иван"));
        assertNotNull(created.id());
        assertEquals("Иван", created.firstName());
        assertEquals("+79990000000", created.phone());
        assertEquals(1, service.getAll().size());
    }

    @Test
    void updateTest() {
        final UserRs created = service.create(userRq("Иван"));
        final UserRs updated = service.update(created.id(), userRq("Пётр"));
        assertEquals(created.id(), updated.id());
        assertEquals("Пётр", updated.firstName());
        assertNotEquals(created.firstName(), service.get(created.id()).firstName());
        assertEquals(1, service.getAll().size());
    }

    @Test
    void updateNotFoundTest() {
        assertThrows(NotFoundException.class, () -> service.update(0L, userRq("Иван")));
    }

    @Test
    void deleteTest() {
        final UserRs first = service.create(userRq("Иван"));
        service.create(userRq("Пётр"));
        final UserRs deleted = service.delete(first.id());
        assertEquals(first.id(), deleted.id());
        assertEquals(1, service.getAll().size());
        assertThrows(NotFoundException.class, () -> service.get(first.id()));
    }

    @Test
    void deleteRemovesBookingsTest() {
        final UserRs user = service.create(userRq("Иван"));
        final Long hotelId = hotelService.create(new HotelRq("A", "Адрес", "Город", 4.0, null, null)).id();
        final Long roomId = roomService.create(new RoomRq(hotelId, "Люкс", 2, 8500.0, true, 1, null)).id();
        bookingService.create(new BookingRq(user.id(), hotelId, roomId,
                "10.10.2026", "12.10.2026", 2, 17000.0, Constants.STATUS_CONFIRMED));
        assertEquals(1, bookingService.getAll().size());

        service.delete(user.id());
        assertEquals(0, bookingService.getAll().size());
        assertEquals(1, roomService.getAll().size());
    }

    @Test
    void deleteNotFoundTest() {
        assertThrows(NotFoundException.class, () -> service.delete(0L));
    }

    @Test
    void getGuestsStatsTest() {
        final Long hotelId = hotelService.create(new HotelRq("A", "Адрес", "Город", 4.0, null, null)).id();
        final Long roomId = roomService.create(new RoomRq(hotelId, "Люкс", 2, 8500.0, true, 5, null)).id();
        final UserRs ivan = service.create(userRq("Иван"));
        final UserRs petr = service.create(userRq("Пётр"));
        service.create(userRq("Сергей")); // без бронирований

        bookingService.create(new BookingRq(ivan.id(), hotelId, roomId,
                "10.10.2026", "12.10.2026", 2, 17000.0, Constants.STATUS_CONFIRMED));
        bookingService.create(new BookingRq(ivan.id(), hotelId, roomId,
                "20.10.2026", "21.10.2026", 2, 8500.0, Constants.STATUS_CONFIRMED));
        bookingService.create(new BookingRq(petr.id(), hotelId, roomId,
                "15.10.2026", "16.10.2026", 1, 8500.0, Constants.STATUS_CONFIRMED));
        bookingService.create(new BookingRq(petr.id(), hotelId, roomId,
                "25.10.2026", "26.10.2026", 1, 8500.0, Constants.STATUS_CANCELLED)); // отменённое не учитывается

        final var all = service.getGuestsStats(1L);
        assertEquals(2, all.size());
        // сортировка по сумме по убыванию
        assertEquals(ivan.id(), all.get(0).guest().id());
        assertEquals(2L, all.get(0).bookingsCount());
        assertEquals(25500.0, all.get(0).totalSpent());
        assertEquals(petr.id(), all.get(1).guest().id());
        assertEquals(1L, all.get(1).bookingsCount());

        // HAVING: только гости с двумя и более бронированиями
        final var frequent = service.getGuestsStats(2L);
        assertEquals(1, frequent.size());
        assertEquals(ivan.id(), frequent.get(0).guest().id());
    }
}
