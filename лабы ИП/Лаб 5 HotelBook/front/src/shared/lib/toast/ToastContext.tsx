import { createContext, useCallback, useContext, useEffect, useMemo, useReducer } from "react";

import { lsReadArray, lsSave } from "@/shared/utils/storage";

export interface ToastItem {
    id: string;
    title?: string;
    text: string;
    date: string;
    show: boolean;
    type: "success" | "error" | "info";
}

type ToastAction =
    | { type: "add"; text: string; title?: string; toastType?: ToastItem["type"] }
    | { type: "hide"; id: string }
    | { type: "delete"; id: string }
    | { type: "delete-all" };

const ToastContext = createContext<ToastItem[] | undefined>(undefined);
const ToastDispatcherContext = createContext<React.Dispatch<ToastAction> | undefined>(undefined);

const getDate = () => {
    const zeroPad = (num: number) => String(num).padStart(2, "0");
    const date = new Date();
    return `${zeroPad(date.getDate())}.${zeroPad(date.getMonth() + 1)} ${zeroPad(date.getHours())}:${zeroPad(date.getMinutes())}`;
};

const toastsReducer = (state: ToastItem[], action: ToastAction): ToastItem[] => {
    switch (action.type) {
        case "add": {
            return [
                ...state,
                {
                    id: crypto.randomUUID(),
                    title: action.title,
                    text: action.text,
                    date: getDate(),
                    show: true,
                    type: action.toastType || "info",
                },
            ];
        }
        case "hide": {
            return state.map((t) => (t.id === action.id ? { ...t, show: false } : t));
        }
        case "delete": {
            return state.filter((t) => t.id !== action.id);
        }
        case "delete-all": {
            return [];
        }
        default: {
            return state;
        }
    }
};

interface ToastProviderProps {
    children: React.ReactNode;
}

const USER = "anonymous";
const KEY = `${USER}_TOASTS`;

export const ToastProvider = ({ children }: ToastProviderProps) => {
    const [toasts, dispatch] = useReducer(toastsReducer, [], () => lsReadArray<ToastItem>(KEY));

    useEffect(() => {
        lsSave(KEY, toasts);
    }, [toasts]);

    return (
        <ToastContext.Provider value={toasts}>
            <ToastDispatcherContext.Provider value={dispatch}>{children}</ToastDispatcherContext.Provider>
        </ToastContext.Provider>
    );
};

export const useToasts = () => {
    const context = useContext(ToastContext);
    if (context === undefined) throw new Error("useToasts must be used within a ToastProvider");
    return context;
};

const useToastsDispatch = () => {
    const context = useContext(ToastDispatcherContext);
    if (context === undefined) throw new Error("useToastsDispatch must be used within a ToastProvider");
    return context;
};

export const useToast = () => {
    const dispatch = useToastsDispatch();

    const showToast = useCallback(
        (text: string, options?: { title?: string; type?: ToastItem["type"] }) => {
            dispatch({
                type: "add",
                text,
                title: options?.title,
                toastType: options?.type || "info",
            });
        },
        [dispatch]
    );

    const hideToast = useCallback(
        (id: string) => {
            dispatch({ type: "hide", id });
        },
        [dispatch]
    );

    const deleteToast = useCallback(
        (id: string) => {
            dispatch({ type: "delete", id });
        },
        [dispatch]
    );

    const deleteAllToasts = useCallback(() => {
        dispatch({ type: "delete-all" });
    }, [dispatch]);

    return useMemo(
        () => ({
            showToast,
            hideToast,
            deleteToast,
            deleteAllToasts,
        }),
        [showToast, hideToast, deleteToast, deleteAllToasts]
    );
};
