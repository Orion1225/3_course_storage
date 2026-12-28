package ru.ulstu.is.server.api.account;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import ru.ulstu.is.server.validation.password.PasswordMatch;

@PasswordMatch(first = "password", second = "passwordConfirm")
public record AccountRq(
        @NotBlank @Size(min = 3, max = 20) String login,
        @NotBlank @Size(min = 3, max = 50) String password,
        @NotBlank @Size(min = 3, max = 50) String passwordConfirm) {
}
