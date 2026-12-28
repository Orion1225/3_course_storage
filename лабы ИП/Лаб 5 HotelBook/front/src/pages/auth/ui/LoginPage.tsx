import { useState } from "react";
import { Alert, Button, Form } from "react-bootstrap";
import { Backpack3 } from "react-bootstrap-icons";
import { useForm } from "react-hook-form";
import { Link, useLocation, useNavigate } from "react-router-dom";

import { useAuth, type User } from "@/modules/session";

import "./style.css";

export const LoginPage = () => {
    const { login } = useAuth();
    const [error, setError] = useState(false);

    const navigate = useNavigate();
    const location = useLocation();

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<User>({
        defaultValues: { login: "", password: "" },
        mode: "onBlur",
    });

    const fromPath = location.state?.from?.pathname || "/";

    const onSubmit = async (data: User) => {
        setError(false);
        try {
            await login(data.login, data.password);
            navigate(fromPath, { replace: true });
        } catch {
            setError(true);
        }
    };

    return (
        <main className="flex-grow-1 container-fluid p-0">
            <div className="row justify-content-center align-items-md-center login-form-container">
                <div className="col-md-6 col-lg-4 col p-2 p-md-3 login-form">
                    <div className="text-center fs-3">
                        <Backpack3 /> HotelBook
                    </div>
                    <Form noValidate onSubmit={handleSubmit(onSubmit)}>
                        {error && <Alert variant="danger">Ошибка входа</Alert>}

                        <fieldset disabled={isSubmitting}>
                            <Form.Group className="mb-2" controlId="login">
                                <Form.Label>Имя пользователя</Form.Label>
                                <Form.Control
                                    type="text"
                                    {...register("login", { required: "Введите имя пользователя" })}
                                    isInvalid={!!errors.login}
                                />
                                <Form.Control.Feedback type="invalid">{errors.login?.message}</Form.Control.Feedback>
                            </Form.Group>

                            <Form.Group className="mb-2" controlId="password">
                                <Form.Label>Пароль</Form.Label>
                                <Form.Control
                                    type="password"
                                    {...register("password", { required: "Введите пароль" })}
                                    isInvalid={!!errors.password}
                                />
                                <Form.Control.Feedback type="invalid">{errors.password?.message}</Form.Control.Feedback>
                            </Form.Group>

                            <div className="text-center">
                                <Button className="w-25" type="submit" variant="primary">
                                    {isSubmitting ? "Вход..." : "Войти"}
                                </Button>
                            </div>
                        </fieldset>
                    </Form>
                    <div className="text-center mt-3">
                        Нет аккаунта? <Link to="/signup">Зарегистрироваться</Link>
                    </div>
                </div>
            </div>
        </main>
    );
};
