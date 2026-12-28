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

import ru.ulstu.is.server.entity.UserEntity;
import ru.ulstu.is.server.error.NotFoundException;
import ru.ulstu.is.server.repository.UserRepository;

@ExtendWith(MockitoExtension.class)
class UserServiceTest {

    @Mock
    private UserRepository repository;

    private UserService userService;

    @BeforeEach
    void setUp() {
        when(repository.findAll()).thenReturn(List.of());

        when(repository.save(any(UserEntity.class))).thenAnswer(invocation -> {
            UserEntity entity = invocation.getArgument(0);

            if (entity.getId() == null) {
                entity.setId(1L);
            }

            return entity;
        });

        userService = new UserService(repository);
    }

    @Test
    void getAllShouldReturnUsers() {
        UserEntity user = new UserEntity();
        user.setId(1L);
        user.setFirstName("Иван");
        user.setLastName("Иванов");
        user.setEmail("ivan@example.com");
        user.setPhone("+79990000000");

        when(repository.findAll()).thenReturn(List.of(user));

        var result = userService.getAll();

        assertEquals(1, result.size());
        assertEquals("Иван", result.get(0).firstName());
        assertEquals("Иванов", result.get(0).lastName());
    }

    @Test
    void getShouldReturnUserById() {
        UserEntity user = new UserEntity();
        user.setId(1L);
        user.setFirstName("Иван");
        user.setLastName("Иванов");
        user.setEmail("ivan@example.com");
        user.setPhone("+79990000000");

        when(repository.findById(1L)).thenReturn(Optional.of(user));

        var result = userService.get(1L);

        assertEquals(1L, result.id());
        assertEquals("Иван", result.firstName());
        assertEquals("ivan@example.com", result.email());
    }

    @Test
    void getShouldThrowExceptionWhenUserDoesNotExist() {
        when(repository.findById(999L)).thenReturn(Optional.empty());

        assertThrows(
                NotFoundException.class,
                () -> userService.get(999L));
    }
}
