import { lazy } from "react";
import { Outlet } from "react-router-dom";

import { useAuth } from "@/modules/session";

const ForbiddenPage = lazy(() => import("@/pages/auth").then((m) => ({ default: m.ForbiddenPage })));

interface RoleBasedLayoutProps {
    requiredRoles: string[];
}

export const RoleBasedLayout = ({ requiredRoles = [] }: RoleBasedLayoutProps) => {
    const { user } = useAuth();

    if (requiredRoles.length > 0) {
        const userRoles = new Set((user?.roles || []).map((role) => role.toLowerCase()));

        const hasRequiredRole = requiredRoles.some((role) => userRoles.has(role.toLowerCase()));

        if (!hasRequiredRole) {
            return <ForbiddenPage />;
        }
    }

    return <Outlet />;
};
