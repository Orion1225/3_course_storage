import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useMemo } from "react";

import { useToast } from "@/shared/lib";

import { getHotels, removeHotel } from "../api/hotelApi";
import type { Hotel, HotelFilters } from "../types";

const QUERY_KEY = "hotels";
const EMPTY_ARRAY: Hotel[] = [];

interface UseHotelsOptions extends HotelFilters {
    // условия отбора выполняет сервер; size - размер страницы
    size?: number;
}

// page не передан - все отели (для списков выбора), передан - одна страница
export const useHotels = (page?: number, options: UseHotelsOptions = {}) => {
    const { size, ...filters } = options;
    const queryClient = useQueryClient();
    const { showToast } = useToast();

    const {
        data: pageData,
        isFetching,
        error,
    } = useQuery({
        queryKey: page === undefined ? [QUERY_KEY, "all"] : [QUERY_KEY, "page", page, filters, size ?? 0],
        queryFn: async ({ signal }) => getHotels(page, signal, filters, size),
        placeholderData: keepPreviousData,
    });

    const deleteMutation = useMutation({
        mutationFn: removeHotel,
        onSuccess: async (deletedHotel) => {
            showToast(`Отель ${deletedHotel.name} успешно удален!`);

            await Promise.all([
                queryClient.invalidateQueries({ queryKey: [QUERY_KEY] }),
                queryClient.invalidateQueries({ queryKey: ["rooms"] }),
                queryClient.invalidateQueries({ queryKey: ["bookings"] }),
            ]);
        },
        onError: (error) => {
            showToast(`Ошибка удаления: ${error.message}`, {
                type: "error",
            });
        },
    });

    const errorMessage = error instanceof Error ? error.message : null;

    const mutateAsync = deleteMutation.mutateAsync;

    const handleRemove = useCallback(
        async (data: Hotel) => {
            return mutateAsync(data);
        },
        [mutateAsync]
    );

    const isLoading = isFetching || deleteMutation.isPending;
    const hotels = pageData?.data || EMPTY_ARRAY;

    return useMemo(() => {
        return {
            hotels,
            pages: pageData?.pages ?? 1,
            items: pageData?.items ?? hotels.length,
            isLoading,
            error: errorMessage,
            removeHotel: handleRemove,
        };
    }, [hotels, pageData?.pages, pageData?.items, isLoading, errorMessage, handleRemove]);
};