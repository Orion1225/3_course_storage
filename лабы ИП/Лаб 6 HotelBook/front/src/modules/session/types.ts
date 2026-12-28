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

// Данные регистрации: вход в систему и профиль гостя, на которого оформляются бронирования
export interface SignupData {
    login: string;
    password: string;
    passwordConfirm: string;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
}
