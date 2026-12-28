package ru.ulstu.is.server.configuration;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Random;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.support.TransactionTemplate;

import jakarta.persistence.EntityManager;
import ru.ulstu.is.server.entity.BookingEntity;
import ru.ulstu.is.server.entity.HotelEntity;
import ru.ulstu.is.server.entity.RoomEntity;
import ru.ulstu.is.server.entity.UserEntity;

/**
 * Заполнение БД большим количеством записей для тестирования методов
 * REST-контроллеров с пагинацией и без неё.
 *
 * Запуск: аргумент командной строки --populate или --populate=N, где N - число
 * бронирований (по умолчанию 10000). Остальные данные пропорциональны N:
 * отелей N/100 (не меньше 10), номеров по 10 на отель, пользователей N/5 (не меньше 10).
 *
 * Пример: ./gradlew -Pargs="--populate=50000"
 */
@Component
public class PopulateRunner implements CommandLineRunner {
    private static final String ARG = "--populate";
    private static final int DEFAULT_BOOKINGS = 10_000;
    private static final int CHUNK = 500;
    private static final int ROOMS_PER_HOTEL = 10;

    private static final String[] CITIES = { "Санкт-Петербург", "Москва", "Казань", "Сочи", "Ульяновск",
            "Екатеринбург", "Калининград", "Нижний Новгород" };
    private static final String[] HOTEL_WORDS = { "Grand", "Aurora", "Palace", "Central", "Riverside", "Plaza",
            "Imperial", "Park", "Royal", "Garden" };
    private static final String[] ROOM_TYPES = { "Одноместный", "Двухместный", "Двухместный раздельный",
            "Семейный", "Люкс" };
    private static final String[] FIRST_NAMES = { "Иван", "Пётр", "Анна", "Мария", "Сергей", "Ольга", "Дмитрий",
            "Елена", "Алексей", "Наталья" };
    private static final String[] LAST_NAMES = { "Иванов", "Петров", "Сидоров", "Смирнов", "Кузнецов", "Попов",
            "Соколов", "Лебедев", "Козлов", "Новиков" };

    private final Logger log = LoggerFactory.getLogger(PopulateRunner.class);
    private final EntityManager em;
    private final TransactionTemplate tx;

    public PopulateRunner(EntityManager em, TransactionTemplate tx) {
        this.em = em;
        this.tx = tx;
    }

    @Override
    public void run(String... args) {
        for (final String arg : args) {
            if (arg.equals(ARG)) {
                populate(DEFAULT_BOOKINGS);
                return;
            }
            if (arg.startsWith(ARG + "=")) {
                populate(Integer.parseInt(arg.substring(ARG.length() + 1)));
                return;
            }
        }
    }

    private void populate(int bookingsCount) {
        final int hotelsCount = Math.max(bookingsCount / 100, 10);
        final int usersCount = Math.max(bookingsCount / 5, 10);
        final Random random = new Random(42);
        final long start = System.currentTimeMillis();
        log.info("Populate: {} hotels, {} rooms, {} users, {} bookings",
                hotelsCount, hotelsCount * ROOMS_PER_HOTEL, usersCount, bookingsCount);

        final List<Long> hotelIds = new ArrayList<>();
        for (int from = 0; from < hotelsCount; from += CHUNK) {
            final int to = Math.min(from + CHUNK, hotelsCount);
            final int first = from;
            tx.executeWithoutResult(status -> {
                for (int i = first; i < to; i++) {
                    final HotelEntity hotel = new HotelEntity();
                    hotel.setName(HOTEL_WORDS[random.nextInt(HOTEL_WORDS.length)] + " Hotel #" + (i + 1));
                    hotel.setCity(CITIES[random.nextInt(CITIES.length)]);
                    hotel.setAddress("ул. Тестовая, " + (1 + random.nextInt(200)));
                    hotel.setRating(Math.round((3 + random.nextDouble() * 2) * 10) / 10.0);
                    hotel.setDescription("Тестовый отель №" + (i + 1));
                    em.persist(hotel);
                    hotelIds.add(hotel.getId());
                }
                em.flush();
                em.clear();
            });
        }

        final List<Long> roomIds = new ArrayList<>();
        final List<Double> roomPrices = new ArrayList<>();
        final List<Integer> roomCapacities = new ArrayList<>();
        final int roomsCount = hotelsCount * ROOMS_PER_HOTEL;
        for (int from = 0; from < roomsCount; from += CHUNK) {
            final int to = Math.min(from + CHUNK, roomsCount);
            final int first = from;
            tx.executeWithoutResult(status -> {
                for (int i = first; i < to; i++) {
                    final RoomEntity room = new RoomEntity();
                    room.setHotel(em.getReference(HotelEntity.class, hotelIds.get(i / ROOMS_PER_HOTEL)));
                    room.setType(ROOM_TYPES[random.nextInt(ROOM_TYPES.length)]);
                    room.setCapacity(1 + random.nextInt(4));
                    room.setPrice(2000.0 + random.nextInt(20) * 500);
                    room.setAvailable(true);
                    room.setAvailableCount(1 + random.nextInt(5));
                    em.persist(room);
                    roomIds.add(room.getId());
                    roomPrices.add(room.getPrice());
                    roomCapacities.add(room.getCapacity());
                }
                em.flush();
                em.clear();
            });
        }

        final List<Long> userIds = new ArrayList<>();
        for (int from = 0; from < usersCount; from += CHUNK) {
            final int to = Math.min(from + CHUNK, usersCount);
            final int first = from;
            tx.executeWithoutResult(status -> {
                for (int i = first; i < to; i++) {
                    final UserEntity user = new UserEntity();
                    user.setFirstName(FIRST_NAMES[random.nextInt(FIRST_NAMES.length)]);
                    user.setLastName(LAST_NAMES[random.nextInt(LAST_NAMES.length)]);
                    user.setEmail("user" + (i + 1) + "@example.com");
                    user.setPhone(String.format("+7999%07d", i + 1));
                    em.persist(user);
                    userIds.add(user.getId());
                }
                em.flush();
                em.clear();
            });
        }

        final LocalDate base = LocalDate.of(2026, 1, 1);
        for (int from = 0; from < bookingsCount; from += CHUNK) {
            final int to = Math.min(from + CHUNK, bookingsCount);
            final int first = from;
            tx.executeWithoutResult(status -> {
                for (int i = first; i < to; i++) {
                    final int roomIndex = random.nextInt(roomIds.size());
                    final LocalDate checkIn = base.plusDays(random.nextInt(730));
                    final int nights = 1 + random.nextInt(7);
                    final BookingEntity booking = new BookingEntity();
                    booking.setUser(em.getReference(UserEntity.class, userIds.get(random.nextInt(userIds.size()))));
                    booking.setRoom(em.getReference(RoomEntity.class, roomIds.get(roomIndex)));
                    booking.setCheckIn(checkIn);
                    booking.setCheckOut(checkIn.plusDays(nights));
                    booking.setGuests(1 + random.nextInt(roomCapacities.get(roomIndex)));
                    booking.setTotalPrice(roomPrices.get(roomIndex) * nights);
                    booking.setStatus(random.nextInt(5) == 0 ? Constants.STATUS_CANCELLED
                            : Constants.STATUS_CONFIRMED);
                    em.persist(booking);
                }
                em.flush();
                em.clear();
            });
        }
        log.info("Populate finished in {} ms", System.currentTimeMillis() - start);
    }
}
