package ru.ulstu.is.server.api.auth;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import ru.ulstu.is.server.validation.password.PasswordMatch;

/**
 * Регистрация: данные для входа и данные гостя, на которого оформляются бронирования.
 */
@PasswordMatch(first = "password", second = "passwordConfirm")
public record SignupRq(
        @NotBlank @Size(min = 3, max = 20) String login,
        @NotBlank @Size(min = 3, max = 50) String password,
        @NotBlank @Size(min = 3, max = 50) String passwordConfirm,
        @NotBlank @Size(max = 100) String firstName,
        @NotBlank @Size(max = 100) String lastName,
        @NotBlank @Email @Size(max = 254) String email,
        @NotBlank(message = "Номер телефона не должен быть пустым") @Pattern(regexp = "^\\+7\\d{10}$", message = "Номер телефона должен быть в формате +79991234567") String phone) {
}
