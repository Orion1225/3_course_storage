import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import { authLogin, authLogout, authRefresh, authWhoami } from "./api/authApi";
import { authObserver } from "./observer";
import { setAccessToken } from "./token";
import type { User } from "./types";

interface AuthProps {
    children: ReactNode;
}

interface AuthContextType {
    user?: User;
    isAuthenticated: boolean;
    isLoading: boolean;
    login: (username: string, password: string) => Promise<void>;
    logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: AuthProps) => {
    const [user, setUser] = useState<User | undefined>();
    const [isLoading, setLoading] = useState(true);
    const isRefreshingRef = useRef(false);

    const isAuthenticated = !!user;

    const clearAuth = useCallback(() => {
        setAccessToken(undefined);
        setUser(undefined);
    }, []);

    const handleAuthSuccess = useCallback(
        async (tokenString: string) => {
            setAccessToken(tokenString);
            try {
                const userInfo = await authWhoami();
                setUser(userInfo);
            } catch (error) {
                clearAuth();
                throw error;
            }
        },
        [clearAuth]
    );

    const silentRefresh = useCallback(async () => {
        if (isRefreshingRef.current) return;
        isRefreshingRef.current = true;

        try {
            const token = await authRefresh();
            await handleAuthSuccess(token.accessToken);
        } catch {
            clearAuth();
        } finally {
            setLoading(false);
            isRefreshingRef.current = false;
        }
    }, [handleAuthSuccess, clearAuth]);

    useEffect(() => {
        const unsubscribe = authObserver.subscribe(() => {
            silentRefresh();
        });

        silentRefresh();
        return unsubscribe;
    }, [silentRefresh]);

    const login = useCallback(
        async (username: string, password: string) => {
            if (isRefreshingRef.current) return;
            isRefreshingRef.current = true;

            try {
                const token = await authLogin(username, password);
                await handleAuthSuccess(token.accessToken);
            } catch (error) {
                clearAuth();
                throw error;
            } finally {
                isRefreshingRef.current = false;
            }
        },
        [handleAuthSuccess, clearAuth]
    );

    const logout = useCallback(async () => {
        try {
            await authLogout();
        } catch (error) {
            console.error("Logout error", error);
        } finally {
            clearAuth();
        }
    }, [clearAuth]);

    const contextValue = useMemo(
        () => ({
            user,
            isAuthenticated,
            isLoading,
            login,
            logout,
        }),
        [user, isAuthenticated, isLoading, login, logout]
    );

    return <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error("useAuth is not inside AuthProvider");
    }
    return context;
};
