package ru.ulstu.is.server.api.room;

/**
 * Занятость номеров отеля на период: id - номер (комната), total - сколько номеров этого типа
 * в отеле, busy - сколько из них занято подтверждёнными бронированиями на период,
 * free - сколько свободно (0, если номер недоступен для бронирования).
 */
public record RoomFreeRs(Long id, Integer total, Integer busy, Integer free) {
}
