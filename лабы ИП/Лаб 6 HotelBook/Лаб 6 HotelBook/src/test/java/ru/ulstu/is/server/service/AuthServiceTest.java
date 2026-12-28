package ru.ulstu.is.server.service;

import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.transaction.annotation.Transactional;

import ru.ulstu.is.server.api.account.AccountRq;
import ru.ulstu.is.server.api.auth.LoginRq;
import ru.ulstu.is.server.error.InvalidValueException;

@SpringBootTest
@Transactional
class AuthServiceTest {
    @Autowired
    private AuthService authService;
    @Autowired
    private AccountService accountService;

    @Test
    void loginTest() {
        accountService.create(new AccountRq("erin", "secret", "secret"));
        final var tokens = authService.login(new LoginRq("erin", "secret"));
        assertNotNull(tokens.accessToken());
        assertNotNull(tokens.refreshToken());
    }

    @Test
    void wrongPasswordTest() {
        accountService.create(new AccountRq("frank", "secret", "secret"));
        assertThrows(BadCredentialsException.class, () -> authService.login(new LoginRq("frank", "wrong")));
    }

    @Test
    void refreshTest() {
        accountService.create(new AccountRq("grace", "secret", "secret"));
        final var tokens = authService.login(new LoginRq("grace", "secret"));
        final var refreshed = authService.refresh(tokens.refreshToken());
        assertNotNull(refreshed.accessToken());
        // refresh-токен одноразовый: выдаётся новый
        assertNotEquals(tokens.refreshToken(), refreshed.refreshToken());
    }

    @Test
    void unknownRefreshTokenTest() {
        assertThrows(InvalidValueException.class, () -> authService.refresh("unknown-token"));
    }

    @Test
    void logoutTest() {
        accountService.create(new AccountRq("heidi", "secret", "secret"));
        final var tokens = authService.login(new LoginRq("heidi", "secret"));
        authService.logout(tokens.refreshToken());
        assertThrows(InvalidValueException.class, () -> authService.refresh(tokens.refreshToken()));
    }
}
