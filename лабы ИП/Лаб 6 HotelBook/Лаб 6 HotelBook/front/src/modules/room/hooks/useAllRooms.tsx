import { useQuery } from "@tanstack/react-query";

import { getRooms } from "../api/roomApi";
import type { Room } from "../types";

const EMPTY_ARRAY: Room[] = [];

// Все номера всех отелей (для списков и выпадающих списков)
export const useAllRooms = () => {
    const {
        data: rooms,
        isFetching,
        error,
    } = useQuery({
        queryKey: ["rooms", "all"],
        queryFn: async ({ signal }) => getRooms(signal),
    });

    const errorMessage = error instanceof Error ? error.message : null;

    return {
        rooms: rooms ?? EMPTY_ARRAY,
        isLoading: isFetching,
        error: errorMessage,
    };
};
