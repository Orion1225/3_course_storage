import { useQuery } from "@tanstack/react-query";

import { getRooms } from "../api/roomApi";
import type { Room } from "../types";

const EMPTY_ARRAY: Room[] = [];

export const useRooms = (hotelId?: string) => {
    const {
        data: rooms,
        isFetching,
        error,
    } = useQuery({
        queryKey: ["rooms", hotelId],
        queryFn: async ({ signal }) => {
            const data = await getRooms(signal);

            return data.filter(
                (room) => String(room.hotelId) === String(hotelId)
            );
        },
        enabled: !!hotelId,
    });

    const errorMessage = error instanceof Error ? error.message : null;

    return {
        rooms: rooms ?? EMPTY_ARRAY,
        isLoading: isFetching,
        error: errorMessage,
    };
};