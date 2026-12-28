import type { BaseEntity, DraftEntity, Page } from "../types";

// Фронтенд работает со Spring Boot (бэкенд, порт 8080).
// Постраничная выборка: GET /<ресурс>?page=1&size=10 -> { data, pages, items }
// Выборка без пагинации: GET /<ресурс>/all -> массив
const URL = import.meta.env.VITE_API_URL ?? "http://localhost:8080/api/1.0";

// Адрес, с которого отдаются загруженные картинки номеров (/uploads/...)
export const FILES_URL: string = import.meta.env.VITE_FILES_URL ?? "http://localhost:8080";

const DEF_DELAY = 0;
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const PAGE_SIZE = 10;

// Если сервер вернул ошибку, показываем его сообщение (Spring отдаёт JSON с полем message)
const checkResponse = async (result: Response) => {
    if (result.ok) return;
    let message = `Response status: ${result.status}`;
    try {
        const body = await result.json();
        if (typeof body?.message === "string" && body.message) message = body.message;
    } catch {
        // тело ответа не JSON — оставляем сообщение со статусом
    }
    throw new Error(message);
};

export class BaseReadApi<R extends BaseEntity> {
    protected pageSize: number;
    protected baseUrl: string;

    constructor(resourcePath: string) {
        this.baseUrl = `${URL}/${resourcePath}`;
        this.pageSize = PAGE_SIZE;
    }

    protected async getAllWithParams<T = R[] | Page<R>>(
        params: string = "",
        signal?: AbortSignal,
        path: string = ""
    ): Promise<T> {
        await delay(DEF_DELAY);
        const result = await fetch(`${this.baseUrl}${path}?${params}`, { signal });
        await checkResponse(result);
        return await result.json();
    }

    // Все записи без пагинации
    async getAll(signal?: AbortSignal, params: string = ""): Promise<R[]> {
        return this.getAllWithParams(params, signal, "/all");
    }

    // Одна страница записей (страницы нумеруются с 1)
    async getPage(page: number, size?: number, signal?: AbortSignal): Promise<Page<R>> {
        const params = new URLSearchParams({ page: String(page), size: String(size || this.pageSize) });
        return this.getAllWithParams(params.toString(), signal);
    }

    protected async getWithParams(id: string | number, params: string = "", signal?: AbortSignal): Promise<R> {
        await delay(DEF_DELAY);
        const result = await fetch(`${this.baseUrl}/${id}?${params}`, { signal });
        await checkResponse(result);
        return await result.json();
    }

    async get(id: string | number, signal?: AbortSignal): Promise<R> {
        return this.getWithParams(id, "", signal);
    }
}

export class BaseApi<R extends BaseEntity, W extends DraftEntity> extends BaseReadApi<R> {
    async delete(id: string | number): Promise<void> {
        await delay(DEF_DELAY);
        const result = await fetch(`${this.baseUrl}/${id}`, { method: "DELETE" });
        await checkResponse(result);
    }

    async save(item: W): Promise<R> {
        await delay(DEF_DELAY);
        const isEdit = !!item.id;
        const method = isEdit ? "PUT" : "POST";
        const url = isEdit ? `${this.baseUrl}/${item.id}` : this.baseUrl;

        const result = await fetch(url, {
            method,
            body: JSON.stringify(item),
            headers: { "Content-type": "application/json" },
        });
        await checkResponse(result);
        return await result.json();
    }
}
