import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useMemo } from "react";

import { useToast } from "@/shared/lib";

import { getUsers, removeUser } from "../api/userApi";
import type { User } from "../types";

const QUERY_KEY = "users";
const EMPTY_ARRAY: User[] = [];

// page не передан - все пользователи (для списков выбора), передан - одна страница
// enabled = false отключает запрос: список гостей доступен только администратору
export const useUsers = (page?: number, enabled = true) => {
    const queryClient = useQueryClient();
    const { showToast } = useToast();

    const {
        data: pageData,
        isFetching,
        error,
    } = useQuery({
        queryKey: page === undefined ? [QUERY_KEY, "all"] : [QUERY_KEY, "page", page],
        queryFn: async ({ signal }) => getUsers(page, signal),
        placeholderData: keepPreviousData,
        enabled,
    });

    const deleteMutation = useMutation({
        mutationFn: removeUser,
        onSuccess: async (deletedUser) => {
            showToast(`Пользователь ${deletedUser.lastName} ${deletedUser.firstName} успешно удален!`);
            await Promise.all([
                queryClient.invalidateQueries({ queryKey: [QUERY_KEY] }),
                queryClient.invalidateQueries({ queryKey: ["bookings"] }),
            ]);
        },
        onError: (error) => {
            showToast(`Ошибка удаления: ${error.message}`, { type: "error" });
        },
    });

    const errorMessage = error instanceof Error ? error.message : null;

    const mutateAsync = deleteMutation.mutateAsync;
    const handleRemove = useCallback(async (data: User) => mutateAsync(data), [mutateAsync]);

    const isLoading = isFetching || deleteMutation.isPending;
    const users = pageData?.data || EMPTY_ARRAY;

    return useMemo(() => {
        return {
            users,
            pages: pageData?.pages ?? 1,
            items: pageData?.items ?? users.length,
            isLoading,
            error: errorMessage,
            removeUser: handleRemove,
        };
    }, [users, pageData?.pages, pageData?.items, isLoading, errorMessage, handleRemove]);
};
