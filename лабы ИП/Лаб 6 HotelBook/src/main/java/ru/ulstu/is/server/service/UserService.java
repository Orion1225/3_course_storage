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
import ru.ulstu.is.server.repository.AccountRepository;
import ru.ulstu.is.server.repository.UserRepository;

@Service
public class UserService {
    private final UserRepository repository;
    private final AccountRepository accountRepository;

    public UserService(UserRepository repository, AccountRepository accountRepository) {
        this.repository = repository;
        this.accountRepository = accountRepository;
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

    // Профиль гостя учётной записи (бронирования обычного пользователя оформляются на него)
    @Transactional(propagation = Propagation.MANDATORY)
    UserEntity getEntityByAccountId(Long accountId) {
        return repository.findByAccountId(accountId)
                .orElseThrow(() -> new NotFoundException("User", "account", String.valueOf(accountId)));
    }

    @Transactional(readOnly = true)
    public UserRs getByAccountId(Long accountId) {
        return UserRs.fromEntity(getEntityByAccountId(accountId));
    }

    // Сохранение собственного профиля: если профиля ещё нет (например, у учётной записи,
    // созданной до появления профилей), он создаётся
    @Transactional
    public UserRs saveOwn(Long accountId, UserRq dto) {
        final UserEntity entity = repository.findByAccountId(accountId).orElseGet(() -> {
            final UserEntity created = new UserEntity();
            created.setAccount(accountRepository.getReferenceById(accountId));
            return created;
        });
        fillEntity(entity, dto);
        return UserRs.fromEntity(repository.save(entity));
    }

    // Профиль гостя при регистрации
    @Transactional
    public UserRs createForAccount(Long accountId, UserRq dto) {
        return saveOwn(accountId, dto);
    }

    // Привязка уже существующего гостя к учётной записи (демонстрационные данные)
    @Transactional
    public void linkAccount(Long id, Long accountId) {
        if (accountId == null) {
            return;
        }
        getEntity(id).setAccount(accountRepository.getReferenceById(accountId));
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
