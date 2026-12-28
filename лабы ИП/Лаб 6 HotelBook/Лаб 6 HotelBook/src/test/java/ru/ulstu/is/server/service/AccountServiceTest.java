package ru.ulstu.is.server.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;

import ru.ulstu.is.server.api.account.AccountRq;
import ru.ulstu.is.server.entity.UserRole;
import ru.ulstu.is.server.error.InvalidValueException;

@SpringBootTest
@Transactional
class AccountServiceTest {
    @Autowired
    private AccountService service;
    @Autowired
    private PasswordEncoder encoder;

    private AccountRq rq(String login, String password) {
        return new AccountRq(login, password, password);
    }

    @Test
    void signupCreatesUserWithUserRoleTest() {
        final var created = service.create(rq("alice", "secret"));
        assertEquals("alice", created.login());
        assertEquals(java.util.List.of("USER"), created.roles());
    }

    @Test
    void adminRoleTest() {
        final var created = service.create(rq("boss", "secret"), UserRole.ADMIN);
        assertEquals(java.util.List.of("ADMIN"), created.roles());
    }

    @Test
    void passwordIsStoredAsHashTest() {
        service.create(rq("bob", "secret"));
        final UserDetails details = service.loadUserByUsername("bob");
        assertNotEquals("secret", details.getPassword());
        assertTrue(encoder.matches("secret", details.getPassword()));
    }

    @Test
    void duplicateLoginTest() {
        service.create(rq("carol", "secret"));
        assertThrows(InvalidValueException.class, () -> service.create(rq("CAROL", "secret")));
    }

    @Test
    void passwordMismatchTest() {
        assertThrows(InvalidValueException.class,
                () -> service.create(new AccountRq("dave", "secret", "other")));
    }

    @Test
    void unknownUserTest() {
        assertThrows(InvalidValueException.class, () -> service.loadUserByUsername("nobody"));
    }
}
