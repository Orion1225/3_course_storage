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

import ru.ulstu.is.server.api.user.GuestStatsRs;
import ru.ulstu.is.server.api.user.UserRq;
import ru.ulstu.is.server.api.user.UserRs;
import ru.ulstu.is.server.configuration.Constants;
import ru.ulstu.is.server.service.UserService;

@RestController
@RequestMapping(Constants.API_URL + UserController.URL)
public class UserController {
    public static final String URL = "/user";

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping
    public List<UserRs> getAll() {
        return userService.getAll();
    }

    @GetMapping("/stats")
    public List<GuestStatsRs> getStats(
            @RequestParam(defaultValue = "1") Long minBookings) {
        return userService.getGuestsStats(minBookings);
    }

    @GetMapping("/{id}")
    public UserRs get(@PathVariable Long id) {
        return userService.get(id);
    }

    @PostMapping
    public UserRs create(@RequestBody @Valid UserRq dto) {
        return userService.create(dto);
    }

    @PutMapping("/{id}")
    public UserRs update(
            @PathVariable Long id,
            @RequestBody @Valid UserRq dto) {
        return userService.update(id, dto);
    }

    @DeleteMapping("/{id}")
    public UserRs delete(@PathVariable Long id) {
        return userService.delete(id);
    }
}
