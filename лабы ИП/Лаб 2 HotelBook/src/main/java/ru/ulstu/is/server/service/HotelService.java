package ru.ulstu.is.server.service;

import java.util.List;

import org.springframework.stereotype.Service;

import ru.ulstu.is.server.api.hotel.HotelRq;
import ru.ulstu.is.server.api.hotel.HotelRs;
import ru.ulstu.is.server.entity.HotelEntity;
import ru.ulstu.is.server.error.NotFoundException;
import ru.ulstu.is.server.repository.HotelRepository;

@Service
public class HotelService {
    private final HotelRepository repository;

    public HotelService(HotelRepository repository) {
        this.repository = repository;

        // Добавляем начальные данные, только если репозиторий пуст.
        if (repository.findAll().isEmpty()) {
            create(new HotelRq(
                    "Grand Hotel",
                    "Невский проспект, 25",
                    "Санкт-Петербург",
                    4.8,
                    "Комфортабельный отель в центре города",
                    "grand-hotel.jpg"));

            create(new HotelRq(
                    "Aurora Hotel",
                    "Лиговский проспект, 40",
                    "Санкт-Петербург",
                    4.5,
                    "Современный отель рядом с центром города",
                    "aurora-hotel.jpg"));

            create(new HotelRq(
                    "Nevsky Palace",
                    "Невский проспект, 80",
                    "Санкт-Петербург",
                    4.7,
                    "Отель в историческом центре Санкт-Петербурга",
                    "nevsky-palace.png"));
        }
    }

    private HotelEntity getEntity(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new NotFoundException("Hotel", id));
    }

    public List<HotelRs> getAll() {
        return repository.findAll()
                .stream()
                .map(HotelRs::fromEntity)
                .toList();
    }

    public HotelRs get(Long id) {
        return HotelRs.fromEntity(getEntity(id));
    }

    public HotelRs create(HotelRq dto) {
        HotelEntity entity = new HotelEntity();
        fillEntity(entity, dto);

        HotelEntity savedEntity = repository.save(entity);
        return HotelRs.fromEntity(savedEntity);
    }

    public HotelRs update(Long id, HotelRq dto) {
        HotelEntity entity = getEntity(id);
        fillEntity(entity, dto);

        HotelEntity savedEntity = repository.save(entity);
        return HotelRs.fromEntity(savedEntity);
    }

    public HotelRs delete(Long id) {
        HotelEntity entity = getEntity(id);
        repository.delete(entity);

        return HotelRs.fromEntity(entity);
    }

    private void fillEntity(HotelEntity entity, HotelRq dto) {
        entity.setName(dto.name());
        entity.setAddress(dto.address());
        entity.setCity(dto.city());
        entity.setRating(dto.rating());
        entity.setDescription(dto.description());
        entity.setImage(dto.image());
    }
}
