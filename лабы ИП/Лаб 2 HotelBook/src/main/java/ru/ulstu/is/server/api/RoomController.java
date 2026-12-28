package ru.ulstu.is.server.api;

import java.util.List;

import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import ru.ulstu.is.server.api.room.RoomRq;
import ru.ulstu.is.server.api.room.RoomRs;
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

    @GetMapping
    public List<RoomRs> getAll() {
        return roomService.getAll();
    }

    @GetMapping("/{id}")
    public RoomRs get(@PathVariable Long id) {
        return roomService.get(id);
    }

    @PostMapping
    public RoomRs create(@RequestBody @Valid RoomRq dto) {
        return roomService.create(dto);
    }

    @PutMapping("/{id}")
    public RoomRs update(
            @PathVariable Long id,
            @RequestBody @Valid RoomRq dto) {
        return roomService.update(id, dto);
    }

    @DeleteMapping("/{id}")
    public RoomRs delete(@PathVariable Long id) {
        return roomService.delete(id);
    }
}