import { BaseReadApi } from "@/shared/api";

import type { Room } from "../types";

class RoomsApi extends BaseReadApi<Room> {}

export const roomApi = new RoomsApi("room");

export const getRooms = async (signal?: AbortSignal): Promise<Room[]> => {
    const data = await roomApi.getAll(signal);

    console.debug("Get rooms data:", data);

    return data;
};