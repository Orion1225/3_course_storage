import { BaseApi } from "@/shared/api";

import type { Hotel, HotelEntry } from "../types";

class HotelsApi extends BaseApi<Hotel, HotelEntry> {}

export const hotelApi = new HotelsApi("hotel");

// Без номера страницы возвращаются все отели, иначе - одна страница
// city и size работают только вместе с номером страницы: поиск по городу выполняет сервер
export const getHotels = async (page?: number, signal?: AbortSignal, city?: string, size?: number) => {
    if (page === undefined) {
        const data = await hotelApi.getAll(signal);
        console.debug("Get hotels data:", data);
        return { data, pages: 1, items: data.length };
    }

    const data = await hotelApi.getPage(page, size, signal, city ? { city } : {});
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