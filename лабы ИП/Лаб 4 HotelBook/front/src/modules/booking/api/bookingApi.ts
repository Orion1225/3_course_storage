import { BaseApi, BaseReadApi } from "@/shared/api";
import type { BaseEntity } from "@/shared/types";
import { isoToRu, ruToIso } from "@/shared/utils/date";

import { STATUS_CONFIRMED } from "../types";
import type { Booking, BookingEntry } from "../types";

class BookingsApi extends BaseApi<Booking, BookingEntry> {}

export const bookingApi = new BookingsApi("booking");

interface RoomInfo extends BaseEntity {
    available: boolean;
    availableCount: number;
}

const roomInfoApi = new BaseReadApi<RoomInfo>("room");

// Без номера страницы возвращаются все бронирования, иначе - одна страница
export const getBookings = async (page?: number, signal?: AbortSignal) => {
    if (page === undefined) {
        const data = await bookingApi.getAll(signal);
        console.debug("Get bookings data:", data);
        return { data, pages: 1, items: data.length };
    }

    const data = await bookingApi.getPage(page, undefined, signal);
    console.debug("Get bookings page:", data);
    return data;
};

export const getBooking = async (id: string | number, signal?: AbortSignal) => {
    const data = await bookingApi.get(id, signal);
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

export const saveBooking = async (booking: BookingEntry) => {
    await assertRoomIsFree(booking);

    const dataToSave: BookingEntry = {
        ...booking,
        checkIn: isoToRu(booking.checkIn),
        checkOut: isoToRu(booking.checkOut),
    };
    const savedBooking = await bookingApi.save(dataToSave);
    console.debug("Save booking:", savedBooking);
    return savedBooking;
};

export const removeBooking = async (booking: Booking) => {
    await bookingApi.delete(booking.id);
    console.debug("Delete booking:", booking);
    return booking;
};
