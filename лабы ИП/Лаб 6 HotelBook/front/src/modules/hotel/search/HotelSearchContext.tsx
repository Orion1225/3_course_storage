import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";

import type { HotelFilters } from "../types";

// Значения полей формы поиска на главной странице (строки, как в полях ввода)
export interface SearchForm {
    city: string;
    minRating: string;
    checkIn: string;
    checkOut: string;
    guests: string;
}

interface SearchState {
    form: SearchForm;
    // Условия, по которым выполнен поиск (после нажатия «Найти отели»)
    applied: HotelFilters;
    // Страница результатов на главной
    page: number;
}

const EMPTY_STATE: SearchState = {
    form: { city: "", minRating: "", checkIn: "", checkOut: "", guests: "" },
    applied: {},
    page: 1,
};

// Условия поиска хранятся и в sessionStorage: они переживают переходы между страницами
// и перезагрузку вкладки, но не переносятся в другие вкладки
const STORAGE_KEY = "hotelbook.search";

const loadState = (): SearchState => {
    try {
        const raw = sessionStorage.getItem(STORAGE_KEY);
        if (!raw) return EMPTY_STATE;
        const parsed = JSON.parse(raw) as Partial<SearchState>;
        return {
            form: { ...EMPTY_STATE.form, ...parsed.form },
            applied: { ...parsed.applied },
            page: typeof parsed.page === "number" && parsed.page > 0 ? parsed.page : 1,
        };
    } catch {
        return EMPTY_STATE;
    }
};

interface HotelSearchContextValue extends SearchState {
    setField: (name: keyof SearchForm, value: string) => void;
    setApplied: (filters: HotelFilters) => void;
    setPage: (page: number) => void;
}

const HotelSearchContext = createContext<HotelSearchContextValue | null>(null);

export const HotelSearchProvider = ({ children }: { children: ReactNode }) => {
    const [state, setState] = useState<SearchState>(loadState);

    useEffect(() => {
        try {
            sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        } catch {
            // хранилище недоступно (например, приватный режим) - условия живут только в памяти
        }
    }, [state]);

    const setField = useCallback((name: keyof SearchForm, value: string) => {
        setState((current) => ({ ...current, form: { ...current.form, [name]: value } }));
    }, []);

    const setApplied = useCallback((filters: HotelFilters) => {
        setState((current) => ({ ...current, applied: filters }));
    }, []);

    const setPage = useCallback((page: number) => {
        setState((current) => ({ ...current, page }));
    }, []);

    const value = useMemo(
        () => ({ ...state, setField, setApplied, setPage }),
        [state, setField, setApplied, setPage]
    );

    return <HotelSearchContext.Provider value={value}>{children}</HotelSearchContext.Provider>;
};

// Условия поиска отелей: общие для главной страницы, страницы номеров и формы бронирования
export const useHotelSearch = () => {
    const context = useContext(HotelSearchContext);
    if (!context) {
        throw new Error("useHotelSearch должен использоваться внутри HotelSearchProvider");
    }
    return context;
};
