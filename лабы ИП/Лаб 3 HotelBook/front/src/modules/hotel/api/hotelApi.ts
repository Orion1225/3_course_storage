import { BaseApi } from "@/shared/api";

import type { Hotel, HotelEntry } from "../types";

class HotelsApi extends BaseApi<Hotel, HotelEntry> {}

export const hotelApi = new HotelsApi("hotel");

export const getHotels = async (signal?: AbortSignal) => {
    const data = await hotelApi.getAll(signal);
    console.debug("Get hotels data:", data);

    return {
        data,
        pages: 1,
    };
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
    await hotelApi.delete(hotel.id);
    console.debug("Delete hotel:", hotel);

    return hotel;
};