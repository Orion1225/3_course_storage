package ru.ulstu.is.server.configuration;

import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

import ru.ulstu.is.server.api.booking.BookingRq;
import ru.ulstu.is.server.api.hotel.HotelRq;
import ru.ulstu.is.server.api.room.RoomRq;
import ru.ulstu.is.server.api.user.UserRq;
import ru.ulstu.is.server.entity.AccountEntity;
import ru.ulstu.is.server.repository.AccountRepository;
import ru.ulstu.is.server.service.BookingService;
import ru.ulstu.is.server.service.HotelService;
import ru.ulstu.is.server.service.RoomService;
import ru.ulstu.is.server.service.UserService;

/**
 * Начальные данные. Включается свойством app.seed-data=true
 * (в тестах выключено, чтобы они работали с пустой БД).
 */
@Component
@Order(2)
@ConditionalOnProperty(name = "app.seed-data", havingValue = "true")
public class DataInitializer implements ApplicationRunner {
    private final HotelService hotelService;
    private final RoomService roomService;
    private final UserService userService;
    private final BookingService bookingService;
    private final AccountRepository accountRepository;

    public DataInitializer(
            HotelService hotelService,
            RoomService roomService,
            UserService userService,
            BookingService bookingService,
            AccountRepository accountRepository) {
        this.hotelService = hotelService;
        this.roomService = roomService;
        this.userService = userService;
        this.bookingService = bookingService;
        this.accountRepository = accountRepository;
    }

    // id демонстрационной учётной записи (null, если её нет): нужен для страницы «Мои бронирования»
    private Long accountId(String login) {
        return accountRepository.findByLoginIgnoreCase(login).map(AccountEntity::getId).orElse(null);
    }

    @Override
    public void run(ApplicationArguments args) {
        if (!hotelService.getAll().isEmpty()) {
            return;
        }

        final Long grand = hotelService.create(new HotelRq(
                "Grand Hotel", "Невский проспект, 25", "Санкт-Петербург", 4.8,
                "Комфортабельный отель в центре города", "grand-hotel.jpg")).id();
        final Long aurora = hotelService.create(new HotelRq(
                "Aurora Hotel", "Лиговский проспект, 40", "Санкт-Петербург", 4.5,
                "Современный отель рядом с центром города", "aurora-hotel.jpg")).id();
        final Long palace = hotelService.create(new HotelRq(
                "Nevsky Palace", "Невский проспект, 80", "Санкт-Петербург", 4.7,
                "Отель в историческом центре Санкт-Петербурга", "nevsky-palace.png")).id();

        final Long single = roomService.create(new RoomRq(
                grand, "Одноместный", 1, 3500.0, true, 5, "/uploads/rooms/single.jpg")).id();
        roomService.create(new RoomRq(
                grand, "Двухместный", 2, 5500.0, true, 4, "/uploads/rooms/double_together.jpg"));
        final Long lux = roomService.create(new RoomRq(
                aurora, "Люкс", 2, 8500.0, true, 3, "/uploads/rooms/lux.jpg")).id();
        roomService.create(new RoomRq(
                aurora, "Семейный", 4, 10000.0, false, 0, "/uploads/rooms/family.jpg"));
        final Long separate = roomService.create(new RoomRq(
                palace, "Двухместный раздельный", 2, 6000.0, true, 5, "/uploads/rooms/double_separate.jpg")).id();

        final Long mir = userService.create(new UserRq(
                "Мирослав", "Нидавелирский", "mir@example.com", "+79990000001")).id();
        final Long ivan = userService.create(new UserRq(
                "Иван", "Иванов", "ivan@example.com", "+79990000002")).id();
        final Long petr = userService.create(new UserRq(
                "Пётр", "Петров", "petr@example.com", "+79990000003")).id();

        // демонстрационные гости связаны с демонстрационными учётными записями user и ivan
        userService.linkAccount(mir, accountId("user"));
        userService.linkAccount(ivan, accountId("ivan"));

        bookingService.create(new BookingRq(
                mir, grand, single, "15.10.2026", "18.10.2026", 1, 10500.0, Constants.STATUS_CONFIRMED), accountId("user"));
        bookingService.create(new BookingRq(
                ivan, aurora, lux, "20.10.2026", "23.10.2026", 2, 25500.0, Constants.STATUS_CONFIRMED), accountId("ivan"));
        bookingService.create(new BookingRq(
                petr, palace, separate, "01.11.2026", "05.11.2026", 2, 24000.0, Constants.STATUS_CANCELLED), accountId("user"));
    }
}
