package ru.ulstu.is.server.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.time.LocalDate;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import ru.ulstu.is.server.api.booking.BookingRq;
import ru.ulstu.is.server.api.booking.BookingRs;
import ru.ulstu.is.server.api.hotel.HotelRq;
import ru.ulstu.is.server.api.room.RoomRq;
import ru.ulstu.is.server.api.user.UserRq;
import ru.ulstu.is.server.configuration.Constants;
import ru.ulstu.is.server.error.NotFoundException;

@SpringBootTest
@Transactional
class BookingServiceTest {
    @Autowired
    private BookingService service;
    @Autowired
    private HotelService hotelService;
    @Autowired
    private RoomService roomService;
    @Autowired
    private UserService userService;

    private Long hotelId;
    private Long roomId;
    private Long otherHotelId;
    private Long otherRoomId;
    private Long userId;
    private Long otherUserId;

    @BeforeEach
    void setUp() {
        hotelId = hotelService.create(new HotelRq("A", "Адрес", "Город", 4.0, null, null)).id();
        otherHotelId = hotelService.create(new HotelRq("B", "Адрес", "Город", 4.0, null, null)).id();
        roomId = roomService.create(new RoomRq(hotelId, "Люкс", 2, 8500.0, true, 5, null)).id();
        otherRoomId = roomService.create(new RoomRq(otherHotelId, "Люкс", 2, 6000.0, true, 5, null)).id();
        userId = userService.create(new UserRq("Иван", "Иванов", "ivan@example.com", "+79990000001")).id();
        otherUserId = userService.create(new UserRq("Пётр", "Петров", "petr@example.com", "+79990000002")).id();
    }

    private BookingRq bookingRq(Long user, Long hotel, Long room, String in, String out, double price,
            String status) {
        return new BookingRq(user, hotel, room, in, out, 2, price, status);
    }

    private BookingRq defaultRq() {
        return bookingRq(userId, hotelId, roomId, "10.10.2026", "12.10.2026", 17000.0, Constants.STATUS_CONFIRMED);
    }

    @Test
    void getAllTest() {
        assertEquals(0, service.getAll().size());
        service.create(defaultRq());
        service.create(defaultRq());
        assertEquals(2, service.getAll().size());
    }

    @Test
    void getTest() {
        final BookingRs created = service.create(defaultRq());
        final BookingRs found = service.get(created.id());
        assertEquals(created.id(), found.id());
        assertEquals(userId, found.userId());
        assertEquals(hotelId, found.hotelId());
        assertEquals(roomId, found.roomId());
        assertEquals("10.10.2026", found.checkIn());
        assertEquals("12.10.2026", found.checkOut());
        assertEquals(17000.0, found.totalPrice());
    }

    @Test
    void getNotFoundTest() {
        assertThrows(NotFoundException.class, () -> service.get(0L));
    }

    @Test
    void createTest() {
        final BookingRs created = service.create(defaultRq());
        assertNotNull(created.id());
        assertEquals(Constants.STATUS_CONFIRMED, created.status());
        assertEquals(1, service.getAll().size());
    }

    @Test
    void createUserNotFoundTest() {
        final BookingRq dto = bookingRq(0L, hotelId, roomId, "10.10.2026", "12.10.2026", 1.0,
                Constants.STATUS_CONFIRMED);
        assertThrows(NotFoundException.class, () -> service.create(dto));
    }

    @Test
    void createRoomNotFoundTest() {
        final BookingRq dto = bookingRq(userId, hotelId, 0L, "10.10.2026", "12.10.2026", 1.0,
                Constants.STATUS_CONFIRMED);
        assertThrows(NotFoundException.class, () -> service.create(dto));
    }

    @Test
    void createRoomFromAnotherHotelTest() {
        final BookingRq dto = bookingRq(userId, hotelId, otherRoomId, "10.10.2026", "12.10.2026", 1.0,
                Constants.STATUS_CONFIRMED);
        assertThrows(IllegalArgumentException.class, () -> service.create(dto));
    }

    @Test
    void createInvalidDatesTest() {
        final BookingRq badFormat = bookingRq(userId, hotelId, roomId, "2026-10-10", "12.10.2026", 1.0,
                Constants.STATUS_CONFIRMED);
        assertThrows(IllegalArgumentException.class, () -> service.create(badFormat));

        final BookingRq badOrder = bookingRq(userId, hotelId, roomId, "12.10.2026", "10.10.2026", 1.0,
                Constants.STATUS_CONFIRMED);
        assertThrows(IllegalArgumentException.class, () -> service.create(badOrder));
    }

    @Test
    void updateTest() {
        final BookingRs created = service.create(defaultRq());
        final BookingRs updated = service.update(created.id(), bookingRq(
                userId, hotelId, roomId, "10.10.2026", "13.10.2026", 25500.0, Constants.STATUS_CANCELLED));
        assertEquals(created.id(), updated.id());
        assertEquals("13.10.2026", updated.checkOut());
        assertEquals(Constants.STATUS_CANCELLED, service.get(created.id()).status());
        assertEquals(1, service.getAll().size());
    }

    @Test
    void updateChangeUserAndRoomTest() {
        final BookingRs created = service.create(defaultRq());
        final BookingRs updated = service.update(created.id(), bookingRq(
                otherUserId, otherHotelId, otherRoomId, "10.10.2026", "12.10.2026", 12000.0,
                Constants.STATUS_CONFIRMED));
        assertEquals(otherUserId, updated.userId());
        assertEquals(otherHotelId, updated.hotelId());
        assertEquals(otherRoomId, updated.roomId());
    }

