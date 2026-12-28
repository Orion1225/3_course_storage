import { useState } from "react";
import { Alert, Button, Form } from "react-bootstrap";
import { Backpack3 } from "react-bootstrap-icons";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";

import { authSignup } from "@/modules/session/api/authApi";

import "./style.css";

interface SignupForm {
    login: string;
    password: string;
    passwordConfirm: string;
    lastName: string;
    firstName: string;
    email: string;
    phone: string;
}

// Регистрация нового пользователя (роль USER назначает сервер)
export const SignupPage = () => {
    const [error, setError] = useState<string | null>(null);
    const navigate = useNavigate();

    const {
        register,
        handleSubmit,
        getValues,
        formState: { errors, isSubmitting },
    } = useForm<SignupForm>({
        defaultValues: { login: "", password: "", passwordConfirm: "", lastName: "", firstName: "", email: "", phone: "" },
        mode: "onBlur",
    });

    const onSubmit = async (data: SignupForm) => {
        setError(null);
        try {
            await authSignup(data);
            navigate("/login", { replace: true });
        } catch (error_) {
            setError((error_ as Error).message);
        }
    };

    return (
        <main className="flex-grow-1 container-fluid p-0">
            <div className="row justify-content-center align-items-md-center login-form-container">
                <div className="col-md-6 col-lg-4 col p-2 p-md-3 login-form">
                    <div className="text-center fs-3">
                        <Backpack3 /> HotelBook
                    </div>
                    <div className="text-center mb-2">Регистрация</div>
                    <Form noValidate onSubmit={handleSubmit(onSubmit)}>
                        {error && <Alert variant="danger">Ошибка регистрации: {error}</Alert>}

                        <fieldset disabled={isSubmitting}>
                            <Form.Group className="mb-2" controlId="login">
                                <Form.Label>Имя пользователя</Form.Label>
                                <Form.Control
                                    type="text"
                                    {...register("login", {
                                        required: "Введите имя пользователя",
                                        minLength: { value: 3, message: "Не короче 3 символов" },
                                        maxLength: { value: 20, message: "Не длиннее 20 символов" },
                                    })}
                                    isInvalid={!!errors.login}
                                />
                                <Form.Control.Feedback type="invalid">{errors.login?.message}</Form.Control.Feedback>
                            </Form.Group>

                            <Form.Group className="mb-2" controlId="password">
                                <Form.Label>Пароль</Form.Label>
                                <Form.Control
                                    type="password"
                                    {...register("password", {
                                        required: "Введите пароль",
                                        minLength: { value: 3, message: "Не короче 3 символов" },
                                    })}
                                    isInvalid={!!errors.password}
                                />
                                <Form.Control.Feedback type="invalid">{errors.password?.message}</Form.Control.Feedback>
                            </Form.Group>

                            <Form.Group className="mb-2" controlId="passwordConfirm">
                                <Form.Label>Повторите пароль</Form.Label>
                                <Form.Control
                                    type="password"
                                    {...register("passwordConfirm", {
                                        required: "Повторите пароль",
                                        validate: (value) => value === getValues("password") || "Пароли не совпадают",
                                    })}
                                    isInvalid={!!errors.passwordConfirm}
                                />
                                <Form.Control.Feedback type="invalid">
                                    {errors.passwordConfirm?.message}
                                </Form.Control.Feedback>
                            </Form.Group>

                            <Form.Group className="mb-2" controlId="lastName">
                                <Form.Label>Фамилия</Form.Label>
                                <Form.Control
                                    type="text"
                                    {...register("lastName", { required: "Введите фамилию" })}
                                    isInvalid={!!errors.lastName}
                                />
                                <Form.Control.Feedback type="invalid">{errors.lastName?.message}</Form.Control.Feedback>
                            </Form.Group>

                            <Form.Group className="mb-2" controlId="firstName">
                                <Form.Label>Имя</Form.Label>
                                <Form.Control
                                    type="text"
                                    {...register("firstName", { required: "Введите имя" })}
                                    isInvalid={!!errors.firstName}
                                />
                                <Form.Control.Feedback type="invalid">{errors.firstName?.message}</Form.Control.Feedback>
                            </Form.Group>

                            <Form.Group className="mb-2" controlId="email">
                                <Form.Label>Email</Form.Label>
                                <Form.Control
                                    type="email"
                                    {...register("email", {
                                        required: "Введите email",
                                        pattern: {
                                            value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                                            message: "Введите корректный email",
                                        },
                                    })}
                                    isInvalid={!!errors.email}
                                />
                                <Form.Control.Feedback type="invalid">{errors.email?.message}</Form.Control.Feedback>
                            </Form.Group>

                            <Form.Group className="mb-2" controlId="phone">
                                <Form.Label>Телефон</Form.Label>
                                <Form.Control
                                    type="tel"
                                    placeholder="+79991234567"
                                    {...register("phone", {
                                        required: "Введите номер телефона",
                                        pattern: {
                                            value: /^\+7\d{10}$/,
                                            message: "Номер телефона должен быть в формате +79991234567",
                                        },
                                    })}
                                    isInvalid={!!errors.phone}
                                />
                                <Form.Control.Feedback type="invalid">{errors.phone?.message}</Form.Control.Feedback>
                            </Form.Group>

                            <div className="text-center">
                                <Button type="submit" variant="primary">
                                    {isSubmitting ? "Регистрация..." : "Зарегистрироваться"}
                                </Button>
                            </div>
                        </fieldset>
                    </Form>
                    <div className="text-center mt-3">
                        Уже есть аккаунт? <Link to="/login">Войти</Link>
                    </div>
                </div>
            </div>
        </main>
    );
};
