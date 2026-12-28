import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";

import { getRoomsFree } from "../api/roomApi";
import type { RoomFree } from "../types";

// Свободные номера отеля на период (даты в формате гггг-мм-дд). Пока даты не выбраны
// или выбраны неверно, запрос не выполняется. Ключ начинается с ["rooms", "free"]:
// после создания, изменения или удаления бронирования данные запрашиваются заново
export const useRoomsFree = (hotelId?: string, checkIn?: string, checkOut?: string) => {
    const hasDates = !!hotelId && !!checkIn && !!checkOut && checkOut > checkIn;

    const {
        data,
        isFetching,
        error,
    } = useQuery({
        queryKey: ["rooms", "free", hotelId, checkIn, checkOut],
        queryFn: async ({ signal }) => getRoomsFree(hotelId!, checkIn!, checkOut!, signal),
        enabled: hasDates,
        staleTime: 0,
    });

    const errorMessage = error instanceof Error ? error.message : null;

    // Занятость по id номера, чтобы карточка номера находила свои данные сразу
    const freeByRoom = useMemo(
        () => new Map<string, RoomFree>((data ?? []).map((item) => [String(item.id), item])),
        [data]
    );

    return { freeByRoom, hasDates, isLoading: hasDates && isFetching, error: errorMessage };
};
