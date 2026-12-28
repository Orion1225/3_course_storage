package ru.ulstu.is.server.error;

public class InvalidValueException extends RuntimeException {
    public InvalidValueException() {
        super("Invalid value");
    }

    public InvalidValueException(String value) {
        super("Invalid " + value);
    }
}
