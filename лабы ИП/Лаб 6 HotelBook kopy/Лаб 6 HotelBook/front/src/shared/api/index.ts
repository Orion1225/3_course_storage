import { authObserver } from "@/modules/session/observer";
import { getAccessToken } from "@/modules/session/token";

import type { BaseEntity, DraftEntity, Page } from "../types";

// Фронтенд работает со Spring Boot (бэкенд, порт 8080).
// Постраничная выборка: GET /<ресурс>?page=1&size=10 -> { data, pages, items }
// Выборка без пагинации: GET /<ресурс>/all -> массив
const URL = import.meta.env.VITE_API_URL ?? "http://localhost:8080/api/1.0";

// Адрес, с которого отдаются загруженные картинки номеров (/uploads/...)
export const FILES_URL: string = import.meta.env.VITE_FILES_URL ?? "http://localhost:8080";

// Адрес загруженного файла (картинки отелей и номеров): GET /file/<id>/download.
// Браузер запрашивает его через <img> без заголовка Authorization, поэтому сервер отдаёт файлы без токена.
export const fileUrl = (id: string | number): string => `${URL}/file/${id}/download`;

// Корень сервера (для адресов /auth/...)
const ROOT_URL: string = FILES_URL || "http://localhost:8080";

const DEF_DELAY = 0;
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const PAGE_SIZE = 10;

export class BaseFetch {
    protected rootUrl: string;
    protected baseUrl: string;

    constructor() {
        this.rootUrl = ROOT_URL;
        this.baseUrl = URL;
    }

    // Запрос без токена (вход, регистрация, обновление токена)
    async simpleFetch(url: string, options: RequestInit = {}): Promise<Response> {
        return await fetch(url, {
            ...options,
            // нужно, чтобы браузер отправлял и принимал HttpOnly-cookie с refresh-токеном
            credentials: "include",
        });
    }

    // Запрос с заголовком Authorization: Bearer <access-токен>
    async authenticatedFetch(url: string, options: RequestInit = {}): Promise<Response> {
        const token = getAccessToken();

        const headers = new Headers(options.headers);
        if (token) {
            headers.set("Authorization", `Bearer ${token}`);
        }

        const result = await fetch(url, { ...options, headers, credentials: "include" });

        // 401: access-токен просрочен или недействителен - пробуем получить новый по refresh-токену
        if (result.status === 401) {
            authObserver.notifyUnauthorized();
        }

        return result;
    }

    // Если сервер вернул ошибку, показываем его сообщение (Spring отдаёт JSON с полем message)
    protected async checkResponse(result: Response) {
        if (result.ok) return;
        let message = `Response status: ${result.status}`;
        try {
            const body = await result.json();
            if (typeof body?.message === "string" && body.message) message = body.message;
        } catch {
            // тело ответа не JSON - оставляем сообщение со статусом
        }
        if (result.status === 403) {
            message = "Недостаточно прав для выполнения действия";
        }
        throw new Error(message);
    }
}

export class BaseReadApi<R extends BaseEntity> extends BaseFetch {
    protected pageSize: number;

    constructor(resourcePath: string) {
        super();
        this.baseUrl = `${URL}/${resourcePath}`;
        this.pageSize = PAGE_SIZE;
    }

    protected async getAllWithParams<T = R[] | Page<R>>(
        params: string = "",
        signal?: AbortSignal,
        path: string = ""
    ): Promise<T> {
        await delay(DEF_DELAY);
        const result = await this.authenticatedFetch(`${this.baseUrl}${path}?${params}`, { signal });
        await this.checkResponse(result);
        return await result.json();
    }

    // Все записи без пагинации
    async getAll(signal?: AbortSignal, params: string = ""): Promise<R[]> {
        return this.getAllWithParams(params, signal, "/all");
    }

    // Одна страница записей (страницы нумеруются с 1)
    async getPage(
        page: number,
        size?: number,
        signal?: AbortSignal,
        extra: Record<string, string> = {}
    ): Promise<Page<R>> {
        const params = new URLSearchParams({ page: String(page), size: String(size || this.pageSize), ...extra });
        return this.getAllWithParams(params.toString(), signal);
    }

    protected async getWithParams(id: string | number, params: string = "", signal?: AbortSignal): Promise<R> {
        await delay(DEF_DELAY);
        const result = await this.authenticatedFetch(`${this.baseUrl}/${id}?${params}`, { signal });
        await this.checkResponse(result);
        return await result.json();
    }

    async get(id: string | number, signal?: AbortSignal): Promise<R> {
        return this.getWithParams(id, "", signal);
    }
}

export class BaseApi<R extends BaseEntity, W extends DraftEntity> extends BaseReadApi<R> {
    async delete(id: string | number): Promise<void> {
        await delay(DEF_DELAY);
        const result = await this.authenticatedFetch(`${this.baseUrl}/${id}`, { method: "DELETE" });
        await this.checkResponse(result);
    }

    async save(item: W): Promise<R> {
        await delay(DEF_DELAY);
        const isEdit = !!item.id;
        const method = isEdit ? "PUT" : "POST";
        const url = isEdit ? `${this.baseUrl}/${item.id}` : this.baseUrl;

        const result = await this.authenticatedFetch(url, {
            method,
            body: JSON.stringify(item),
            headers: { "Content-type": "application/json" },
        });
        await this.checkResponse(result);
        return await result.json();
    }
}
