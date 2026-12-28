import { Navigate, Outlet, useLocation } from "react-router-dom";

import { useAuth } from "@/modules/session";

import { PageLoader } from "../providers/AppRouter";

export const AuthLayout = () => {
    const { isAuthenticated, isLoading } = useAuth();
    const location = useLocation();

    if (isLoading) {
        return PageLoader;
    }

    if (isAuthenticated) {
        return <Outlet />;
    }

    return <Navigate to="/login" state={{ from: location }} replace />;
};
