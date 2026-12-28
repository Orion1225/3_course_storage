package ru.ulstu.is.server.api;

import java.util.Collections;
import java.util.List;
import java.util.Optional;
import java.util.function.Function;

import org.springframework.data.domain.Page;

/**
 * DTO страницы данных: сами записи, общее число страниц и общее число записей.
 */
public record PageRs<D>(List<D> data, Integer pages, Long items) {
    public List<D> data() {
        return Optional.ofNullable(data).orElse(Collections.emptyList());
    }

    public static <E, D> PageRs<D> fromPage(Page<E> page, Function<E, D> converter) {
        final var data = page.getContent().stream().map(converter::apply).toList();
        return new PageRs<>(data, page.getTotalPages(), page.getTotalElements());
    }
}
