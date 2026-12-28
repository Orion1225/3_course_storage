package ru.ulstu.is.server.api.user;

import ru.ulstu.is.server.entity.UserEntity;

public record UserRs(
        Long id,
        String firstName,
        String lastName,
        String email,
        String phone) {
    public static UserRs fromEntity(UserEntity entity) {
        return new UserRs(
                entity.getId(),
                entity.getFirstName(),
                entity.getLastName(),
                entity.getEmail(),
                entity.getPhone());
    }
}
