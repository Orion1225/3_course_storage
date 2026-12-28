package ru.ulstu.is.server.service;

import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.List;

import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import ru.ulstu.is.server.api.PageRs;
import ru.ulstu.is.server.api.booking.BookingRq;
import ru.ulstu.is.server.api.booking.BookingRs;
import ru.ulstu.is.server.api.booking.HotelRevenueRs;
import ru.ulstu.is.server.configuration.Constants;
import ru.ulstu.is.server.entity.BookingEntity;
import ru.ulstu.is.server.entity.RoomEntity;
import ru.ulstu.is.server.entity.UserEntity;
import ru.ulstu.is.server.error.NotFoundException;
import ru.ulstu.is.server.repository.AccountRepository;
import ru.ulstu.is.server.repository.BookingRepository;
import ru.ulstu.is.server.repository.specification.BookingSpecifications;

@Service
public class BookingService {
    private final BookingRepository repository;
    private final UserService userService;
    private final RoomService roomService;
    private final AccountRepository accountRepository;

    public BookingService(
            BookingRepository repository,
            UserService userService,
            RoomService roomService,
            AccountRepository accountRepository) {
        this.repository = repository;
        this.userService = userService;
        this.roomService = roomService;
        this.accountRepository = accountRepository;
    }

    @Transactional(propagation = Propagation.MANDATORY)
    BookingEntity getEntity(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new NotFoundException("Booking", id));
    }

    @Transactional(readOnly = true)
    public List<BookingRs> getAll() {
        return repository.findAll().stream().map(BookingRs::fromEntity).toList();
    }

    // Постраничная выборка (page начинается с 0), сортировка по id
    @Transactional(readOnly = true)
    public PageRs<BookingRs> getPage(int page, int size) {
        return getPage(page, size, null, null, null, null, null);
    }

    // Постраничная выборка с отбором; все условия необязательны:
    // hotelId - отель, status - статус, dateFrom и dateTo - границы даты заезда,
    // guest - часть фамилии или имени гостя
    @Transactional(readOnly = true)
    public PageRs<BookingRs> getPage(
            int page, int size, Long hotelId, String status,
            LocalDate dateFrom, LocalDate dateTo, String guest) {
        if (dateFrom != null && dateTo != null && dateFrom.isAfter(dateTo)) {
            throw new IllegalArgumentException("Invalid period: dateFrom must be before or equal to dateTo");
        }
        final var pageData = repository.findAll(
                BookingSpecifications.filter(hotelId, status, dateFrom, dateTo, guest),
                PageRequest.of(page, size, Sort.by("id")));
        return PageRs.fromPage(pageData, BookingRs::fromEntity);
    }

    @Transactional(readOnly = true)
    public BookingRs get(Long id) {
        return BookingRs.fromEntity(getEntity(id));
    }

    // «Мои бронирования»: страница бронирований, созданных от имени учётной записи
    // (page начинается с 0), новые записи идут первыми
    @Transactional(readOnly = true)
    public PageRs<BookingRs> getMyPage(Long accountId, int page, int size) {
        final var pageData = repository.findByAccountId(
                accountId,
                PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "id")));
        return PageRs.fromPage(pageData, BookingRs::fromEntity);
    }

    @Transactional
    public BookingRs create(BookingRq dto) {
        return create(dto, null);
    }

    // Бронирование обычного пользователя: гость берётся из профиля его учётной записи,
    // значение userId из запроса игнорируется (оформить бронь на другого гостя нельзя)
    @Transactional
    public BookingRs createOwn(BookingRq dto, Long accountId) {
        final UserEntity guest = userService.getEntityByAccountId(accountId);
        return create(new BookingRq(
                guest.getId(), dto.hotelId(), dto.roomId(), dto.checkIn(), dto.checkOut(),
                dto.guests(), dto.totalPrice(), dto.status()), accountId);
    }

    // Бронирование учётной записи: чужое или несуществующее одинаково отвечает «не найдено»
    private BookingEntity getOwnEntity(Long id, Long accountId) {
        return repository.findByIdAndAccountId(id, accountId)
                .orElseThrow(() -> new NotFoundException("Booking", id));
    }

    @Transactional(readOnly = true)
    public BookingRs getOwn(Long id, Long accountId) {
        return BookingRs.fromEntity(getOwnEntity(id, accountId));
    }

    // Изменение своего бронирования: гость по-прежнему берётся из профиля учётной записи
    @Transactional
    public BookingRs updateOwn(Long id, BookingRq dto, Long accountId) {
        getOwnEntity(id, accountId);
        final UserEntity guest = userService.getEntityByAccountId(accountId);
        return update(id, new BookingRq(
                guest.getId(), dto.hotelId(), dto.roomId(), dto.checkIn(), dto.checkOut(),
                dto.guests(), dto.totalPrice(), dto.status()));
    }

    @Transactional
    public BookingRs deleteOwn(Long id, Long accountId) {
        getOwnEntity(id, accountId);
        return delete(id);
    }

    // accountId - учётная запись, от имени которой создаётся бронирование (может быть null)
    @Transactional
    public BookingRs create(BookingRq dto, Long accountId) {
        final UserEntity user = userService.getEntity(dto.userId());
        final RoomEntity room = getRoom(dto);
        final BookingEntity entity = new BookingEntity();
        fillEntity(entity, dto);
        checkRoomIsFree(room, entity, -1L);
        entity.setUser(user);
        entity.setRoom(room);
        if (accountId != null) {
            entity.setAccount(accountRepository.getReferenceById(accountId));
        }

        final BookingEntity saved = repository.save(entity);
        // id уже назначен — связываем вторые стороны двунаправленных связей
        user.addBooking(saved);
        room.addBooking(saved);
        return BookingRs.fromEntity(saved);
    }

    @Transactional
    public BookingRs update(Long id, BookingRq dto) {
        final UserEntity user = userService.getEntity(dto.userId());
        final RoomEntity room = getRoom(dto);
        final BookingEntity entity = getEntity(id);
        fillEntity(entity, dto);
        checkRoomIsFree(room, entity, id);

        if (!entity.getUser().getId().equals(user.getId())) {
            entity.getUser().removeBooking(entity);
            user.addBooking(entity);
        }
        if (!entity.getRoom().getId().equals(room.getId())) {
            entity.getRoom().removeBooking(entity);
            room.addBooking(entity);
        }
        return BookingRs.fromEntity(repository.save(entity));
    }

    @Transactional
    public BookingRs delete(Long id) {
        final BookingEntity entity = getEntity(id);
        final BookingRs result = BookingRs.fromEntity(entity);
        entity.getUser().removeBooking(entity);
        entity.getRoom().removeBooking(entity);
        repository.delete(entity);
        return result;
    }

    @Transactional(readOnly = true)
    public List<HotelRevenueRs> getHotelsRevenue(LocalDate dateFrom, LocalDate dateTo) {
        if (dateFrom == null || dateTo == null || dateFrom.isAfter(dateTo)) {
            throw new IllegalArgumentException("Invalid period: dateFrom must be before or equal to dateTo");
        }
        return repository.getHotelsRevenue(Constants.STATUS_CONFIRMED, dateFrom, dateTo).stream()
                .map(HotelRevenueRs::fromEntity)
                .toList();
    }

    private RoomEntity getRoom(BookingRq dto) {
        final RoomEntity room = roomService.getEntity(dto.roomId());
        if (!room.getHotel().getId().equals(dto.hotelId())) {
            throw new IllegalArgumentException(
                    String.format("Room %s does not belong to hotel %s", dto.roomId(), dto.hotelId()));
        }
        return room;
    }

    // Проверка доступности номера: подтверждённая бронь допустима, только если
    // номер доступен и на выбранные даты занято меньше номеров, чем всего
    // (availableCount).
    private void checkRoomIsFree(RoomEntity room, BookingEntity entity, Long excludeId) {
        // отменённая бронь номер не занимает
        if (!Constants.STATUS_CONFIRMED.equals(entity.getStatus())) {
            return;
        }
        if (!Boolean.TRUE.equals(room.getAvailable())) {
            throw new IllegalArgumentException("Room " + room.getId() + " is not available");
        }
        final long busy = repository.countOverlappingBookings(
                room.getId(), Constants.STATUS_CONFIRMED,
                entity.getCheckIn(), entity.getCheckOut(), excludeId);
        if (busy >= room.getAvailableCount()) {
            throw new IllegalArgumentException(String.format(
                    "Нет свободных номеров этого типа на выбранные даты (занято %d из %d)",
                    busy, room.getAvailableCount()));
        }
    }

    private LocalDate parseDate(String value) {
        try {
            return LocalDate.parse(value, Constants.DATE_FORMATTER);
        } catch (DateTimeParseException e) {
            throw new IllegalArgumentException("Invalid date (expected " + Constants.DATE_PATTERN + "): " + value);
        }
    }

    private void fillEntity(BookingEntity entity, BookingRq dto) {
        final LocalDate checkIn = parseDate(dto.checkIn());
        final LocalDate checkOut = parseDate(dto.checkOut());
        if (!checkOut.isAfter(checkIn)) {
            throw new IllegalArgumentException("Check-out date must be after check-in date");
        }
        entity.setCheckIn(checkIn);
        entity.setCheckOut(checkOut);
        entity.setGuests(dto.guests());
        entity.setTotalPrice(dto.totalPrice());
        entity.setStatus(dto.status());
    }
}
