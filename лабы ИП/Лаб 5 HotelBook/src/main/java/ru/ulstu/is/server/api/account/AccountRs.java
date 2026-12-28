package ru.ulstu.is.server.api.account;

import java.util.List;

import ru.ulstu.is.server.entity.AccountEntity;

public record AccountRs(String login, List<String> roles) {
    public static AccountRs fromEntity(AccountEntity entity) {
        return new AccountRs(entity.getLogin(), List.of(entity.getRole().name()));
    }
}
