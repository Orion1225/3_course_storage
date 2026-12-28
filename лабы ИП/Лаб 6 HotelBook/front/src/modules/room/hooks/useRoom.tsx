import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useMemo } from "react";

import { useToast } from "@/shared/lib";

import { getRoom, saveRoom } from "../api/roomApi";
import type { Room, RoomEntry } from "../types";

const DEFAULT_ROOM: Room = {
    id: 0,
    hotelId: "",
    type: "",
    capacity: 1,
    price: 0,
    available: true,
    availableCount: 1,
    image: "",
    imageId: null,
};

const QUERY_KEY = "room";

export const useRoom = (id?: string | number) => {
    const queryClient = useQueryClient();
    const { showToast } = useToast();

    const {
        data: room,
        isFetching,
        error,
    } = useQuery({
        queryKey: [QUERY_KEY, String(id)],
        queryFn: async ({ signal }) => getRoom(id!, signal),
        placeholderData: DEFAULT_ROOM,
        enabled: !!id,
        staleTime: 5000,
    });

    const saveMutation = useMutation({
        mutationFn: saveRoom,
        onSuccess: async (savedRoom) => {
            showToast(`Номер «${savedRoom.type}» успешно сохранен!`);
            await Promise.all([
                queryClient.invalidateQueries({ queryKey: ["rooms"] }),
                queryClient.invalidateQueries({ queryKey: [QUERY_KEY, String(savedRoom.id)] }),
            ]);
        },
        onError: (error) => {
            showToast(`Ошибка сохранения: ${error.message}`, { type: "error" });
        },
    });

    const errorMessage = error instanceof Error ? error.message : null;

    const mutateAsync = saveMutation.mutateAsync;
    const handleSave = useCallback(async (data: RoomEntry) => mutateAsync(data), [mutateAsync]);

    const isLoading = isFetching || saveMutation.isPending;

    return useMemo(() => {
        return {
            room: room || DEFAULT_ROOM,
            isLoading,
            error: errorMessage,
            saveRoom: handleSave,
        };
    }, [room, isLoading, handleSave, errorMessage]);
};
