package ru.ulstu.is.server.service;

import java.util.Objects;

import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import ru.ulstu.is.server.api.PageRs;
import ru.ulstu.is.server.api.account.AccountRq;
import ru.ulstu.is.server.api.account.AccountRs;
import ru.ulstu.is.server.entity.AccountEntity;
import ru.ulstu.is.server.entity.UserRole;
import ru.ulstu.is.server.error.InvalidValueException;
import ru.ulstu.is.server.error.NotFoundException;
import ru.ulstu.is.server.repository.AccountRepository;
import ru.ulstu.is.server.security.UserPrincipal;

/**
 * Работа с учётными записями; реализует UserDetailsService, поэтому Spring Security
 * использует его для проверки логина и пароля.
 */
@Service
public class AccountService implements UserDetailsService {
    private static final String LOGIN_PASSWORD_ERROR = "login or password";

    private final AccountRepository repository;
    private final PasswordEncoder passwordEncoder;

    public AccountService(AccountRepository repository, PasswordEncoder passwordEncoder) {
        this.repository = repository;
        this.passwordEncoder = passwordEncoder;
    }

    private AccountEntity getEntityByLogin(String login) {
        return repository.findByLoginIgnoreCase(login)
                .orElseThrow(() -> new NotFoundException("Account", "login", login));
    }

    @Transactional(readOnly = true)
    public PageRs<AccountRs> getPage(int page, int size) {
        final var pageData = repository.findAll(PageRequest.of(page, size, Sort.by("id")));
        return PageRs.fromPage(pageData, AccountRs::fromEntity);
    }

    @Transactional(readOnly = true)
    public AccountRs get(String login) {
        return AccountRs.fromEntity(getEntityByLogin(login));
    }

    // Регистрация: новый пользователь всегда получает роль USER
    @Transactional
    public AccountRs create(AccountRq dto) {
        return create(dto, UserRole.USER);
    }

    @Transactional
    public AccountRs create(AccountRq dto, UserRole role) {
        if (repository.findByLoginIgnoreCase(dto.login()).isPresent()) {
            throw new InvalidValueException("login: user already exists");
        }
        if (!Objects.equals(dto.password(), dto.passwordConfirm())) {
            throw new InvalidValueException("password confirmation");
        }
        final AccountEntity entity = new AccountEntity();
        entity.setLogin(dto.login());
        // В БД хранится только хэш пароля (BCrypt)
        entity.setPassword(passwordEncoder.encode(dto.password()));
        entity.setRole(role);
        return AccountRs.fromEntity(repository.save(entity));
    }

    @Transactional(readOnly = true)
    public boolean exists(String login) {
        return repository.findByLoginIgnoreCase(login).isPresent();
    }

    @Override
    @Transactional(readOnly = true)
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        try {
            return new UserPrincipal(getEntityByLogin(username));
        } catch (NotFoundException e) {
            throw new InvalidValueException(LOGIN_PASSWORD_ERROR);
        }
    }

    @Transactional(readOnly = true)
    public UserPrincipal getCurrentUserByLogin(String login) {
        return new UserPrincipal(getEntityByLogin(login));
    }
}
