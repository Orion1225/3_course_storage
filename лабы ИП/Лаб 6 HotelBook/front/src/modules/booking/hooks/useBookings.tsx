import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useMemo } from "react";

import { useToast } from "@/shared/lib";

import { getBookings, removeBooking } from "../api/bookingApi";
import type { Booking, BookingFilters } from "../types";

const QUERY_KEY = "bookings";
const EMPTY_ARRAY: Booking[] = [];

// page не передан - все бронирования, передан - одна страница
export const useBookings = (page?: number, filters: BookingFilters = {}) => {
    const queryClient = useQueryClient();
    const { showToast } = useToast();

    const {
        data: pageData,
        isFetching,
        error,
    } = useQuery({
        queryKey: page === undefined ? [QUERY_KEY, "all"] : [QUERY_KEY, "page", page, filters],
        queryFn: async ({ signal }) => getBookings(page, signal, filters),
        placeholderData: keepPreviousData,
    });

    const deleteMutation = useMutation({
        mutationFn: removeBooking,
        onSuccess: async (deletedBooking) => {
            showToast(`Бронирование №${deletedBooking.id} успешно удалено!`);
            await Promise.all([
                queryClient.invalidateQueries({ queryKey: [QUERY_KEY] }),
                queryClient.invalidateQueries({ queryKey: ["rooms", "free"] }),
            ]);
        },
        onError: (error) => {
            showToast(`Ошибка удаления: ${error.message}`, { type: "error" });
        },
    });

    const errorMessage = error instanceof Error ? error.message : null;

    const mutateAsync = deleteMutation.mutateAsync;
    const handleRemove = useCallback(async (data: Booking) => mutateAsync(data), [mutateAsync]);

    const isLoading = isFetching || deleteMutation.isPending;
    const bookings = pageData?.data || EMPTY_ARRAY;

    return useMemo(() => {
        return {
            bookings,
            pages: pageData?.pages ?? 1,
            items: pageData?.items ?? bookings.length,
            isLoading,
            error: errorMessage,
            removeBooking: handleRemove,
        };
    }, [bookings, pageData?.pages, pageData?.items, isLoading, errorMessage, handleRemove]);
};
