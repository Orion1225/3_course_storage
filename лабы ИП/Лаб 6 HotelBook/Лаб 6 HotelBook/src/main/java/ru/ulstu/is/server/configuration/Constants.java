package ru.ulstu.is.server.configuration;

import java.time.format.DateTimeFormatter;

public class Constants {
    public static final String DEV_ORIGIN = "http://localhost:5173";
    public static final String API_URL = "/api/1.0";
    public static final String WHO_AM_I = "/whoami";

    public static final String USER_ROLE_PREFIX = "ROLE_";

    public static final String DATE_PATTERN = "dd.MM.yyyy";
    public static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern(DATE_PATTERN);

    public static final int PAGE_SIZE = 10;

    public static final String STATUS_CONFIRMED = "Подтверждено";
    public static final String STATUS_CANCELLED = "Отменено";

    private Constants() {
    }
}
