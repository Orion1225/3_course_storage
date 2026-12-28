import "bootstrap/dist/css/bootstrap.min.css";

import "@/app/styles/global.css";
import { HotelSearchProvider } from "@/modules/hotel";
import { AuthProvider } from "@/modules/session/AuthContext";
import { ToastProvider } from "@/shared/lib";
import { Toasts } from "@/widgets/toast";

import { AppRouter } from "./providers/AppRouter";
import { QueryClientProviderWithCache } from "./providers/QueryClientProviderWithCache";

export const App = () => {
    return (
        <AuthProvider>
            <ToastProvider>
                <QueryClientProviderWithCache>
                    <HotelSearchProvider>
                        <AppRouter />
                    </HotelSearchProvider>
                    <Toasts />
                </QueryClientProviderWithCache>
            </ToastProvider>
        </AuthProvider>
    );
};
