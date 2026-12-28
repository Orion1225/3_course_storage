package ru.ulstu.is.server.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.time.LocalDate;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import ru.ulstu.is.server.api.booking.BookingRq;
import ru.ulstu.is.server.api.hotel.HotelRq;
import ru.ulstu.is.server.api.hotel.HotelRs;
import ru.ulstu.is.server.api.room.RoomRq;
import ru.ulstu.is.server.api.user.UserRq;
import ru.ulstu.is.server.configuration.Constants;
import ru.ulstu.is.server.error.NotFoundException;

@SpringBootTest
@Transactional
class HotelServiceTest {
    @Autowired
    private HotelService service;
    @Autowired
    private RoomService roomService;
    @Autowired
    private UserService userService;
    @Autowired
    private BookingService bookingService;

    private HotelRq hotelRq(String name) {
        return new HotelRq(name, "Невский проспект, 1", "Санкт-Петербург", 4.5, "Описание", "hotel.jpg");
    }

    private void createRoom(Long hotelId, double price, int capacity, boolean available) {
        roomService.create(new RoomRq(hotelId, "Номер", capacity, price, available, available ? 1 : 0, null));
    }

    @Test
    void getAllTest() {
        assertEquals(0, service.getAll().size());
        service.create(hotelRq("A"));
        service.create(hotelRq("B"));
        assertEquals(2, service.getAll().size());
    }

    @Test
    void getPageByCityTest() {
        service.create(hotelRq("A"));
        service.create(new HotelRq("B", "ул. Баумана, 1", "Казань", 4.0, "Описание", "hotel.jpg"));
        final var kazan = service.getPage(0, 10, "каз");
        assertEquals(1, kazan.data().size());
        assertEquals("B", kazan.data().get(0).name());
        assertEquals(2, service.getPage(0, 10, "").data().size());
    }

    @Test
    void getPageTest() {
        for (int i = 1; i <= 5; i++) {
            service.create(hotelRq("Hotel " + i));
        }
        // 5 записей по 2 на странице: 3 страницы, на последней одна запись
        final var first = service.getPage(0, 2);
        assertEquals(2, first.data().size());
        assertEquals(3, first.pages());
        assertEquals(5L, first.items());
        assertEquals(1, service.getPage(2, 2).data().size());
        assertEquals("Hotel 1", first.data().get(0).name());
    }

    @Test
    void getTest() {
        final HotelRs created = service.create(hotelRq("Grand"));
        final HotelRs found = service.get(created.id());
        assertEquals(created.id(), found.id());
        assertEquals("Grand", found.name());
        assertEquals("Санкт-Петербург", found.city());
    }

    @Test
    void getNotFoundTest() {
        assertThrows(NotFoundException.class, () -> service.get(0L));
    }

    @Test
    void createTest() {
        final HotelRs created = service.create(hotelRq("Grand"));
        assertNotNull(created.id());
        assertEquals("Grand", created.name());
        assertEquals(4.5, created.rating());
        assertEquals(1, service.getAll().size());
    }

    @Test
    void updateTest() {
        final HotelRs created = service.create(hotelRq("Old"));
        final HotelRs updated = service.update(created.id(), hotelRq("New"));
        assertEquals(created.id(), updated.id());
        assertEquals("New", updated.name());
        assertNotEquals(created.name(), service.get(created.id()).name());
        assertEquals(1, service.getAll().size());
    }

    @Test
    void updateNotFoundTest() {
        assertThrows(NotFoundException.class, () -> service.update(0L, hotelRq("X")));
    }

    @Test
    void deleteTest() {
        final HotelRs first = service.create(hotelRq("A"));
        service.create(hotelRq("B"));
        final HotelRs deleted = service.delete(first.id());
        assertEquals(first.id(), deleted.id());
        assertEquals(1, service.getAll().size());
        assertThrows(NotFoundException.class, () -> service.get(first.id()));
    }

    @Test
    void deleteRemovesRoomsTest() {
        final HotelRs hotel = service.create(hotelRq("A"));
        createRoom(hotel.id(), 3000.0, 2, true);
        assertEquals(1, roomService.getAll().size());
        service.delete(hotel.id());
        assertEquals(0, roomService.getAll().size());
    }

    @Test
    void deleteNotFoundTest() {
        assertThrows(NotFoundException.class, () -> service.delete(0L));
    }

