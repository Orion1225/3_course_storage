
package ru.ulstu.is.server.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.Mockito;
import org.mockito.junit.jupiter.MockitoExtension;

import ru.ulstu.is.server.entity.RoomEntity;
import ru.ulstu.is.server.error.NotFoundException;
import ru.ulstu.is.server.repository.RoomRepository;

@ExtendWith(MockitoExtension.class)
class RoomServiceTest {

    @Mock
    private RoomRepository repository;

    private RoomService roomService;

    @BeforeEach
    void setUp() {
        when(repository.findAll()).thenReturn(List.of());

        when(repository.save(any(RoomEntity.class)))
                .thenAnswer(invocation -> {
                    RoomEntity entity = invocation.getArgument(0);
                    if (entity.getId() == null) {
                        entity.setId(1L);
                    }
                    return entity;
                });

        roomService = new RoomService(repository);
    }

    @Test
    void getAllShouldReturnRooms() {
        RoomEntity room = new RoomEntity();
        room.setId(1L);
        room.setHotelId(1L);
        room.setType("Одноместный");
        room.setCapacity(1);
        room.setPrice(3500.0);
        room.setAvailable(true);
        room.setAvailableCount(5);
        room.setImage("/uploads/rooms/single.jpg");

        when(repository.findAll()).thenReturn(List.of(room));

        var result = roomService.getAll();

        assertEquals(1, result.size());
        assertEquals("Одноместный", result.get(0).type());
    }

    @Test
    void getShouldReturnRoomById() {
        RoomEntity room = new RoomEntity();
        room.setId(1L);
        room.setHotelId(1L);
        room.setType("Одноместный");
        room.setCapacity(1);
        room.setPrice(3500.0);
        room.setAvailable(true);
        room.setAvailableCount(5);
        room.setImage("/uploads/rooms/single.jpg");

        when(repository.findById(1L)).thenReturn(Optional.of(room));

        var result = roomService.get(1L);

        assertEquals(1L, result.id());
        assertEquals("Одноместный", result.type());
    }

    @Test
    void getShouldThrowExceptionWhenRoomDoesNotExist() {
        when(repository.findById(999L)).thenReturn(Optional.empty());

        assertThrows(
                NotFoundException.class,
                () -> roomService.get(999L));
    }
}