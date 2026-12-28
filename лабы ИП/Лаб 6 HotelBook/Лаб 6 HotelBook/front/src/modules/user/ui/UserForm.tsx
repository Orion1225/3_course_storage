import { useEffect } from "react";
import { Alert, Button, Form } from "react-bootstrap";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";

import type { UserEntry } from "../types";

interface UserFormProps {
    data: UserEntry;
    isLoading: boolean;
    error: string | null;
    onSave: (user: UserEntry) => Promise<void>;
}

export const UserForm = ({ data, isLoading, error, onSave }: UserFormProps) => {
    const navigate = useNavigate();

    const {
        register,
        handleSubmit,
        reset,
        setError,
        formState: { errors, isSubmitting },
    } = useForm<UserEntry>({
        defaultValues: data,
        mode: "onBlur",
    });

    useEffect(() => {
        reset(data);
    }, [data, reset]);

    const onSubmit = async (user: UserEntry) => {
        try {
            await onSave(user);
        } catch (error_) {
            setError("root.serverError", { message: (error_ as Error).message });
        }
    };

    const disabled = isSubmitting || isLoading;

    return (
        <div className="row justify-content-center">
            <Form className="my-2 p-2 col-md-8" noValidate onSubmit={handleSubmit(onSubmit)}>
                {error && <Alert variant="danger">{error}</Alert>}
                {errors.root?.serverError && <Alert variant="danger">{errors.root.serverError.message}</Alert>}

                <fieldset disabled={disabled}>
                    <Form.Group className="mb-3" controlId="lastName">
                        <Form.Label>Фамилия</Form.Label>
                        <Form.Control
                            type="text"
                            {...register("lastName", { required: "Введите фамилию" })}
                            isInvalid={!!errors.lastName}
                        />
                        <Form.Control.Feedback type="invalid">{errors.lastName?.message}</Form.Control.Feedback>
                    </Form.Group>

                    <Form.Group className="mb-3" controlId="firstName">
                        <Form.Label>Имя</Form.Label>
                        <Form.Control
                            type="text"
                            {...register("firstName", { required: "Введите имя" })}
                            isInvalid={!!errors.firstName}
                        />
                        <Form.Control.Feedback type="invalid">{errors.firstName?.message}</Form.Control.Feedback>
                    </Form.Group>

                    <Form.Group className="mb-3" controlId="email">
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

                    <Form.Group className="mb-3" controlId="phone">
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
                </fieldset>

                <div className="d-flex gap-2 mt-3 justify-content-center">
                    <Button type="submit" variant="primary" disabled={disabled}>
                        {isSubmitting ? "Сохранение..." : "Сохранить"}
                    </Button>

                    <Button variant="secondary" onClick={() => navigate(-1)} disabled={disabled}>
                        Назад
                    </Button>
                </div>
            </Form>
        </div>
    );
};
