import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useMemo } from "react";

import { useToast } from "@/shared/lib";

import { getHotel, saveHotel } from "../api/hotelApi";
import type { Hotel, HotelEntry } from "../types";

const DEFAULT_HOTEL: Hotel = {
    id: 0,
    name: "",
    address: "",
    city: "",
    rating: 0,
    description: "",
    image: "",
    imageId: null,
};

const QUERY_KEY = "hotel";
const LIST_QUERY_KEY = "hotels";

export const useHotel = (id?: string | number) => {
    const queryClient = useQueryClient();
    const { showToast } = useToast();

    const {
        data: hotel,
        isFetching,
        error,
    } = useQuery({
        queryKey: [QUERY_KEY, String(id)],
        queryFn: async ({ signal }) => getHotel(id!, signal),
        placeholderData: DEFAULT_HOTEL,
        enabled: !!id,
        staleTime: 5000,
    });

    const saveMutation = useMutation({
        mutationFn: saveHotel,
        onSuccess: async (savedHotel) => {
            showToast(`Отель ${savedHotel.name} успешно сохранен!`);

            await Promise.all([
                queryClient.invalidateQueries({
                    queryKey: [LIST_QUERY_KEY],
                }),
                queryClient.invalidateQueries({
                    queryKey: [QUERY_KEY, String(savedHotel.id)],
                }),
            ]);
        },
        onError: (error) => {
            showToast(`Ошибка сохранения: ${error.message}`, {
                type: "error",
            });
        },
    });

    const errorMessage = error instanceof Error ? error.message : null;

    const mutateAsync = saveMutation.mutateAsync;

    const handleSave = useCallback(
        async (data: HotelEntry) => {
            return mutateAsync(data);
        },
        [mutateAsync]
    );

    const isLoading = isFetching || saveMutation.isPending;

    return useMemo(() => {
        return {
            hotel: hotel || DEFAULT_HOTEL,
            isLoading,
            error: errorMessage,
            saveHotel: handleSave,
        };
    }, [hotel, isLoading, handleSave, errorMessage]);
};
