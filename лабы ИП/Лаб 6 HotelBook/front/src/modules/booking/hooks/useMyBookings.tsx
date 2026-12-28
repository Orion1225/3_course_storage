import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useMemo } from "react";

import { useToast } from "@/shared/lib";

import { getMyBookings, removeMyBooking } from "../api/bookingApi";
import type { Booking } from "../types";

const EMPTY_ARRAY: Booking[] = [];

// Страница бронирований текущего пользователя. Ключ начинается с "bookings",
// поэтому после создания, изменения или удаления брони список обновляется сам
export const useMyBookings = (page: number) => {
    const queryClient = useQueryClient();
    const { showToast } = useToast();

    const {
        data: pageData,
        isFetching,
        error,
    } = useQuery({
        queryKey: ["bookings", "my", page],
        queryFn: async ({ signal }) => getMyBookings(page, signal),
        placeholderData: keepPreviousData,
    });

    const deleteMutation = useMutation({
        mutationFn: removeMyBooking,
        onSuccess: async (deletedBooking) => {
            showToast(`Бронирование №${deletedBooking.id} успешно удалено!`);
            await Promise.all([
                queryClient.invalidateQueries({ queryKey: ["bookings"] }),
                queryClient.invalidateQueries({ queryKey: ["rooms", "free"] }),
            ]);
        },
        onError: (error) => {
            showToast(`Ошибка удаления: ${error.message}`, { type: "error" });
        },
    });

    const errorMessage = error instanceof Error ? error.message : null;
    const bookings = pageData?.data || EMPTY_ARRAY;

    const mutateAsync = deleteMutation.mutateAsync;
    const handleRemove = useCallback(async (data: Booking) => mutateAsync(data), [mutateAsync]);
    const isLoading = isFetching || deleteMutation.isPending;

    return useMemo(
        () => ({
            bookings,
            pages: pageData?.pages ?? 1,
            items: pageData?.items ?? bookings.length,
            isLoading,
            error: errorMessage,
            removeBooking: handleRemove,
        }),
        [bookings, pageData?.pages, pageData?.items, isLoading, errorMessage, handleRemove]
    );
};
