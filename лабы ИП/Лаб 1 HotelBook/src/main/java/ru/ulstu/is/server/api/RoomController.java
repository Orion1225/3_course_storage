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
@RequestMapping(Constants.API_URL + RoomController.URL)
public class RoomController {
    public static final String URL = "/room";

    private final Logger log = LoggerFactory.getLogger(RoomController.class);
    private final AtomicInteger idGenerator = new AtomicInteger();

    private final ConcurrentLinkedQueue<RoomDto> rooms = new ConcurrentLinkedQueue<>(List.of(
            new RoomDto(
                    idGenerator.incrementAndGet(),
                    1,
                    "Одноместный",
                    1,
                    3500.0,
                    true,
                    5,
                    "/uploads/rooms/single.jpg"),

            new RoomDto(
                    idGenerator.incrementAndGet(),
                    1,
                    "Двухместный",
                    2,
                    5500.0,
                    true,
                    4,
                    "/uploads/rooms/double_together.jpg"),
            new RoomDto(
                    idGenerator.incrementAndGet(),
                    2,
                    "Люкс",
                    2,
                    8500.0,
                    true,
                    3,
                    "/uploads/rooms/lux.jpg"),
            new RoomDto(
                    idGenerator.incrementAndGet(),
                    2,
                    "Семейный",
                    4,
                    10000.0,
                    false,
                    0,
                    "/uploads/rooms/family.jpg"),
            new RoomDto(
                    idGenerator.incrementAndGet(),
                    3,
                    "Двухместный раздельный",
                    2,
                    6000.0,
                    true,
                    5,
                    "/uploads/rooms/double_separate.jpg")));

    @GetMapping
    public List<RoomDto> getAll() {
        log.debug("Get all rooms");
        return rooms.stream().toList();
    }

    @GetMapping("/{id}")
    public RoomDto get(@PathVariable int id) {
        log.debug("Get room with id {}", id);
        return rooms.stream()
                .filter(room -> room.getId() == id)
                .findAny()
                .orElseThrow(() -> new NotFoundException("Room", id));
    }

    @PostMapping
    public RoomDto create(@RequestBody RoomDto newRoom) {
        log.debug("Create room with data {}", newRoom);

        newRoom.setId(idGenerator.incrementAndGet());
        rooms.add(newRoom);

        return newRoom;
    }

    @PutMapping("/{id}")
    public RoomDto edit(@PathVariable int id, @RequestBody RoomDto newRoom) {
        log.debug("Edit room with id {} and data {}", id, newRoom);

        final RoomDto existsRoom = get(id);

        existsRoom.setHotelId(newRoom.getHotelId());
        existsRoom.setType(newRoom.getType());
        existsRoom.setCapacity(newRoom.getCapacity());
        existsRoom.setPrice(newRoom.getPrice());
        existsRoom.setAvailable(newRoom.getAvailable());
        existsRoom.setAvailableCount(newRoom.getAvailableCount());
        existsRoom.setImage(newRoom.getImage());

        return existsRoom;
    }

    @DeleteMapping("/{id}")
    public RoomDto delete(@PathVariable int id) {
        log.debug("Delete room with id {}", id);

        final RoomDto room = get(id);
        rooms.remove(room);

        return room;
    }
}