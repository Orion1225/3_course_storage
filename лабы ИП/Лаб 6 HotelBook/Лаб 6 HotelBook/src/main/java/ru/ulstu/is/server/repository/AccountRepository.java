package ru.ulstu.is.server.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import ru.ulstu.is.server.entity.AccountEntity;

public interface AccountRepository extends JpaRepository<AccountEntity, Long> {
    Optional<AccountEntity> findByLoginIgnoreCase(String login);
}
