package ru.ulstu.is.server.service;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import ru.ulstu.is.server.api.PageRs;
import ru.ulstu.is.server.api.hotel.HotelRoomStatsRs;
import ru.ulstu.is.server.api.hotel.HotelRq;
import ru.ulstu.is.server.api.hotel.HotelRs;
import ru.ulstu.is.server.entity.FileEntity;
import ru.ulstu.is.server.entity.HotelEntity;
import ru.ulstu.is.server.error.NotFoundException;
import ru.ulstu.is.server.repository.HotelRepository;
import ru.ulstu.is.server.repository.specification.HotelSpecifications;

@Service
public class HotelService {
    private final HotelRepository repository;
    private final FileService fileService;

    public HotelService(HotelRepository repository, FileService fileService) {
        this.repository = repository;
        this.fileService = fileService;
    }

    @Transactional(propagation = Propagation.MANDATORY)
    HotelEntity getEntity(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new NotFoundException("Hotel", id));
    }

    @Transactional(readOnly = true)
    public List<HotelRs> getAll() {
        return repository.findAll().stream().map(HotelRs::fromEntity).toList();
    }

    // Постраничная выборка (page начинается с 0), сортировка по id
    @Transactional(readOnly = true)
    public PageRs<HotelRs> getPage(int page, int size) {
        return getPage(page, size, null);
    }

    // Страница отелей только по городу
    @Transactional(readOnly = true)
    public PageRs<HotelRs> getPage(int page, int size, String city) {
        return getPage(page, size, city, null, null, null, null);
    }

    // Страница отелей с отбором; все условия необязательны:
    // city - часть названия города, minRating - минимальный рейтинг,
    // checkIn и checkOut - период проживания (задаются вместе),
    // guests - число гостей (нужен доступный номер такой вместимости,
    // а при заданных датах - свободный на этот период)
    @Transactional(readOnly = true)
    public PageRs<HotelRs> getPage(
            int page, int size, String city, Double minRating,
            LocalDate checkIn, LocalDate checkOut, Integer guests) {
        if ((checkIn == null) != (checkOut == null)) {
            throw new IllegalArgumentException("Both check-in and check-out dates must be set");
        }
        if (checkIn != null && !checkOut.isAfter(checkIn)) {
            throw new IllegalArgumentException("Check-out date must be after check-in date");
        }
        final var pageable = PageRequest.of(page, size, Sort.by("id"));
        final var pageData = repository.findAll(
                HotelSpecifications.filter(city, minRating, checkIn, checkOut, guests), pageable);
        return PageRs.fromPage(pageData, HotelRs::fromEntity);
    }

    @Transactional(readOnly = true)
    public HotelRs get(Long id) {
        return HotelRs.fromEntity(getEntity(id));
    }

    @Transactional
    public HotelRs create(HotelRq dto) {
        final HotelEntity entity = new HotelEntity();
        fillEntity(entity, dto);
        return HotelRs.fromEntity(repository.save(entity));
    }

    @Transactional
    public HotelRs update(Long id, HotelRq dto) {
        final HotelEntity entity = getEntity(id);
        fillEntity(entity, dto);
        return HotelRs.fromEntity(repository.save(entity));
    }

    @Transactional
    public HotelRs delete(Long id) {
        final HotelEntity entity = getEntity(id);
        final HotelRs result = HotelRs.fromEntity(entity);
        // Файлы отеля и его номеров удаляются вместе с ними (после удаления самих записей)
        final List<FileEntity> files = new ArrayList<>();
        if (entity.getImageFile() != null) {
            files.add(entity.getImageFile());
        }
        entity.getRooms().forEach(room -> {
            if (room.getImageFile() != null) {
                files.add(room.getImageFile());
            }
        });
        repository.delete(entity);
        files.forEach(file -> fileService.delete(file.getId()));
        return result;
    }

    @Transactional(readOnly = true)
    public List<HotelRoomStatsRs> getAllHotelsRoomStats(Integer minCapacity) {
        final int capacity = minCapacity == null ? 1 : minCapacity;
        return repository.getAllHotelsRoomStatistics(capacity).stream()
                .map(HotelRoomStatsRs::fromEntity)
                .toList();
    }

    @Transactional(readOnly = true)
    public HotelRoomStatsRs getHotelRoomStats(Long id) {
        final HotelEntity hotel = getEntity(id);
        // У отеля может не быть доступных номеров — тогда статистика нулевая
        return repository.getHotelRoomStatistics(hotel.getId())
                .map(HotelRoomStatsRs::fromEntity)
                .orElseGet(() -> new HotelRoomStatsRs(HotelRs.fromEntity(hotel), 0L, 0.0, 0.0, 0.0));
    }

    private void fillEntity(HotelEntity entity, HotelRq dto) {
        entity.setName(dto.name());
        entity.setAddress(dto.address());
        entity.setCity(dto.city());
        entity.setRating(dto.rating());
        entity.setDescription(dto.description());
        entity.setImage(dto.image());
        entity.setImageFile(fileService.replace(entity.getImageFile(), dto.imageId()));
    }
}
