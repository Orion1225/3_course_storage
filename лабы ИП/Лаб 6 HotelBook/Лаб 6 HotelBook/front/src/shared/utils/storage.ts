export const lsSave = <T>(key: string, value: T): void => {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
        console.error("Ошибка при сохранении в LocalStorage:", error);
    }
};

export const lsReadArray = <T>(key: string): T[] => {
    try {
        const item = localStorage.getItem(key);
        if (!item) return [];

        const parsed = JSON.parse(item);
        return Array.isArray(parsed) ? (parsed as T[]) : [];
    } catch (error) {
        console.error(`Ошибка чтения ключа "${key}" из LocalStorage:`, error);
        return [];
    }
};
