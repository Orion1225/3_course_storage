package ru.ulstu.is.server.configuration;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

import ru.ulstu.is.server.api.account.AccountRq;
import ru.ulstu.is.server.entity.UserRole;
import ru.ulstu.is.server.service.AccountService;

/**
 * Создаёт демонстрационных пользователей с разными ролями, если их ещё нет.
 * Включается свойством app.seed-accounts. Пароли в БД хранятся в виде BCrypt-хэша.
 *
 * admin / admin - администратор, ivan / ivan и user / user - обычные пользователи.
 */
@Component
@Order(1)
@ConditionalOnProperty(name = "app.seed-accounts", havingValue = "true")
public class AccountInitializer implements ApplicationRunner {
    private final Logger log = LoggerFactory.getLogger(AccountInitializer.class);
    private final AccountService accountService;

    public AccountInitializer(AccountService accountService) {
        this.accountService = accountService;
    }

    @Override
    public void run(ApplicationArguments args) {
        create("admin", "admin", UserRole.ADMIN);
        create("user", "user", UserRole.USER);
        create("ivan", "ivan", UserRole.USER);
    }

    private void create(String login, String password, UserRole role) {
        if (accountService.exists(login)) {
            return;
        }
        accountService.create(new AccountRq(login, password, password), role);
        log.info("Created account '{}' with role {}", login, role);
    }
}
