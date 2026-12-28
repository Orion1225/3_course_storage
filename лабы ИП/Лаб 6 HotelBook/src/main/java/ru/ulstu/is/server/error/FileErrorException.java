package ru.ulstu.is.server.error;

public class FileErrorException extends RuntimeException {
    public FileErrorException(String message) {
        super(message);
    }

    public FileErrorException(String message, Throwable cause) {
        super(message, cause);
    }
}
