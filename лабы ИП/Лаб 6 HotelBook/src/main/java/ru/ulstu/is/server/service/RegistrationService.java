package ru.ulstu.is.server.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import ru.ulstu.is.server.api.account.AccountRq;
import ru.ulstu.is.server.api.account.AccountRs;
import ru.ulstu.is.server.api.auth.SignupRq;
import ru.ulstu.is.server.api.user.UserRq;
import ru.ulstu.is.server.error.NotFoundException;
import ru.ulstu.is.server.repository.AccountRepository;

/**
 * Регистрация нового пользователя: учётная запись (роль USER) и профиль гостя
 * создаются в одной транзакции, поэтому один без другого не появляется.
 */
@Service
public class RegistrationService {
    private final AccountService accountService;
    private final AccountRepository accountRepository;
    private final UserService userService;

    public RegistrationService(
            AccountService accountService,
            AccountRepository accountRepository,
            UserService userService) {
        this.accountService = accountService;
        this.accountRepository = accountRepository;
        this.userService = userService;
    }

    @Transactional
    public AccountRs register(SignupRq dto) {
        final AccountRs account = accountService.create(
                new AccountRq(dto.login(), dto.password(), dto.passwordConfirm()));
        final Long accountId = accountRepository.findByLoginIgnoreCase(account.login())
                .orElseThrow(() -> new NotFoundException("Account", "login", account.login()))
                .getId();
        userService.createForAccount(accountId,
                new UserRq(dto.firstName(), dto.lastName(), dto.email(), dto.phone()));
        return account;
    }
}
