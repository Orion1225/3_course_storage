import { BaseApi, BaseFetch } from "@/shared/api";

import type { User, UserEntry } from "../types";

class UsersApi extends BaseApi<User, UserEntry> {}

export const userApi = new UsersApi("user");

// Без номера страницы возвращаются все пользователи, иначе - одна страница
export const getUsers = async (page?: number, signal?: AbortSignal) => {
    if (page === undefined) {
        const data = await userApi.getAll(signal);
        console.debug("Get users data:", data);
        return { data, pages: 1, items: data.length };
    }

    const data = await userApi.getPage(page, undefined, signal);
    console.debug("Get users page:", data);
    return data;
};

export const getUser = async (id: string | number, signal?: AbortSignal) => {
    const data = await userApi.get(id, signal);
    console.debug("Get user data:", data);
    return data;
};

export const saveUser = async (user: UserEntry) => {
    const savedUser = await userApi.save(user);
    console.debug("Save user:", savedUser);
    return savedUser;
};

export const removeUser = async (user: User) => {
    // Бронирования пользователя удаляются на сервере каскадно
    await userApi.delete(user.id);
    console.debug("Delete user:", user);
    return user;
};

// Профиль гостя текущей учётной записи: GET и PUT /user/me
class MyGuestApi extends BaseFetch {
    // null, если профиль ещё не заполнен (сервер отвечает 404)
    async get(signal?: AbortSignal): Promise<User | null> {
        const result = await this.authenticatedFetch(`${this.baseUrl}/user/me`, { signal });
        if (result.status === 404) return null;
        await this.checkResponse(result);
        return await result.json();
    }

    async save(item: UserEntry): Promise<User> {
        const result = await this.authenticatedFetch(`${this.baseUrl}/user/me`, {
            method: "PUT",
            body: JSON.stringify(item),
            headers: { "Content-type": "application/json" },
        });
        await this.checkResponse(result);
        return await result.json();
    }
}

const myGuestApi = new MyGuestApi();

export const getMyGuest = async (signal?: AbortSignal) => {
    const data = await myGuestApi.get(signal);
    console.debug("Get my guest profile:", data);
    return data;
};

export const saveMyGuest = async (entry: UserEntry) => {
    // id на сервере не используется: профиль определяется учётной записью
    const saved = await myGuestApi.save({
        firstName: entry.firstName,
        lastName: entry.lastName,
        email: entry.email,
        phone: entry.phone,
    });
    console.debug("Save my guest profile:", saved);
    return saved;
};
