import { BaseFetch } from "@/shared/api";

import type { Token, User } from "../types";

const ROOT_PATH = "auth";

class AuthApi extends BaseFetch {
    async get<Rs = unknown>(url: string): Promise<Rs> {
        const result = await this.authenticatedFetch(`${this.rootUrl}/${url}`);
        await this.checkResponse(result);
        return await result.json();
    }

    async post<Rs = unknown, Rq = unknown>(url: string, item?: Rq): Promise<Rs | undefined> {
        const headers = new Headers();
        headers.set("Content-Type", "application/json");

        const result = await this.simpleFetch(`${this.rootUrl}/${url}`, {
            method: "POST",
            body: item === undefined ? undefined : JSON.stringify(item),
            headers: item === undefined ? undefined : headers,
        });
        await this.checkResponse(result);
        const rawText = await result.text();
        return rawText ? (JSON.parse(rawText) as Rs) : undefined;
    }
}

const authApi = new AuthApi();

// Регистрация: сервер создаёт пользователя с ролью USER
export const authSignup = async (login: string, password: string, passwordConfirm: string) => {
    const user: User = { login, password, passwordConfirm };
    const data: User = (await authApi.post(ROOT_PATH + "/signup", user)) as User;
    console.debug("Signup user:", data);
    return data;
};

// Вход: access-токен приходит в теле ответа, refresh-токен - в HttpOnly-cookie
export const authLogin = async (login: string, password: string) => {
    const user: User = { login, password };
    const data: Token = (await authApi.post(ROOT_PATH + "/login", user)) as Token;
    console.debug("Login: token received");
    return data;
};

export const authLogout = async () => {
    await authApi.post(ROOT_PATH + "/logout");
};

// Получение нового access-токена по refresh-токену из cookie
export const authRefresh = async () => {
    const data: Token = (await authApi.post(ROOT_PATH + "/refresh")) as Token;
    console.debug("Refresh: token received");
    return data;
};

// Сведения о текущем пользователе (логин и роли)
export const authWhoami = async () => {
    const data: User = await authApi.get(ROOT_PATH + "/whoami");
    console.debug("Get user data:", data);
    return data;
};
