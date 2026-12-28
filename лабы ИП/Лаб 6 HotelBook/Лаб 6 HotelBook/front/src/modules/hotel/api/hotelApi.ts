import { BaseApi } from "@/shared/api";
import { isoToRu } from "@/shared/utils/date";

import type { Hotel, HotelEntry, HotelFilters } from "../types";

class HotelsApi extends BaseApi<Hotel, HotelEntry> {}

export const hotelApi = new HotelsApi("hotel");

// Параметры отбора для запроса: пустые значения в запрос не попадают, даты переводятся в дд.мм.гггг
const toParams = (filters: HotelFilters): Record<string, string> => {
    const params: Record<string, string> = {};
    if (filters.city?.trim()) params.city = filters.city.trim();
    if (filters.minRating) params.minRating = String(filters.minRating);
    if (filters.checkIn && filters.checkOut) {
        params.checkIn = isoToRu(filters.checkIn);
        params.checkOut = isoToRu(filters.checkOut);
    }
    if (filters.guests) params.guests = String(filters.guests);
    return params;
};

// Без номера страницы возвращаются все отели, иначе - одна страница
// filters и size работают только вместе с номером страницы: отбор выполняет сервер
export const getHotels = async (page?: number, signal?: AbortSignal, filters: HotelFilters = {}, size?: number) => {
    if (page === undefined) {
        const data = await hotelApi.getAll(signal);
        console.debug("Get hotels data:", data);
        return { data, pages: 1, items: data.length };
    }
    const data = await hotelApi.getPage(page, size, signal, toParams(filters));
    console.debug("Get hotels page:", data);
    return data;
};

export const getHotel = async (id: string | number, signal?: AbortSignal) => {
    const data = await hotelApi.get(id, signal);
    console.debug("Get hotel data:", data);

    return data;
};

export const saveHotel = async (hotel: HotelEntry) => {
    const savedHotel = await hotelApi.save(hotel);
    console.debug("Save hotel:", savedHotel);

    return savedHotel;
};

export const removeHotel = async (hotel: Hotel) => {
    // Номера отеля и их бронирования удаляются на сервере каскадно
    await hotelApi.delete(hotel.id);
    console.debug("Delete hotel:", hotel);

    return hotel;
};