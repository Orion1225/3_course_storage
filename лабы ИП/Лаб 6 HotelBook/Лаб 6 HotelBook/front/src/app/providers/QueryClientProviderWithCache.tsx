/* eslint-disable unicorn/prefer-global-this */
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useEffect } from "react";

import { useToast } from "@/shared/lib";

const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            refetchOnWindowFocus: false,
            retry: 2,
            staleTime: 5 * 60 * 1000,
        },
    },
});

interface QueryClientProviderWithCacheProps {
    children?: React.ReactNode;
}

declare global {
    interface Window {
        __TANSTACK_QUERY_CLIENT__: import("@tanstack/query-core").QueryClient;
    }
}

if (import.meta.env.DEV && typeof window !== "undefined") {
    window.__TANSTACK_QUERY_CLIENT__ = queryClient;
}

export const QueryClientProviderWithCache = ({ children }: QueryClientProviderWithCacheProps) => {
    const { showToast } = useToast();

    useEffect(() => {
        const unsubscribe = queryClient.getQueryCache().subscribe((event) => {
            if (event.type === "updated" && event.action.type === "error") {
                const error = event.action.error;
                showToast(`Ошибка загрузки: ${error.message}`, { type: "error" });
            }
        });

        return () => unsubscribe();
    }, [showToast]);

    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
};
