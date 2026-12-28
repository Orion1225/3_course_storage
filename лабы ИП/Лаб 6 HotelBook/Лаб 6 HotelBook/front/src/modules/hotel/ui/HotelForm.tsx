import { useEffect } from "react";
import { Alert, Button, Form } from "react-bootstrap";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";

import { ImageUpload } from "@/modules/file";

import type { HotelEntry } from "../types";

interface HotelFormProps {
    data: HotelEntry;
    isLoading: boolean;
    error: string | null;
    onSave: (hotel: HotelEntry) => Promise<void>;
}

export const HotelForm = ({
    data,
    isLoading,
    error,
    onSave,
}: HotelFormProps) => {
    const navigate = useNavigate();

    const {
        register,
        handleSubmit,
        reset,
        setError,
        setValue,
        watch,
        formState: { errors, isSubmitting },
    } = useForm<HotelEntry>({
        defaultValues: data,
        mode: "onBlur",
    });

    useEffect(() => {
        reset(data);
    }, [data, reset]);

    const onSubmit = async (hotel: HotelEntry) => {
        try {
            await onSave(hotel);
        } catch (error_) {
            const err = error_ as Error;

            setError("root.serverError", {
                message: err.message,
            });
        }
    };

    const imageId = watch("imageId");

    const disabled = isSubmitting || isLoading;

    return (
        <div className="row justify-content-center">
            <Form
                className="my-2 p-2 col-md-8"
                noValidate
                onSubmit={handleSubmit(onSubmit)}
            >
                {error && <Alert variant="danger">{error}</Alert>}

                <fieldset disabled={disabled}>
                    <Form.Group className="mb-3" controlId="name">
                        <Form.Label>Название отеля</Form.Label>
                        <Form.Control
                            type="text"
                            {...register("name", {
                                required: "Введите название отеля",
                            })}
                            isInvalid={!!errors.name}
                        />
                        <Form.Control.Feedback type="invalid">
                            {errors.name?.message}
                        </Form.Control.Feedback>
                    </Form.Group>

                    <Form.Group className="mb-3" controlId="city">
                        <Form.Label>Город</Form.Label>
                        <Form.Control
                            type="text"
                            {...register("city", {
                                required: "Введите город",
                            })}
                            isInvalid={!!errors.city}
                        />
                        <Form.Control.Feedback type="invalid">
                            {errors.city?.message}
                        </Form.Control.Feedback>
                    </Form.Group>

                    <Form.Group className="mb-3" controlId="address">
                        <Form.Label>Адрес</Form.Label>
                        <Form.Control
                            type="text"
                            {...register("address", {
                                required: "Введите адрес",
                            })}
                            isInvalid={!!errors.address}
                        />
                        <Form.Control.Feedback type="invalid">
                            {errors.address?.message}
                        </Form.Control.Feedback>
                    </Form.Group>

                    <Form.Group className="mb-3" controlId="rating">
                        <Form.Label>Рейтинг</Form.Label>
                        <Form.Control
                            type="number"
                            step="0.1"
                            min="0"
                            max="5"
                            {...register("rating", {
                                required: "Введите рейтинг",valueAsNumber: true,
                                min: {
                                    value: 0,
                                    message: "Рейтинг не может быть меньше 0",
                                },
                                max: {
                                    value: 5,
                                    message: "Рейтинг не может быть больше 5",
                                },
                            })}
                            isInvalid={!!errors.rating}
                        />
                        <Form.Control.Feedback type="invalid">
                            {errors.rating?.message}
                        </Form.Control.Feedback>
                    </Form.Group>

                    <Form.Group className="mb-3" controlId="description">
                        <Form.Label>Описание</Form.Label>
                        <Form.Control
                            as="textarea"
                            rows={4}
                            {...register("description", {
                                required: "Введите описание",
                            })}
                            isInvalid={!!errors.description}
                        />
                        <Form.Control.Feedback type="invalid">
                            {errors.description?.message}
                        </Form.Control.Feedback>
                    </Form.Group>

                    <Form.Group className="mb-3" controlId="image">
                        <Form.Label>Изображение</Form.Label>
                        <ImageUpload
                            imageId={imageId}
                            legacySrc={data.image ? `/images/${data.image}` : undefined}
                            disabled={disabled}
                            onChange={(id) => setValue("imageId", id, { shouldDirty: true })}
                        />
                    </Form.Group>
                </fieldset>

                <div className="d-flex gap-2 mt-3 justify-content-center">
                    <Button
                        type="submit"
                        variant="primary"
                        disabled={disabled}
                    >
                        {isSubmitting ? "Сохранение..." : "Сохранить"}
                    </Button>

                    <Button
                        variant="secondary"
                        onClick={() => navigate(-1)}
                        disabled={disabled}
                    >
                        Назад
                    </Button>
                </div>
            </Form>
        </div>
    );
};