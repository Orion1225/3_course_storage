package ru.ulstu.is.server.api.account;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import ru.ulstu.is.server.api.PageRs;
import ru.ulstu.is.server.configuration.Constants;
import ru.ulstu.is.server.service.AccountService;

// Список учётных записей доступен только администратору
@PreAuthorize("hasRole('ADMIN')")
@RestController
@RequestMapping(Constants.API_URL + AccountController.URL)
public class AccountController {
    public static final String URL = "/account";

    private final AccountService accountService;

    public AccountController(AccountService accountService) {
        this.accountService = accountService;
    }

    @GetMapping
    public PageRs<AccountRs> getPage(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = Constants.PAGE_SIZE + "") int size) {
        return accountService.getPage(Math.max(page, 1) - 1, Math.max(size, 1));
    }
}
