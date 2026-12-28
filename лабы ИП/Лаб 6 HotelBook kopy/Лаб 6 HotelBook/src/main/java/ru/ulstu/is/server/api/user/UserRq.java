package ru.ulstu.is.server.api.user;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import jakarta.validation.constraints.Pattern;

public record UserRq(
        @NotBlank @Size(max = 100) String firstName,
        @NotBlank @Size(max = 100) String lastName,
        @NotBlank @Email @Size(max = 254) String email,
        @NotBlank(message = "Номер телефона не должен быть пустым") @Pattern(regexp = "^\\+7\\d{10}$", message = "Номер телефона должен быть в формате +79991234567") String phone) {

}
