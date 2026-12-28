package ru.ulstu.is.server.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.when;

import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import ru.ulstu.is.server.entity.HotelEntity;
import ru.ulstu.is.server.error.NotFoundException;
import ru.ulstu.is.server.repository.HotelRepository;

@ExtendWith(MockitoExtension.class)
class HotelServiceTest {

    @Mock
    private HotelRepository repository;

    private HotelService hotelService;

    @BeforeEach
    void setUp() {
        when(repository.findAll()).thenReturn(List.of());

        when(repository.save(org.mockito.ArgumentMatchers.any(HotelEntity.class)))
                .thenAnswer(invocation -> {
                    HotelEntity entity = invocation.getArgument(0);
                    if (entity.getId() == null) {
                        entity.setId(1L);
                    }
                    return entity;
                });

        hotelService = new HotelService(repository);
    }

    @Test
    void getAllShouldReturnHotels() {
        HotelEntity hotel = new HotelEntity();
        hotel.setId(1L);
        hotel.setName("Grand Hotel");
        hotel.setAddress("Невский проспект, 25");
        hotel.setCity("Санкт-Петербург");
        hotel.setRating(4.8);
        hotel.setDescription("Отель в центре города");
        hotel.setImage("grand-hotel.jpg");

        when(repository.findAll()).thenReturn(List.of(hotel));

        var result = hotelService.getAll();

        assertEquals(1, result.size());
        assertEquals("Grand Hotel", result.get(0).name());
    }

    @Test
    void getShouldReturnHotelById() {
        HotelEntity hotel = new HotelEntity();
        hotel.setId(1L);
        hotel.setName("Grand Hotel");
        hotel.setAddress("Невский проспект, 25");
        hotel.setCity("Санкт-Петербург");
        hotel.setRating(4.8);
        hotel.setDescription("Отель в центре города");
        hotel.setImage("grand-hotel.jpg");

        when(repository.findById(1L)).thenReturn(Optional.of(hotel));

        var result = hotelService.get(1L);

        assertEquals(1L, result.id());
        assertEquals("Grand Hotel", result.name());
    }

    @Test
    void getShouldThrowExceptionWhenHotelDoesNotExist() {
        when(repository.findById(999L)).thenReturn(Optional.empty());

        assertThrows(
                NotFoundException.class,
                () -> hotelService.get(999L));
    }
}
