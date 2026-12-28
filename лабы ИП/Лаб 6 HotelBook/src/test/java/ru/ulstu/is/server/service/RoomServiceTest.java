package ru.ulstu.is.server.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import ru.ulstu.is.server.api.hotel.HotelRq;
import ru.ulstu.is.server.api.room.RoomRq;
import ru.ulstu.is.server.api.room.RoomRs;
import ru.ulstu.is.server.error.NotFoundException;

@SpringBootTest
@Transactional
class RoomServiceTest {
    @Autowired
    private RoomService service;
    @Autowired
    private HotelService hotelService;

    private Long hotelId;
    private Long otherHotelId;

    @BeforeEach
    void setUp() {
        hotelId = hotelService.create(
                new HotelRq("A", "Адрес", "Город", 4.0, null, null)).id();
        otherHotelId = hotelService.create(
                new HotelRq("B", "Адрес", "Город", 4.0, null, null)).id();
    }

    private RoomRq roomRq(Long hotel, String type, double price) {
        return new RoomRq(hotel, type, 2, price, true, 3, "/uploads/rooms/room.jpg");
    }

    @Test
    void getAllTest() {
        assertEquals(0, service.getAll().size());
        service.create(roomRq(hotelId, "Одноместный", 3500.0));
        service.create(roomRq(hotelId, "Люкс", 8500.0));
        assertEquals(2, service.getAll().size());
    }

    @Test
    void getTest() {
        final RoomRs created = service.create(roomRq(hotelId, "Люкс", 8500.0));
        final RoomRs found = service.get(created.id());
        assertEquals(created.id(), found.id());
        assertEquals("Люкс", found.type());
        assertEquals(hotelId, found.hotelId());
    }

    @Test
    void getNotFoundTest() {
        assertThrows(NotFoundException.class, () -> service.get(0L));
    }

    @Test
    void createTest() {
        final RoomRs created = service.create(roomRq(hotelId, "Люкс", 8500.0));
        assertNotNull(created.id());
        assertEquals(hotelId, created.hotelId());
        assertEquals(8500.0, created.price());
        assertEquals(1, service.getAll().size());
    }

    @Test
    void createHotelNotFoundTest() {
        assertThrows(NotFoundException.class, () -> service.create(roomRq(0L, "Люкс", 8500.0)));
    }

    @Test
    void updateTest() {
        final RoomRs created = service.create(roomRq(hotelId, "Люкс", 8500.0));
        final RoomRs updated = service.update(created.id(), roomRq(hotelId, "Семейный", 10000.0));
        assertEquals(created.id(), updated.id());
        assertEquals("Семейный", updated.type());
        assertEquals(10000.0, service.get(created.id()).price());
        assertEquals(1, service.getAll().size());
    }

    @Test
    void updateMoveToAnotherHotelTest() {
        final RoomRs created = service.create(roomRq(hotelId, "Люкс", 8500.0));
        final RoomRs moved = service.update(created.id(), roomRq(otherHotelId, "Люкс", 8500.0));
        assertEquals(otherHotelId, moved.hotelId());
        assertEquals(otherHotelId, service.get(created.id()).hotelId());
        assertEquals(1, service.getAll().size());
    }

    @Test
    void updateNotFoundTest() {
        assertThrows(NotFoundException.class, () -> service.update(0L, roomRq(hotelId, "Люкс", 8500.0)));
    }

    @Test
    void deleteTest() {
        final RoomRs first = service.create(roomRq(hotelId, "Люкс", 8500.0));
        service.create(roomRq(hotelId, "Семейный", 10000.0));
        final RoomRs deleted = service.delete(first.id());
        assertEquals(first.id(), deleted.id());
        assertEquals(1, service.getAll().size());
        assertThrows(NotFoundException.class, () -> service.get(first.id()));
    }

    @Test
    void deleteNotFoundTest() {
        assertThrows(NotFoundException.class, () -> service.delete(0L));
    }
}
