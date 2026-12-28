import type { BaseEntity, DraftEntity, Page } from "../types";

const URL = "http://localhost:8080/api/1.0";

const DEF_DELAY = 0;
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const PAGE_SIZE = 5;

export class BaseReadApi<R extends BaseEntity> {
    protected pageSize: number;
    protected baseUrl: string;

    constructor(resourcePath: string) {
        this.baseUrl = `${URL}/${resourcePath}`;
        this.pageSize = PAGE_SIZE;
    }

    protected async getAllWithParams<T = R[] | Page<R>>(params: string = "", signal?: AbortSignal): Promise<T> {
        await delay(DEF_DELAY);
        const result = await fetch(`${this.baseUrl}?${params}`, { signal });
        if (!result.ok) {
            throw new Error(`Response status: ${result.status}`);
        }
        return await result.json();
    }

    async getAll(signal?: AbortSignal): Promise<R[]> {
        return this.getAllWithParams("", signal);
    }

    async getPage(page: number, size?: number, signal?: AbortSignal): Promise<Page<R>> {
        const params = new URLSearchParams({ _page: String(page), _per_page: String(size || this.pageSize) });
        return this.getAllWithParams(params.toString(), signal);
    }

    protected async getWithParams(id: string | number, params: string = "", signal?: AbortSignal): Promise<R> {
        await delay(DEF_DELAY);
        const result = await fetch(`${this.baseUrl}/${id}?${params}`, { signal });
        if (!result.ok) {
            throw new Error(`Response status: ${result.status}`);
        }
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
        if (!result.ok) {
            throw new Error(`Response status: ${result.status}`);
        }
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
        if (!result.ok) {
            throw new Error(`Response status: ${result.status}`);
        }
        return await result.json();
    }
}