    @Test
    void getAllHotelsRoomStatsTest() {
        final HotelRs first = service.create(hotelRq("A"));
        final HotelRs second = service.create(hotelRq("B"));
        service.create(hotelRq("C")); // без номеров: в отчёт не попадает

        createRoom(first.id(), 3000.0, 1, true);
        createRoom(first.id(), 5000.0, 2, true);
        createRoom(first.id(), 9000.0, 4, false); // недоступный номер не учитывается
        createRoom(second.id(), 7000.0, 4, true);

        final var stats = service.getAllHotelsRoomStats(1);
        assertEquals(2, stats.size());
        assertEquals(first.id(), stats.get(0).hotel().id());
        assertEquals(2L, stats.get(0).roomsCount());
        assertEquals(4000.0, stats.get(0).avgPrice());
        assertEquals(3000.0, stats.get(0).minPrice());
        assertEquals(5000.0, stats.get(0).maxPrice());

        // фильтр по вместимости: остаются только номера на 4 человека
        final var big = service.getAllHotelsRoomStats(4);
        assertEquals(1, big.size());
        assertEquals(second.id(), big.get(0).hotel().id());
        assertEquals(7000.0, big.get(0).avgPrice());
    }

    @Test
    void getHotelRoomStatsTest() {
        final HotelRs hotel = service.create(hotelRq("A"));
        createRoom(hotel.id(), 3000.0, 1, true);
        createRoom(hotel.id(), 5000.0, 2, true);

        final var stats = service.getHotelRoomStats(hotel.id());
        assertEquals(hotel.id(), stats.hotel().id());
        assertEquals(2L, stats.roomsCount());
        assertEquals(4000.0, stats.avgPrice());
        assertEquals(3000.0, stats.minPrice());
        assertEquals(5000.0, stats.maxPrice());
    }

    @Test
    void getHotelRoomStatsWithoutRoomsTest() {
        final HotelRs hotel = service.create(hotelRq("A"));
        final var stats = service.getHotelRoomStats(hotel.id());
        assertEquals(0L, stats.roomsCount());
        assertEquals(0.0, stats.avgPrice());
    }

    @Test
    void getHotelRoomStatsNotFoundTest() {
        assertThrows(NotFoundException.class, () -> service.getHotelRoomStats(0L));
    }

    @Test
    void getPageByRatingTest() {
        service.create(new HotelRq("Low", "Адрес", "Город", 3.0, null, null));
        final HotelRs high = service.create(hotelRq("High"));

        final var page = service.getPage(0, 10, null, 4.0, null, null, null);

        assertEquals(1, page.items());
        assertEquals(high.id(), page.data().get(0).id());
    }

    @Test
    void getPageByGuestsTest() {
        final Long small = service.create(hotelRq("Small")).id();
        final Long big = service.create(hotelRq("Big")).id();
        roomService.create(new RoomRq(small, "Номер", 1, 3000.0, true, 1, null));
        roomService.create(new RoomRq(big, "Номер", 4, 9000.0, true, 1, null));

        assertEquals(2, service.getPage(0, 10, null, null, null, null, 1).items());
        final var page = service.getPage(0, 10, null, null, null, null, 3);
        assertEquals(1, page.items());
        assertEquals(big, page.data().get(0).id());
    }

    @Test
    void getPageByDatesTest() {
        final Long busyHotel = service.create(hotelRq("Busy")).id();
        final Long freeHotel = service.create(hotelRq("Free")).id();
        final Long busyRoom = roomService.create(new RoomRq(busyHotel, "Люкс", 2, 5000.0, true, 1, null)).id();
        roomService.create(new RoomRq(freeHotel, "Люкс", 2, 5000.0, true, 1, null));
        final Long userId = userService.create(
                new UserRq("Иван", "Иванов", "ivan@example.com", "+79990000001")).id();
        bookingService.create(new BookingRq(
                userId, busyHotel, busyRoom, "10.10.2026", "14.10.2026", 2, 20000.0, Constants.STATUS_CONFIRMED));

        // период пересекается с бронью: свободен только второй отель
        final var page = service.getPage(0, 10, null, null,
                LocalDate.of(2026, 10, 12), LocalDate.of(2026, 10, 15), 2);
        assertEquals(1, page.items());
        assertEquals(freeHotel, page.data().get(0).id());

        // заезд в день выезда предыдущего гостя разрешён
        assertEquals(2, service.getPage(0, 10, null, null,
                LocalDate.of(2026, 10, 14), LocalDate.of(2026, 10, 16), 2).items());
    }

    @Test
    void getPageInvalidDatesTest() {
        assertThrows(IllegalArgumentException.class, () -> service.getPage(0, 10, null, null,
                LocalDate.of(2026, 10, 15), LocalDate.of(2026, 10, 12), null));
        assertThrows(IllegalArgumentException.class, () -> service.getPage(0, 10, null, null,
                LocalDate.of(2026, 10, 15), null, null));
    }
}
