export interface User {
    login: string;
    password: string;
    passwordConfirm?: string;
    roles?: string[];
}

export interface Token {
    accessToken: string;
    expiresIn: number;
}
