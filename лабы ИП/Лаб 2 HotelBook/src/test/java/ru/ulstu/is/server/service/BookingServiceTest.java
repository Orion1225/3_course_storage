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
import org.mockito.junit.jupiter.MockitoExtension;

import ru.ulstu.is.server.entity.BookingEntity;
import ru.ulstu.is.server.error.NotFoundException;
import ru.ulstu.is.server.repository.BookingRepository;

@ExtendWith(MockitoExtension.class)
class BookingServiceTest {

    @Mock
    private BookingRepository repository;

    private BookingService bookingService;

    @BeforeEach
    void setUp() {
        when(repository.findAll()).thenReturn(List.of());

        when(repository.save(any(BookingEntity.class))).thenAnswer(invocation -> {
            BookingEntity entity = invocation.getArgument(0);

            if (entity.getId() == null) {
                entity.setId(1L);
            }

            return entity;
        });

        bookingService = new BookingService(repository);
    }

    @Test
    void getAllShouldReturnBookings() {
        BookingEntity booking = new BookingEntity();
        booking.setId(1L);
        booking.setUserId(1L);
        booking.setHotelId(1L);
        booking.setRoomId(1L);
        booking.setCheckIn("15.10.2026");
        booking.setCheckOut("18.10.2026");
        booking.setGuests(1);
        booking.setTotalPrice(10500.0);
        booking.setStatus("Подтверждено");

        when(repository.findAll()).thenReturn(List.of(booking));

        var result = bookingService.getAll();

        assertEquals(1, result.size());
        assertEquals(1L, result.get(0).userId());
        assertEquals("Подтверждено", result.get(0).status());
    }

    @Test
    void getShouldReturnBookingById() {
        BookingEntity booking = new BookingEntity();
        booking.setId(1L);
        booking.setUserId(1L);
        booking.setHotelId(1L);
        booking.setRoomId(1L);
        booking.setCheckIn("15.10.2026");
        booking.setCheckOut("18.10.2026");
        booking.setGuests(1);
        booking.setTotalPrice(10500.0);
        booking.setStatus("Подтверждено");

        when(repository.findById(1L)).thenReturn(Optional.of(booking));

        var result = bookingService.get(1L);

        assertEquals(1L, result.id());
        assertEquals(1L, result.userId());
        assertEquals(10500.0, result.totalPrice());
    }

    @Test
    void getShouldThrowExceptionWhenBookingDoesNotExist() {
        when(repository.findById(999L)).thenReturn(Optional.empty());

        assertThrows(
                NotFoundException.class,
                () -> bookingService.get(999L));
    }
}