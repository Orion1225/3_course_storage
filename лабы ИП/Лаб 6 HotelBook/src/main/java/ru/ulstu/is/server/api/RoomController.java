package ru.ulstu.is.server.api;

import java.time.LocalDate;
import java.util.List;

import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import ru.ulstu.is.server.api.room.RoomFreeRs;
import ru.ulstu.is.server.api.room.RoomRq;
import ru.ulstu.is.server.api.room.RoomRs;
import ru.ulstu.is.server.api.PageRs;
import ru.ulstu.is.server.configuration.Constants;
import ru.ulstu.is.server.service.RoomService;

@RestController
@RequestMapping(Constants.API_URL + RoomController.URL)
public class RoomController {
    public static final String URL = "/room";

    private final RoomService roomService;

    public RoomController(RoomService roomService) {
        this.roomService = roomService;
    }

    // С пагинацией: GET /room?page=1&size=10 (страницы нумеруются с 1)
    @GetMapping
    public PageRs<RoomRs> getPage(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = Constants.PAGE_SIZE + "") int size) {
        final var currentPage = Math.max(page, 1) - 1;
        final var currentSize = Math.max(size, 1);
        return roomService.getPage(currentPage, currentSize);
    }

    // Без пагинации: GET /room/all, необязательный фильтр hotelId
    @GetMapping("/all")
    public List<RoomRs> getAll(@RequestParam(required = false) Long hotelId) {
        return hotelId == null ? roomService.getAll() : roomService.getAllByHotel(hotelId);
    }

    // Свободные номера отеля на период: GET /room/free?hotelId=1&checkIn=15.10.2026&checkOut=18.10.2026
    @GetMapping("/free")
    public List<RoomFreeRs> getFree(
            @RequestParam Long hotelId,
            @RequestParam @DateTimeFormat(pattern = Constants.DATE_PATTERN) LocalDate checkIn,
            @RequestParam @DateTimeFormat(pattern = Constants.DATE_PATTERN) LocalDate checkOut) {
        return roomService.getFree(hotelId, checkIn, checkOut);
    }

    @GetMapping("/{id}")
    public RoomRs get(@PathVariable Long id) {
        return roomService.get(id);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping
    public RoomRs create(@RequestBody @Valid RoomRq dto) {
        return roomService.create(dto);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/{id}")
    public RoomRs update(
            @PathVariable Long id,
            @RequestBody @Valid RoomRq dto) {
        return roomService.update(id, dto);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/{id}")
    public RoomRs delete(@PathVariable Long id) {
        return roomService.delete(id);
    }
}