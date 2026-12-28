import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useMemo } from "react";

import { useToast } from "@/shared/lib";

import { getBooking, saveBooking } from "../api/bookingApi";
import { STATUS_CONFIRMED } from "../types";
import type { BookingEntry } from "../types";

export const DEFAULT_BOOKING: BookingEntry = {
    userId: "",
    hotelId: "",
    roomId: "",
    checkIn: "",
    checkOut: "",
    guests: 1,
    totalPrice: 0,
    status: STATUS_CONFIRMED,
};

const QUERY_KEY = "booking";
const LIST_QUERY_KEY = "bookings";

// mine = true - обычный пользователь: чтение и изменение идут по адресам «своих» бронирований
export const useBooking = (id?: string | number, mine = false) => {
    const queryClient = useQueryClient();
    const { showToast } = useToast();

    const {
        data: booking,
        isFetching,
        error,
    } = useQuery({
        queryKey: [QUERY_KEY, String(id), mine],
        queryFn: async ({ signal }) => getBooking(id!, signal, mine),
        placeholderData: DEFAULT_BOOKING,
        enabled: !!id,
        staleTime: 5000,
    });

    const saveMutation = useMutation({
        mutationFn: async (data: BookingEntry) => saveBooking(data, mine),
        onSuccess: async (savedBooking) => {
            showToast(`Бронирование №${savedBooking.id} успешно сохранено!`);
            await Promise.all([
                queryClient.invalidateQueries({ queryKey: [LIST_QUERY_KEY] }),
                queryClient.invalidateQueries({ queryKey: [QUERY_KEY, String(savedBooking.id)] }),
                // счётчик свободных номеров на странице отеля зависит от бронирований
                queryClient.invalidateQueries({ queryKey: ["rooms", "free"] }),
            ]);
        },
        onError: (error) => {
            showToast(`Ошибка сохранения: ${error.message}`, { type: "error" });
        },
    });

    const errorMessage = error instanceof Error ? error.message : null;

    const mutateAsync = saveMutation.mutateAsync;
    const handleSave = useCallback(async (data: BookingEntry) => mutateAsync(data), [mutateAsync]);

    const isLoading = isFetching || saveMutation.isPending;

    return useMemo(() => {
        return {
            booking: booking || DEFAULT_BOOKING,
            isLoading,
            error: errorMessage,
            saveBooking: handleSave,
        };
    }, [booking, isLoading, handleSave, errorMessage]);
};
