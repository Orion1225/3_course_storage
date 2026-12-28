package ru.ulstu.is.server.api;

import java.time.LocalDate;
import java.util.List;

import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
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
import ru.ulstu.is.server.entity.UserRole;
import ru.ulstu.is.server.security.SecurityUtils;
import ru.ulstu.is.server.security.UserPrincipal;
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
    @PreAuthorize("hasRole('ADMIN')")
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

    // Мои бронирования: GET /booking/my?page=1&size=10 - только бронирования,
    // созданные от имени текущей учётной записи (новые записи первыми)
    @GetMapping("/my")
    public PageRs<BookingRs> getMy(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = Constants.PAGE_SIZE + "") int size) {
        final var currentPage = Math.max(page, 1) - 1;
        final var currentSize = Math.max(size, 1);
        return bookingService.getMyPage(principal.getId(), currentPage, currentSize);
    }

    // Своё бронирование: GET /booking/my/{id} (чужое не отдаётся)
    @GetMapping("/my/{id}")
    public BookingRs getMyOne(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id) {
        return bookingService.getOwn(id, principal.getId());
    }

    // Изменение и удаление своего бронирования
    @PutMapping("/my/{id}")
    public BookingRs updateMy(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id,
            @RequestBody @Valid BookingRq dto) {
        return bookingService.updateOwn(id, dto, principal.getId());
    }

    @DeleteMapping("/my/{id}")
    public BookingRs deleteMy(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id) {
        return bookingService.deleteOwn(id, principal.getId());
    }

    // Без пагинации: GET /booking/all (для выпадающих списков и сравнения производительности)
    @PreAuthorize("hasRole('ADMIN')")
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

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/{id}")
    public BookingRs get(@PathVariable Long id) {
        return bookingService.get(id);
    }

    @PostMapping
    public BookingRs create(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestBody @Valid BookingRq dto) {
        // Администратор оформляет бронь на любого гостя, обычный пользователь - только на себя
        final boolean admin = SecurityUtils.getRoles(principal.getAuthorities()).contains(UserRole.ADMIN.name());
        return admin
                ? bookingService.create(dto, principal.getId())
                : bookingService.createOwn(dto, principal.getId());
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