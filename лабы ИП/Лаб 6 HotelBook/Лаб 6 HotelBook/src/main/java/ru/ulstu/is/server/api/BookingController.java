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
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import ru.ulstu.is.server.api.booking.BookingRq;
import ru.ulstu.is.server.api.booking.BookingRs;
import ru.ulstu.is.server.api.booking.HotelRevenueRs;
import ru.ulstu.is.server.api.PageRs;
import ru.ulstu.is.server.configuration.Constants;
import ru.ulstu.is.server.service.BookingService;

@RestController
@RequestMapping(Constants.API_URL + BookingController.URL)
public class BookingController {
    public static final String URL = "/booking";

    private final BookingService bookingService;

    public BookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    // С пагинацией: GET /booking?page=1&size=10 (страницы нумеруются с 1).
    // Необязательные условия отбора: hotelId - отель, status - статус брони,
    // dateFrom и dateTo - границы даты заезда (дд.ММ.гггг), guest - часть
    // фамилии или имени гостя.
    @GetMapping
    public PageRs<BookingRs> getPage(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = Constants.PAGE_SIZE + "") int size,
            @RequestParam(required = false) Long hotelId,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) @DateTimeFormat(pattern = Constants.DATE_PATTERN) LocalDate dateFrom,
            @RequestParam(required = false) @DateTimeFormat(pattern = Constants.DATE_PATTERN) LocalDate dateTo,
            @RequestParam(required = false) String guest) {
        final var currentPage = Math.max(page, 1) - 1;
        final var currentSize = Math.max(size, 1);
        return bookingService.getPage(currentPage, currentSize, hotelId, status, dateFrom, dateTo, guest);
    }

    // Без пагинации: GET /booking/all (для выпадающих списков и сравнения производительности)
    @GetMapping("/all")
    public List<BookingRs> getAll() {
        return bookingService.getAll();
    }

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/stats")
    public List<HotelRevenueRs> getRevenue(
            @RequestParam @DateTimeFormat(pattern = Constants.DATE_PATTERN) LocalDate dateFrom,
            @RequestParam @DateTimeFormat(pattern = Constants.DATE_PATTERN) LocalDate dateTo) {
        return bookingService.getHotelsRevenue(dateFrom, dateTo);
    }

    @GetMapping("/{id}")
    public BookingRs get(@PathVariable Long id) {
        return bookingService.get(id);
    }

    @PostMapping
    public BookingRs create(@RequestBody @Valid BookingRq dto) {
        return bookingService.create(dto);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/{id}")
    public BookingRs update(
            @PathVariable Long id,
            @RequestBody @Valid BookingRq dto) {
        return bookingService.update(id, dto);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/{id}")
    public BookingRs delete(@PathVariable Long id) {
        return bookingService.delete(id);
    }
}