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
@RequestMapping(Constants.API_URL + UserController.URL)
public class UserController {
    public static final String URL = "/user";

    private final Logger log = LoggerFactory.getLogger(UserController.class);
    private final AtomicInteger idGenerator = new AtomicInteger();

    private final ConcurrentLinkedQueue<UserDto> users = new ConcurrentLinkedQueue<>(List.of(
            new UserDto(
                    idGenerator.incrementAndGet(),
                    "Мирослав",
                    "Нидавелирский",
                    "mir@example.com",
                    "+79990000001"),
            new UserDto(
                    idGenerator.incrementAndGet(),
                    "Иван",
                    "Иванов",
                    "ivan@example.com",
                    "+79990000002"),
            new UserDto(
                    idGenerator.incrementAndGet(),
                    "Пётр",
                    "Петров",
                    "petr@example.com",
                    "+79990000003")));

    @GetMapping
    public List<UserDto> getAll() {
        log.debug("Get all users");
        return users.stream().toList();
    }

    @GetMapping("/{id}")
    public UserDto get(@PathVariable int id) {
        log.debug("Get user with id {}", id);
        return users.stream()
                .filter(user -> user.getId() == id)
                .findAny()
                .orElseThrow(() -> new NotFoundException("User", id));
    }

    @PostMapping
    public UserDto create(@RequestBody UserDto newUser) {
        log.debug("Create user with data {}", newUser);

        newUser.setId(idGenerator.incrementAndGet());
        users.add(newUser);

        return newUser;
    }

    @PutMapping("/{id}")
    public UserDto edit(@PathVariable int id, @RequestBody UserDto newUser) {
        log.debug("Edit user with id {} and data {}", id, newUser);

        final UserDto existsUser = get(id);

        existsUser.setFirstName(newUser.getFirstName());
        existsUser.setLastName(newUser.getLastName());
        existsUser.setEmail(newUser.getEmail());
        existsUser.setPhone(newUser.getPhone());

        return existsUser;
    }

    @DeleteMapping("/{id}")
    public UserDto delete(@PathVariable int id) {
        log.debug("Delete user with id {}", id);

        final UserDto user = get(id);
        users.remove(user);

        return user;
    }
}