    @Test
    void updateNotFoundTest() {
        assertThrows(NotFoundException.class, () -> service.update(0L, defaultRq()));
    }

    @Test
    void deleteTest() {
        final BookingRs first = service.create(defaultRq());
        service.create(defaultRq());
        final BookingRs deleted = service.delete(first.id());
        assertEquals(first.id(), deleted.id());
        assertEquals(1, service.getAll().size());
        assertThrows(NotFoundException.class, () -> service.get(first.id()));
    }

    @Test
    void deleteNotFoundTest() {
        assertThrows(NotFoundException.class, () -> service.delete(0L));
    }

    @Test
    void severalBookingsOnSameDatesTest() {
        // в setUp номер создан с availableCount = 5: пять бронирований на одни даты допустимы,
        // шестое должно быть отклонено
        for (int i = 0; i < 5; i++) {
            service.create(defaultRq());
        }
        assertThrows(IllegalArgumentException.class, () -> service.create(defaultRq()));
    }

    @Test
    void freeRoomsCountTest() {
        service.create(defaultRq());
        service.create(defaultRq());

        final var busyDates = roomService.getFree(hotelId, LocalDate.of(2026, 10, 10), LocalDate.of(2026, 10, 12));
        assertEquals(1, busyDates.size());
        assertEquals(5, busyDates.get(0).total());
        assertEquals(2, busyDates.get(0).busy());
        assertEquals(3, busyDates.get(0).free());

        // на другие даты занятых номеров нет, день выезда свободен для заезда
        assertEquals(5, roomService.getFree(hotelId, LocalDate.of(2026, 11, 1), LocalDate.of(2026, 11, 2))
                .get(0).free());
        assertEquals(5, roomService.getFree(hotelId, LocalDate.of(2026, 10, 12), LocalDate.of(2026, 10, 14))
                .get(0).free());
    }

    @Test
    void getHotelsRevenueTest() {
        service.create(bookingRq(userId, hotelId, roomId, "10.10.2026", "12.10.2026", 17000.0,
                Constants.STATUS_CONFIRMED));
        service.create(bookingRq(otherUserId, hotelId, roomId, "20.10.2026", "21.10.2026", 8500.0,
                Constants.STATUS_CONFIRMED));
        service.create(bookingRq(userId, otherHotelId, otherRoomId, "15.10.2026", "16.10.2026", 6000.0,
                Constants.STATUS_CONFIRMED));
        // отменённое бронирование и бронирование вне периода в отчёт не попадают
        service.create(bookingRq(userId, otherHotelId, otherRoomId, "17.10.2026", "18.10.2026", 6000.0,
                Constants.STATUS_CANCELLED));
        service.create(bookingRq(userId, otherHotelId, otherRoomId, "05.12.2026", "06.12.2026", 6000.0,
                Constants.STATUS_CONFIRMED));

        final var report = service.getHotelsRevenue(LocalDate.of(2026, 10, 1), LocalDate.of(2026, 10, 31));
        assertEquals(2, report.size());
        // сортировка по выручке по убыванию
        assertEquals(hotelId, report.get(0).hotel().id());
        assertEquals(2L, report.get(0).bookingsCount());
        assertEquals(25500.0, report.get(0).revenue());
        assertEquals(12750.0, report.get(0).avgBookingPrice());
        assertEquals(otherHotelId, report.get(1).hotel().id());
        assertEquals(1L, report.get(1).bookingsCount());
        assertEquals(6000.0, report.get(1).revenue());
    }

    @Test
    void getHotelsRevenueEmptyPeriodTest() {
        service.create(defaultRq());
        assertEquals(0, service.getHotelsRevenue(LocalDate.of(2027, 1, 1), LocalDate.of(2027, 1, 31)).size());
    }

    @Test
    void getHotelsRevenueInvalidPeriodTest() {
        assertThrows(IllegalArgumentException.class,
                () -> service.getHotelsRevenue(LocalDate.of(2026, 11, 1), LocalDate.of(2026, 10, 1)));
    }

    @Test
    void getPageFilteredTest() {
        service.create(defaultRq());
        service.create(bookingRq(otherUserId, otherHotelId, otherRoomId,
                "11.10.2026", "13.10.2026", 12000.0, Constants.STATUS_CANCELLED));

        assertEquals(2, service.getPage(0, 10, null, null, null, null, null).items());
        assertEquals(1, service.getPage(0, 10, hotelId, null, null, null, null).items());
        assertEquals(1, service.getPage(0, 10, null, Constants.STATUS_CANCELLED, null, null, null).items());
        assertEquals(1, service.getPage(0, 10, null, null, null, null, "петр").items());
        assertEquals(1, service.getPage(0, 10, null, null,
                LocalDate.of(2026, 10, 11), LocalDate.of(2026, 10, 31), null).items());
        assertEquals(0, service.getPage(0, 10, hotelId, Constants.STATUS_CANCELLED, null, null, null).items());
    }

    @Test
    void getPageInvalidPeriodTest() {
        assertThrows(IllegalArgumentException.class, () -> service.getPage(0, 10, null, null,
                LocalDate.of(2026, 11, 1), LocalDate.of(2026, 10, 1), null));
    }
}
