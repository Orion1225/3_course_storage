package ru.ulstu.is.server.api;

import java.util.List;

import jakarta.validation.Valid;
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

import ru.ulstu.is.server.api.user.GuestStatsRs;
import ru.ulstu.is.server.api.user.UserRq;
import ru.ulstu.is.server.api.user.UserRs;
import ru.ulstu.is.server.api.PageRs;
import ru.ulstu.is.server.configuration.Constants;
import ru.ulstu.is.server.security.UserPrincipal;
import ru.ulstu.is.server.service.UserService;

@RestController
@RequestMapping(Constants.API_URL + UserController.URL)
public class UserController {
    public static final String URL = "/user";

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    // Мой профиль гостя: GET /user/me (404, если профиль ещё не заполнен)
    @GetMapping("/me")
    public UserRs getMe(@AuthenticationPrincipal UserPrincipal principal) {
        return userService.getByAccountId(principal.getId());
    }

    // Сохранение своего профиля: PUT /user/me (если профиля нет, он создаётся)
    @PutMapping("/me")
    public UserRs saveMe(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestBody @Valid UserRq dto) {
        return userService.saveOwn(principal.getId(), dto);
    }

    // Список гостей виден только администратору: это персональные данные
    // С пагинацией: GET /user?page=1&size=10 (страницы нумеруются с 1)
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping
    public PageRs<UserRs> getPage(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = Constants.PAGE_SIZE + "") int size) {
        final var currentPage = Math.max(page, 1) - 1;
        final var currentSize = Math.max(size, 1);
        return userService.getPage(currentPage, currentSize);
    }

    // Без пагинации: GET /user/all (для выпадающих списков и сравнения производительности)
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/all")
    public List<UserRs> getAll() {
        return userService.getAll();
    }

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/stats")
    public List<GuestStatsRs> getStats(
            @RequestParam(defaultValue = "1") Long minBookings) {
        return userService.getGuestsStats(minBookings);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/{id}")
    public UserRs get(@PathVariable Long id) {
        return userService.get(id);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping
    public UserRs create(@RequestBody @Valid UserRq dto) {
        return userService.create(dto);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/{id}")
    public UserRs update(
            @PathVariable Long id,
            @RequestBody @Valid UserRq dto) {
        return userService.update(id, dto);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/{id}")
    public UserRs delete(@PathVariable Long id) {
        return userService.delete(id);
    }
}
