import { useEffect } from "react";
import { Alert, Button, Form } from "react-bootstrap";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";

import { ImageUpload } from "@/modules/file";
import { useHotels } from "@/modules/hotel";
import { FILES_URL } from "@/shared/api";

import type { RoomEntry } from "../types";

interface RoomFormProps {
    data: RoomEntry;
    isLoading: boolean;
    error: string | null;
    onSave: (room: RoomEntry) => Promise<void>;
}

export const RoomForm = ({ data, isLoading, error, onSave }: RoomFormProps) => {
    const navigate = useNavigate();
    const { hotels } = useHotels();

    const {
        register,
        handleSubmit,
        reset,
        setError,
        setValue,
        watch,
        formState: { errors, isSubmitting },
    } = useForm<RoomEntry>({
        defaultValues: data,
        mode: "onBlur",
    });

    useEffect(() => {
        reset(data);
    }, [data, reset]);

    const onSubmit = async (room: RoomEntry) => {
        try {
            await onSave(room);
        } catch (error_) {
            setError("root.serverError", { message: (error_ as Error).message });
        }
    };

    const imageId = watch("imageId");

    const disabled = isSubmitting || isLoading;

    return (
        <div className="row justify-content-center">
            <Form className="my-2 p-2 col-md-8" noValidate onSubmit={handleSubmit(onSubmit)}>
                {error && <Alert variant="danger">{error}</Alert>}
                {errors.root?.serverError && <Alert variant="danger">{errors.root.serverError.message}</Alert>}

                <fieldset disabled={disabled}>
                    <Form.Group className="mb-3" controlId="hotelId">
                        <Form.Label>Отель</Form.Label>
                        <Form.Select
                            {...register("hotelId", { required: "Выберите отель" })}
                            isInvalid={!!errors.hotelId}
                        >
                            <option value="">Выберите отель</option>
                            {hotels.map((hotel) => (
                                <option key={hotel.id} value={hotel.id}>
                                    {hotel.name} ({hotel.city})
                                </option>
                            ))}
                        </Form.Select>
                        <Form.Control.Feedback type="invalid">{errors.hotelId?.message}</Form.Control.Feedback>
                    </Form.Group>

                    <Form.Group className="mb-3" controlId="type">
                        <Form.Label>Тип номера</Form.Label>
                        <Form.Control
                            type="text"
                            {...register("type", { required: "Введите тип номера" })}
                            isInvalid={!!errors.type}
                        />
                        <Form.Control.Feedback type="invalid">{errors.type?.message}</Form.Control.Feedback>
                    </Form.Group>

                    <Form.Group className="mb-3" controlId="capacity">
                        <Form.Label>Вместимость (человек)</Form.Label>
                        <Form.Control
                            type="number"
                            min="1"
                            {...register("capacity", {
                                required: "Введите вместимость",
                                valueAsNumber: true,
                                min: { value: 1, message: "Вместимость должна быть не меньше 1" },
                            })}
                            isInvalid={!!errors.capacity}
                        />
                        <Form.Control.Feedback type="invalid">{errors.capacity?.message}</Form.Control.Feedback>
                    </Form.Group>

                    <Form.Group className="mb-3" controlId="price">
                        <Form.Label>Цена за ночь, ₽</Form.Label>
                        <Form.Control
                            type="number"
                            min="0"
                            {...register("price", {
                                required: "Введите цену",
                                valueAsNumber: true,
                                min: { value: 0, message: "Цена не может быть отрицательной" },
                            })}
                            isInvalid={!!errors.price}
                        />
                        <Form.Control.Feedback type="invalid">{errors.price?.message}</Form.Control.Feedback>
                    </Form.Group>

                    <Form.Group className="mb-3" controlId="availableCount">
                        <Form.Label>Количество таких номеров в отеле</Form.Label>
                        <Form.Control
                            type="number"
                            min="0"
                            {...register("availableCount", {
                                required: "Введите количество номеров",
                                valueAsNumber: true,
                                min: { value: 0, message: "Количество не может быть отрицательным" },
                            })}
                            isInvalid={!!errors.availableCount}
                        />
                        <Form.Control.Feedback type="invalid">{errors.availableCount?.message}</Form.Control.Feedback>
                    </Form.Group>

                    <Form.Group className="mb-3" controlId="available">
                        <Form.Check type="checkbox" label="Номер доступен для бронирования" {...register("available")} />
                    </Form.Group>

                    <Form.Group className="mb-3" controlId="image">
                        <Form.Label>Изображение</Form.Label>
                        <ImageUpload
                            imageId={imageId}
                            legacySrc={data.image ? `${FILES_URL}${data.image}` : undefined}
                            disabled={disabled}
                            onChange={(id) => setValue("imageId", id, { shouldDirty: true })}
                        />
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
