package ru.ulstu.is.server.service;

import java.util.List;

import org.springframework.stereotype.Service;

import ru.ulstu.is.server.error.NotFoundException;
import ru.ulstu.is.server.api.user.UserRq;
import ru.ulstu.is.server.api.user.UserRs;
import ru.ulstu.is.server.entity.UserEntity;
import ru.ulstu.is.server.repository.UserRepository;

@Service
public class UserService {
    private final UserRepository repository;

    public UserService(UserRepository repository) {
        this.repository = repository;

        // Добавляем начальных пользователей, если репозиторий пуст.
        if (repository.findAll().isEmpty()) {
            create(new UserRq(
                    "Мирослав",
                    "Нидавелирский",
                    "mir@example.com",
                    "+79990000001"));

            create(new UserRq(
                    "Иван",
                    "Иванов",
                    "ivan@example.com",
                    "+79990000002"));

            create(new UserRq(
                    "Пётр",
                    "Петров",
                    "petr@example.com",
                    "+79990000003"));
        }
    }

    private UserEntity getEntity(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new NotFoundException("User", id));
    }

    public List<UserRs> getAll() {
        return repository.findAll()
                .stream()
                .map(UserRs::fromEntity)
                .toList();
    }

    public UserRs get(Long id) {
        return UserRs.fromEntity(getEntity(id));
    }

    public UserRs create(UserRq dto) {
        UserEntity entity = new UserEntity();
        fillEntity(entity, dto);

        return UserRs.fromEntity(repository.save(entity));
    }

    public UserRs update(Long id, UserRq dto) {
        UserEntity entity = getEntity(id);
        fillEntity(entity, dto);

        return UserRs.fromEntity(repository.save(entity));
    }

    public UserRs delete(Long id) {
        UserEntity entity = getEntity(id);
        repository.delete(entity);

        return UserRs.fromEntity(entity);
    }

    private void fillEntity(UserEntity entity, UserRq dto) {
        entity.setFirstName(dto.firstName());
        entity.setLastName(dto.lastName());
        entity.setEmail(dto.email());
        entity.setPhone(dto.phone());
    }
}