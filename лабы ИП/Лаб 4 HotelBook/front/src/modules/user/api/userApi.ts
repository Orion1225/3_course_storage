import { BaseApi } from "@/shared/api";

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
