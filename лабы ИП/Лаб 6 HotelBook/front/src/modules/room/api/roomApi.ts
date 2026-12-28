import { BaseApi, BaseReadApi } from "@/shared/api";
import { isoToRu } from "@/shared/utils/date";

import type { Room, RoomEntry, RoomFree } from "../types";

class RoomsApi extends BaseApi<Room, RoomEntry> {}

export const roomApi = new RoomsApi("room");

// Все номера без пагинации (при указании hotelId - только номера этого отеля)
export const getRooms = async (signal?: AbortSignal, hotelId?: string | number): Promise<Room[]> => {
    const data = await roomApi.getAll(signal, hotelId ? `hotelId=${hotelId}` : "");

    console.debug("Get rooms data:", data);

    return data;
};

// Одна страница номеров
export const getRoomsPage = async (page: number, signal?: AbortSignal) => {
    const data = await roomApi.getPage(page, undefined, signal);

    console.debug("Get rooms page:", data);

    return data;
};

export const getRoom = async (id: string | number, signal?: AbortSignal) => {
    const data = await roomApi.get(id, signal);
    console.debug("Get room data:", data);
    return data;
};

export const saveRoom = async (room: RoomEntry) => {
    const savedRoom = await roomApi.save(room);
    console.debug("Save room:", savedRoom);
    return savedRoom;
};

export const removeRoom = async (room: Room) => {
    // Бронирования номера удаляются на сервере каскадно
    await roomApi.delete(room.id);
    console.debug("Delete room:", room);
    return room;
};

class RoomFreeApi extends BaseReadApi<RoomFree> {
    constructor() {
        super("room");
    }

    // GET /room/free?hotelId=..&checkIn=дд.мм.гггг&checkOut=дд.мм.гггг
    async getFree(hotelId: string | number, checkIn: string, checkOut: string, signal?: AbortSignal) {
        const params = new URLSearchParams({
            hotelId: String(hotelId),
            checkIn: isoToRu(checkIn),
            checkOut: isoToRu(checkOut),
        });
        return this.getAllWithParams<RoomFree[]>(params.toString(), signal, "/free");
    }
}

const roomFreeApi = new RoomFreeApi();

// Сколько номеров каждого типа свободно в отеле на период (даты в формате гггг-мм-дд)
export const getRoomsFree = async (
    hotelId: string | number,
    checkIn: string,
    checkOut: string,
    signal?: AbortSignal
): Promise<RoomFree[]> => {
    const data = await roomFreeApi.getFree(hotelId, checkIn, checkOut, signal);
    console.debug("Get rooms free:", data);
    return data;
};
