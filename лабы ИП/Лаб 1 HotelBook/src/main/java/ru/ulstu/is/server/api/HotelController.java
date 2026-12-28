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
@RequestMapping(Constants.API_URL + HotelController.URL)
public class HotelController {
    public static final String URL = "/hotel";

    private final Logger log = LoggerFactory.getLogger(HotelController.class);
    private final AtomicInteger idGenerator = new AtomicInteger();

    private final ConcurrentLinkedQueue<HotelDto> hotels = new ConcurrentLinkedQueue<>(List.of(
            new HotelDto(
                    idGenerator.incrementAndGet(),
                    "Grand Hotel",
                    "Невский проспект, 25",
                    "Санкт-Петербург",
                    4.8,
                    "Комфортабельный отель в центре города",
                    "grand-hotel.jpg"),
            new HotelDto(
                    idGenerator.incrementAndGet(),
                    "Aurora Hotel",
                    "Лиговский проспект, 40",
                    "Санкт-Петербург",
                    4.5,
                    "Современный отель рядом с центром города",
                    "aurora-hotel.jpg"),
            new HotelDto(
                    idGenerator.incrementAndGet(),
                    "Nevsky Palace",
                    "Невский проспект, 80",
                    "Санкт-Петербург",
                    4.7,
                    "Отель в историческом центре Санкт-Петербурга",
                    "nevsky-palace.png")));

    @GetMapping
    public List<HotelDto> getAll() {
        log.debug("Get all hotels");
        return hotels.stream().toList();
    }

    @GetMapping("/{id}")
    public HotelDto get(@PathVariable int id) {
        log.debug("Get hotel with id {}", id);
        return hotels.stream()
                .filter(hotel -> hotel.getId() == id)
                .findAny()
                .orElseThrow(() -> new NotFoundException("Hotel", id));
    }

    @PostMapping
    public HotelDto create(@RequestBody HotelDto newHotel) {
        log.debug("Create hotel with data {}", newHotel);

        newHotel.setId(idGenerator.incrementAndGet());
        hotels.add(newHotel);

        return newHotel;
    }

    @PutMapping("/{id}")
    public HotelDto edit(@PathVariable int id, @RequestBody HotelDto newHotel) {
        log.debug("Edit hotel with id {} and data {}", id, newHotel);

        final HotelDto existsHotel = get(id);

        existsHotel.setName(newHotel.getName());
        existsHotel.setAddress(newHotel.getAddress());
        existsHotel.setCity(newHotel.getCity());
        existsHotel.setRating(newHotel.getRating());
        existsHotel.setDescription(newHotel.getDescription());
        existsHotel.setImage(newHotel.getImage());

        return existsHotel;
    }

    @DeleteMapping("/{id}")
    public HotelDto delete(@PathVariable int id) {
        log.debug("Delete hotel with id {}", id);

        final HotelDto hotel = get(id);
        hotels.remove(hotel);

        return hotel;
    }
}