import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useMemo } from "react";

import { useToast } from "@/shared/lib";

import { getRoomsPage, removeRoom } from "../api/roomApi";
import type { Room } from "../types";

const EMPTY_ARRAY: Room[] = [];

// Страница номеров + удаление (для страницы управления номерами)
export const useRoomsManage = (page: number) => {
    const queryClient = useQueryClient();
    const { showToast } = useToast();

    const {
        data: pageData,
        isFetching,
        error,
    } = useQuery({
        queryKey: ["rooms", "page", page],
        queryFn: async ({ signal }) => getRoomsPage(page, signal),
        placeholderData: keepPreviousData,
    });

    const deleteMutation = useMutation({
        mutationFn: removeRoom,
        onSuccess: async (deletedRoom) => {
            showToast(`Номер «${deletedRoom.type}» успешно удален!`);
            await Promise.all([
                queryClient.invalidateQueries({ queryKey: ["rooms"] }),
                queryClient.invalidateQueries({ queryKey: ["bookings"] }),
            ]);
        },
        onError: (error) => {
            showToast(`Ошибка удаления: ${error.message}`, { type: "error" });
        },
    });

    const mutateAsync = deleteMutation.mutateAsync;
    const handleRemove = useCallback(async (data: Room) => mutateAsync(data), [mutateAsync]);

    const isLoading = isFetching || deleteMutation.isPending;
    const rooms = pageData?.data || EMPTY_ARRAY;
    const errorMessage = error instanceof Error ? error.message : null;

    return useMemo(() => {
        return {
            rooms,
            pages: pageData?.pages ?? 1,
            items: pageData?.items ?? rooms.length,
            isLoading,
            error: errorMessage,
            removeRoom: handleRemove,
        };
    }, [rooms, pageData?.pages, pageData?.items, isLoading, errorMessage, handleRemove]);
};
