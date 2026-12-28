import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useMemo } from "react";

import { useToast } from "@/shared/lib";

import { getUser, saveUser } from "../api/userApi";
import type { User, UserEntry } from "../types";

const DEFAULT_USER: User = {
    id: 0,
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
};

const QUERY_KEY = "user";
const LIST_QUERY_KEY = "users";

export const useUser = (id?: string | number) => {
    const queryClient = useQueryClient();
    const { showToast } = useToast();

    const {
        data: user,
        isFetching,
        error,
    } = useQuery({
        queryKey: [QUERY_KEY, String(id)],
        queryFn: async ({ signal }) => getUser(id!, signal),
        placeholderData: DEFAULT_USER,
        enabled: !!id,
        staleTime: 5000,
    });

    const saveMutation = useMutation({
        mutationFn: saveUser,
        onSuccess: async (savedUser) => {
            showToast(`Пользователь ${savedUser.lastName} ${savedUser.firstName} успешно сохранен!`);
            await Promise.all([
                queryClient.invalidateQueries({ queryKey: [LIST_QUERY_KEY] }),
                queryClient.invalidateQueries({ queryKey: [QUERY_KEY, String(savedUser.id)] }),
            ]);
        },
        onError: (error) => {
            showToast(`Ошибка сохранения: ${error.message}`, { type: "error" });
        },
    });

    const errorMessage = error instanceof Error ? error.message : null;

    const mutateAsync = saveMutation.mutateAsync;
    const handleSave = useCallback(async (data: UserEntry) => mutateAsync(data), [mutateAsync]);

    const isLoading = isFetching || saveMutation.isPending;

    return useMemo(() => {
        return {
            user: user || DEFAULT_USER,
            isLoading,
            error: errorMessage,
            saveUser: handleSave,
        };
    }, [user, isLoading, handleSave, errorMessage]);
};
