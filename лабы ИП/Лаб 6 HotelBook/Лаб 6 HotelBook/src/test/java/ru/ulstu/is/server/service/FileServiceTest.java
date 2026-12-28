package ru.ulstu.is.server.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.Base64;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.transaction.annotation.Transactional;

import ru.ulstu.is.server.api.file.FileRs;
import ru.ulstu.is.server.api.hotel.HotelRq;
import ru.ulstu.is.server.api.hotel.HotelRs;
import ru.ulstu.is.server.api.room.RoomRq;
import ru.ulstu.is.server.api.room.RoomRs;
import ru.ulstu.is.server.error.NotFoundException;

@SpringBootTest
@Transactional
class FileServiceTest {
    // PNG 1x1 пиксель
    private static final byte[] PNG = Base64.getDecoder().decode(
            "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==");

    @Autowired
    private FileService service;
    @Autowired
    private HotelService hotelService;
    @Autowired
    private RoomService roomService;

    private MockMultipartFile png(String name) {
        return new MockMultipartFile("file", name, "image/png", PNG);
    }

    private HotelRq hotelRq(Long imageId) {
        return new HotelRq("Отель", "Адрес", "Город", 4.0, null, null, imageId);
    }

    @Test
    void uploadTest() {
        final FileRs file = service.upload(png("photo.png"));

        assertNotNull(file.id());
        assertEquals("photo.png", file.name());
        assertEquals("image/png", file.type());
        assertEquals(PNG.length, file.size());
        assertNotNull(service.download(file.id()));
    }

    @Test
    void uploadUnsupportedTypeTest() {
        final MockMultipartFile text = new MockMultipartFile("file", "note.txt", "text/plain", "hello".getBytes());
        assertThrows(IllegalArgumentException.class, () -> service.upload(text));
    }

    @Test
    void uploadEmptyFileTest() {
        final MockMultipartFile empty = new MockMultipartFile("file", "empty.png", "image/png", new byte[0]);
        assertThrows(IllegalArgumentException.class, () -> service.upload(empty));
    }

    @Test
    void getNotFoundTest() {
        assertThrows(NotFoundException.class, () -> service.get(999999L));
    }

    @Test
    void hotelImageTest() {
        final FileRs file = service.upload(png("a.png"));

        final HotelRs hotel = hotelService.create(hotelRq(file.id()));

        assertEquals(file.id(), hotel.imageId());
        assertEquals(file.id(), hotelService.get(hotel.id()).imageId());
    }

    @Test
    void hotelImageReplaceTest() {
        final FileRs first = service.upload(png("a.png"));
        final FileRs second = service.upload(png("b.png"));
        final HotelRs hotel = hotelService.create(hotelRq(first.id()));

        final HotelRs updated = hotelService.update(hotel.id(), hotelRq(second.id()));

        assertEquals(second.id(), updated.imageId());
        // прежний файл удалён вместе с записью
        assertThrows(NotFoundException.class, () -> service.get(first.id()));
        assertNotNull(service.get(second.id()));
    }

    @Test
    void hotelImageRemoveTest() {
        final FileRs file = service.upload(png("a.png"));
        final HotelRs hotel = hotelService.create(hotelRq(file.id()));

        final HotelRs updated = hotelService.update(hotel.id(), hotelRq(null));

        assertNull(updated.imageId());
        assertThrows(NotFoundException.class, () -> service.get(file.id()));
    }

    @Test
    void hotelImageNotFoundTest() {
        assertThrows(NotFoundException.class, () -> hotelService.create(hotelRq(999999L)));
    }

    @Test
    void hotelDeleteRemovesFilesTest() {
        final FileRs hotelFile = service.upload(png("hotel.png"));
        final FileRs roomFile = service.upload(png("room.png"));
        final HotelRs hotel = hotelService.create(hotelRq(hotelFile.id()));
        final RoomRs room = roomService.create(
                new RoomRq(hotel.id(), "Люкс", 2, 5000.0, true, 1, null, roomFile.id()));
        assertEquals(roomFile.id(), room.imageId());

        hotelService.delete(hotel.id());

        assertThrows(NotFoundException.class, () -> service.get(hotelFile.id()));
        assertThrows(NotFoundException.class, () -> service.get(roomFile.id()));
    }

    @Test
    void roomDeleteRemovesFileTest() {
        final HotelRs hotel = hotelService.create(hotelRq(null));
        final FileRs file = service.upload(png("room.png"));
        final RoomRs room = roomService.create(
                new RoomRq(hotel.id(), "Люкс", 2, 5000.0, true, 1, null, file.id()));

        roomService.delete(room.id());

        assertThrows(NotFoundException.class, () -> service.get(file.id()));
    }

    @Test
    void cleanupKeepsFreshFilesTest() {
        final FileRs file = service.upload(png("fresh.png"));

        service.cleanupOrphanedFiles();

        // файл загружен только что, поэтому срок хранения непривязанных файлов не истёк
        assertNotNull(service.get(file.id()));
    }
}
