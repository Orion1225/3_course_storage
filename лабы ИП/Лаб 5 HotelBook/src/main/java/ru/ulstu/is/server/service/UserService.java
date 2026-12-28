package ru.ulstu.is.server.service;

import java.util.List;

import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import ru.ulstu.is.server.api.PageRs;
import ru.ulstu.is.server.api.user.GuestStatsRs;
import ru.ulstu.is.server.api.user.UserRq;
import ru.ulstu.is.server.api.user.UserRs;
import ru.ulstu.is.server.configuration.Constants;
import ru.ulstu.is.server.entity.UserEntity;
import ru.ulstu.is.server.error.NotFoundException;
import ru.ulstu.is.server.repository.UserRepository;

@Service
public class UserService {
    private final UserRepository repository;

    public UserService(UserRepository repository) {
        this.repository = repository;
    }

    @Transactional(propagation = Propagation.MANDATORY)
    UserEntity getEntity(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new NotFoundException("User", id));
    }

    @Transactional(readOnly = true)
    public List<UserRs> getAll() {
        return repository.findAll().stream().map(UserRs::fromEntity).toList();
    }

    // Постраничная выборка (page начинается с 0), сортировка по id
    @Transactional(readOnly = true)
    public PageRs<UserRs> getPage(int page, int size) {
        final var pageData = repository.findAll(PageRequest.of(page, size, Sort.by("id")));
        return PageRs.fromPage(pageData, UserRs::fromEntity);
    }

    @Transactional(readOnly = true)
    public UserRs get(Long id) {
        return UserRs.fromEntity(getEntity(id));
    }

    @Transactional
    public UserRs create(UserRq dto) {
        final UserEntity entity = new UserEntity();
        fillEntity(entity, dto);
        return UserRs.fromEntity(repository.save(entity));
    }

    @Transactional
    public UserRs update(Long id, UserRq dto) {
        final UserEntity entity = getEntity(id);
        fillEntity(entity, dto);
        return UserRs.fromEntity(repository.save(entity));
    }

    @Transactional
    public UserRs delete(Long id) {
        final UserEntity entity = getEntity(id);
        final UserRs result = UserRs.fromEntity(entity);
        repository.delete(entity);
        return result;
    }

    @Transactional(readOnly = true)
    public List<GuestStatsRs> getGuestsStats(Long minBookings) {
        final long min = minBookings == null ? 1L : minBookings;
        return repository.getGuestsStatistics(Constants.STATUS_CONFIRMED, min).stream()
                .map(GuestStatsRs::fromEntity)
                .toList();
    }

    private void fillEntity(UserEntity entity, UserRq dto) {
        entity.setFirstName(dto.firstName());
        entity.setLastName(dto.lastName());
        entity.setEmail(dto.email());
        entity.setPhone(dto.phone());
    }
}
