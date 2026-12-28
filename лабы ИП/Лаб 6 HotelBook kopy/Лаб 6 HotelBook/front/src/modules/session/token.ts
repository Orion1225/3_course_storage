// Access-токен хранится только в памяти (не в localStorage), чтобы его нельзя было
// украсть скриптом. Refresh-токен хранит браузер в HttpOnly-cookie.
let accessToken: string | undefined;

export const getAccessToken = () => accessToken;

export const setAccessToken = (token: string | undefined) => {
    accessToken = token;
};
