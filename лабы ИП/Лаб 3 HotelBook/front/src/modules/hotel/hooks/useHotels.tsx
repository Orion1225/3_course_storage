import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useMemo } from "react";

import { useToast } from "@/shared/lib";

import { getHotels, removeHotel } from "../api/hotelApi";
import type { Hotel } from "../types";

const QUERY_KEY = "hotels";
const EMPTY_ARRAY: Hotel[] = [];

export const useHotels = () => {
    const queryClient = useQueryClient();
    const { showToast } = useToast();

    const {
        data: pageData,
        isFetching,
        error,
    } = useQuery({
        queryKey: [QUERY_KEY],
        queryFn: async ({ signal }) => getHotels(signal),
    });

    const deleteMutation = useMutation({
        mutationFn: removeHotel,
        onSuccess: async (deletedHotel) => {
            showToast(`Отель ${deletedHotel.name} успешно удален!`);

            await queryClient.invalidateQueries({
                queryKey: [QUERY_KEY],
            });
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
            isLoading,
            error: errorMessage,
            removeHotel: handleRemove,
        };
    }, [hotels, isLoading, errorMessage, handleRemove]);
};