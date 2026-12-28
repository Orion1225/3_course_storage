import { BaseApi, BaseReadApi } from "@/shared/api";
import type { BaseEntity } from "@/shared/types";
import { isoToRu, ruToIso } from "@/shared/utils/date";

import { STATUS_CONFIRMED } from "../types";
import type { Booking, BookingEntry, BookingFilters } from "../types";

class BookingsApi extends BaseApi<Booking, BookingEntry> {}

export const bookingApi = new BookingsApi("booking");
// Свои бронирования (обычный пользователь): чтение, изменение и удаление только собственных записей
const myBookingApi = new BookingsApi("booking/my");

interface RoomInfo extends BaseEntity {
    available: boolean;
    availableCount: number;
}

const roomInfoApi = new BaseReadApi<RoomInfo>("room");

// Параметры отбора для запроса: пустые значения в запрос не попадают, даты переводятся в дд.мм.гггг
const toParams = (filters: BookingFilters): Record<string, string> => {
    const params: Record<string, string> = {};
    if (filters.hotelId) params.hotelId = filters.hotelId;
    if (filters.status) params.status = filters.status;
    if (filters.dateFrom) params.dateFrom = isoToRu(filters.dateFrom);
    if (filters.dateTo) params.dateTo = isoToRu(filters.dateTo);
    if (filters.guest?.trim()) params.guest = filters.guest.trim();
    return params;
};

// Без номера страницы возвращаются все бронирования, иначе - одна страница
// filters работают только вместе с номером страницы: отбор выполняет сервер
export const getBookings = async (page?: number, signal?: AbortSignal, filters: BookingFilters = {}) => {
    if (page === undefined) {
        const data = await bookingApi.getAll(signal);
        console.debug("Get bookings data:", data);
        return { data, pages: 1, items: data.length };
    }
    const data = await bookingApi.getPage(page, undefined, signal, toParams(filters));
    console.debug("Get bookings page:", data);
    return data;
};

// Бронирования текущего пользователя (одна страница, новые записи первыми)
const myBookingsApi = new BaseReadApi<Booking>("booking/my");

export const getMyBookings = async (page: number, signal?: AbortSignal) => {
    const data = await myBookingsApi.getPage(page, undefined, signal);
    console.debug("Get my bookings page:", data);
    return data;
};

export const getBooking = async (id: string | number, signal?: AbortSignal, mine = false) => {
    const data = await (mine ? myBookingApi : bookingApi).get(id, signal);
    const entry: BookingEntry = {
        id: data.id,
        userId: data.userId,
        hotelId: data.hotelId,
        roomId: data.roomId,
        checkIn: ruToIso(data.checkIn),
        checkOut: ruToIso(data.checkOut),
        guests: data.guests,
        totalPrice: data.totalPrice,
        status: data.status,
    };
    console.debug("Get booking data:", entry);
    return entry;
};

// Быстрая проверка доступности номера. Занятость номера на выбранные даты
// проверяет сервер (BookingService), ошибка приходит в сообщении ответа.
const assertRoomIsFree = async (booking: BookingEntry) => {
    if (booking.status !== STATUS_CONFIRMED) {
        return;
    }

    const room = await roomInfoApi.get(booking.roomId!);
    if (!room.available) {
        throw new Error("Номер недоступен для бронирования");
    }
};

// mine = true - изменение своего бронирования (создание всегда идёт через общий адрес)
export const saveBooking = async (booking: BookingEntry, mine = false) => {
    await assertRoomIsFree(booking);

    const dataToSave: BookingEntry = {
        ...booking,
        checkIn: isoToRu(booking.checkIn),
        checkOut: isoToRu(booking.checkOut),
    };
    const savedBooking = await (mine && booking.id ? myBookingApi : bookingApi).save(dataToSave);
    console.debug("Save booking:", savedBooking);
    return savedBooking;
};

export const removeBooking = async (booking: Booking) => {
    await bookingApi.delete(booking.id);
    console.debug("Delete booking:", booking);
    return booking;
};

export const removeMyBooking = async (booking: Booking) => {
    await myBookingApi.delete(booking.id);
    console.debug("Delete my booking:", booking);
    return booking;
};
