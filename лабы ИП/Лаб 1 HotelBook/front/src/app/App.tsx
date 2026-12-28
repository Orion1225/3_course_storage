import "bootstrap/dist/css/bootstrap.min.css";

import "@/app/styles/global.css";
import { ToastProvider } from "@/shared/lib";
import { Toasts } from "@/widgets/toast";

import { AppRouter } from "./providers/AppRouter";
import { QueryClientProviderWithCache } from "./providers/QueryClientProviderWithCache";

export const App = () => {
    return (
        <ToastProvider>
            <QueryClientProviderWithCache>
                <AppRouter />
                <Toasts />
            </QueryClientProviderWithCache>
        </ToastProvider>
    );
};
