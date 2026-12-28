package ru.ulstu.is.server.api;

import java.util.List;

import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import ru.ulstu.is.server.api.hotel.HotelRoomStatsRs;
import ru.ulstu.is.server.api.hotel.HotelRq;
import ru.ulstu.is.server.api.hotel.HotelRs;
import ru.ulstu.is.server.api.PageRs;
import ru.ulstu.is.server.configuration.Constants;
import ru.ulstu.is.server.service.HotelService;

@RestController
@RequestMapping(Constants.API_URL + HotelController.URL)
public class HotelController {
    public static final String URL = "/hotel";

    private final HotelService hotelService;

    public HotelController(HotelService hotelService) {
        this.hotelService = hotelService;
    }

    // С пагинацией: GET /hotel?page=1&size=10 (страницы нумеруются с 1)
    @GetMapping
    public PageRs<HotelRs> getPage(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = Constants.PAGE_SIZE + "") int size) {
        final var currentPage = Math.max(page, 1) - 1;
        final var currentSize = Math.max(size, 1);
        return hotelService.getPage(currentPage, currentSize);
    }

    // Без пагинации: GET /hotel/all (для выпадающих списков и сравнения производительности)
    @GetMapping("/all")
    public List<HotelRs> getAll() {
        return hotelService.getAll();
    }

    @GetMapping("/stats")
    public List<HotelRoomStatsRs> getAllStats(
            @RequestParam(defaultValue = "1") Integer minCapacity) {
        return hotelService.getAllHotelsRoomStats(minCapacity);
    }

    @GetMapping("/{id}/stats")
    public HotelRoomStatsRs getStats(@PathVariable Long id) {
        return hotelService.getHotelRoomStats(id);
    }

    @GetMapping("/{id}")
    public HotelRs get(@PathVariable Long id) {
        return hotelService.get(id);
    }

    @PostMapping
    public HotelRs create(@RequestBody @Valid HotelRq dto) {
        return hotelService.create(dto);
    }

    @PutMapping("/{id}")
    public HotelRs update(
            @PathVariable Long id,
            @RequestBody @Valid HotelRq dto) {
        return hotelService.update(id, dto);
    }

    @DeleteMapping("/{id}")
    public HotelRs delete(@PathVariable Long id) {
        return hotelService.delete(id);
    }
}
