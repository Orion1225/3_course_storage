package ru.ulstu.is.server.service;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import ru.ulstu.is.server.api.PageRs;
import ru.ulstu.is.server.api.room.RoomFreeRs;
import ru.ulstu.is.server.api.room.RoomRq;
import ru.ulstu.is.server.api.room.RoomRs;
import ru.ulstu.is.server.configuration.Constants;
import ru.ulstu.is.server.entity.FileEntity;
import ru.ulstu.is.server.entity.HotelEntity;
import ru.ulstu.is.server.entity.RoomEntity;
import ru.ulstu.is.server.error.NotFoundException;
import ru.ulstu.is.server.repository.BookingRepository;
import ru.ulstu.is.server.repository.RoomRepository;

@Service
public class RoomService {
    private final RoomRepository repository;
    private final BookingRepository bookingRepository;
    private final HotelService hotelService;
    private final FileService fileService;

    public RoomService(
            RoomRepository repository,
            HotelService hotelService,
            FileService fileService,
            BookingRepository bookingRepository) {
        this.bookingRepository = bookingRepository;
        this.repository = repository;
        this.hotelService = hotelService;
        this.fileService = fileService;
    }

    @Transactional(propagation = Propagation.MANDATORY)
    RoomEntity getEntity(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new NotFoundException("Room", id));
    }

    @Transactional(readOnly = true)
    public List<RoomRs> getAll() {
        return repository.findAll().stream().map(RoomRs::fromEntity).toList();
    }

    // Все номера отеля без пагинации (для карточек номеров на странице отеля)
    @Transactional(readOnly = true)
    public List<RoomRs> getAllByHotel(Long hotelId) {
        return repository.findByHotelIdOrderById(hotelId).stream().map(RoomRs::fromEntity).toList();
    }

    // Свободные номера отеля на период [checkIn, checkOut): от общего числа номеров
    // каждого типа (availableCount) отнимается число подтверждённых броней,
    // пересекающихся с периодом. День выезда одного гостя свободен для заезда другого.
    @Transactional(readOnly = true)
    public List<RoomFreeRs> getFree(Long hotelId, LocalDate checkIn, LocalDate checkOut) {
        if (checkIn == null || checkOut == null || !checkOut.isAfter(checkIn)) {
            throw new IllegalArgumentException("Check-out date must be after check-in date");
        }
        final Map<Long, Long> busyByRoom = new HashMap<>();
        for (Object[] row : bookingRepository.countBusyByHotel(
                hotelId, Constants.STATUS_CONFIRMED, checkIn, checkOut)) {
            busyByRoom.put((Long) row[0], (Long) row[1]);
        }
        return repository.findByHotelIdOrderById(hotelId).stream()
                .map(room -> {
                    final int total = room.getAvailableCount();
                    final int busy = busyByRoom.getOrDefault(room.getId(), 0L).intValue();
                    final int free = Boolean.TRUE.equals(room.getAvailable()) ? Math.max(total - busy, 0) : 0;
                    return new RoomFreeRs(room.getId(), total, busy, free);
                })
                .toList();
    }

    // Постраничная выборка (page начинается с 0), сортировка по id
    @Transactional(readOnly = true)
    public PageRs<RoomRs> getPage(int page, int size) {
        final var pageData = repository.findAll(PageRequest.of(page, size, Sort.by("id")));
        return PageRs.fromPage(pageData, RoomRs::fromEntity);
    }

    @Transactional(readOnly = true)
    public RoomRs get(Long id) {
        return RoomRs.fromEntity(getEntity(id));
    }

    @Transactional
    public RoomRs create(RoomRq dto) {
        final HotelEntity hotel = hotelService.getEntity(dto.hotelId());
        final RoomEntity entity = new RoomEntity();
        fillEntity(entity, dto);
        entity.setHotel(hotel);

        final RoomEntity saved = repository.save(entity);
        // id уже назначен — связываем вторую сторону двунаправленной связи
        hotel.addRoom(saved);
        return RoomRs.fromEntity(saved);
    }

    @Transactional
    public RoomRs update(Long id, RoomRq dto) {
        final HotelEntity hotel = hotelService.getEntity(dto.hotelId());
        final RoomEntity entity = getEntity(id);
        fillEntity(entity, dto);

        if (!entity.getHotel().getId().equals(hotel.getId())) {
            entity.getHotel().removeRoom(entity);
            hotel.addRoom(entity);
        }
        return RoomRs.fromEntity(repository.save(entity));
    }

    @Transactional
    public RoomRs delete(Long id) {
        final RoomEntity entity = getEntity(id);
        final RoomRs result = RoomRs.fromEntity(entity);
        entity.getHotel().removeRoom(entity);
        final FileEntity image = entity.getImageFile();
        repository.delete(entity);
        if (image != null) {
            fileService.delete(image.getId());
        }
        return result;
    }

    private void fillEntity(RoomEntity entity, RoomRq dto) {
        entity.setType(dto.type());
        entity.setCapacity(dto.capacity());
        entity.setPrice(dto.price());
        entity.setAvailable(dto.available());
        entity.setAvailableCount(dto.availableCount());
        entity.setImage(dto.image());
        entity.setImageFile(fileService.replace(entity.getImageFile(), dto.imageId()));
    }
}
