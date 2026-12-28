import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useMemo } from "react";

import { useToast } from "@/shared/lib";

import { getMyGuest, saveMyGuest } from "../api/userApi";
import type { UserEntry } from "../types";

const QUERY_KEY = "my-guest";

// Профиль гостя текущего пользователя: на него оформляются бронирования.
// enabled = false отключает запрос (например, для администратора, у которого профиля нет)
export const useMyGuest = (enabled = true) => {
    const queryClient = useQueryClient();
    const { showToast } = useToast();

    const {
        data: guest,
        isFetching,
        error,
    } = useQuery({
        queryKey: [QUERY_KEY],
        queryFn: async ({ signal }) => getMyGuest(signal),
        enabled,
    });

    const saveMutation = useMutation({
        mutationFn: saveMyGuest,
        onSuccess: async () => {
            showToast("Профиль успешно сохранён!");
            await queryClient.invalidateQueries({ queryKey: [QUERY_KEY] });
        },
        onError: (error) => {
            showToast(`Ошибка сохранения: ${error.message}`, { type: "error" });
        },
    });

    const errorMessage = error instanceof Error ? error.message : null;

    const mutateAsync = saveMutation.mutateAsync;
    const handleSave = useCallback(async (data: UserEntry) => mutateAsync(data), [mutateAsync]);

    const isLoading = isFetching || saveMutation.isPending;

    return useMemo(
        () => ({
            // undefined - ещё не загружен, null - профиль не заполнен
            guest,
            isLoading,
            error: errorMessage,
            saveGuest: handleSave,
        }),
        [guest, isLoading, errorMessage, handleSave]
    );
};
