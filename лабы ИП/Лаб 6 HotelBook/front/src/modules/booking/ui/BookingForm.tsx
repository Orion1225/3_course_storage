import { useEffect } from "react";
import { Alert, Button, Form } from "react-bootstrap";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";

import { useHotels } from "@/modules/hotel";
import { useAllRooms } from "@/modules/room";
import { useAuth } from "@/modules/session";
import { useMyGuest, useUsers } from "@/modules/user";

import { BOOKING_STATUSES } from "../types";
import type { BookingEntry } from "../types";

interface BookingFormProps {
    data: BookingEntry;
    isLoading: boolean;
    error: string | null;
    onSave: (booking: BookingEntry) => Promise<void>;
}

const MS_IN_DAY = 24 * 60 * 60 * 1000;

const countNights = (checkIn?: string, checkOut?: string) => {
    if (!checkIn || !checkOut) return 0;
    return Math.round((new Date(checkOut).getTime() - new Date(checkIn).getTime()) / MS_IN_DAY);
};

export const BookingForm = ({ data, isLoading, error, onSave }: BookingFormProps) => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const isAdmin = (user?.roles ?? []).some((role) => role.toLowerCase() === "admin");
    // Администратор выбирает гостя из списка, обычный пользователь бронирует на себя (свой профиль)
    const { users } = useUsers(undefined, isAdmin);
    const { guest: myGuest } = useMyGuest(!isAdmin);
    const { hotels } = useHotels();
    const { rooms } = useAllRooms();

    const {
        register,
        handleSubmit,
        reset,
        setError,
        setValue,
        getValues,
        watch,
        formState: { errors, isSubmitting, dirtyFields },
    } = useForm<BookingEntry>({
        defaultValues: data,
        mode: "onBlur",
    });

    useEffect(() => {
        reset(data);
    }, [data, reset]);

    // Для обычного пользователя гость подставляется автоматически (сервер всё равно
    // берёт гостя из профиля учётной записи)
    useEffect(() => {
        if (!isAdmin && myGuest) {
            setValue("userId", String(myGuest.id));
        }
    }, [isAdmin, myGuest, setValue, data]);

    const hotelId = watch("hotelId");
    const roomId = watch("roomId");
    const checkIn = watch("checkIn");
    const checkOut = watch("checkOut");

    // В списке показываются только номера выбранного отеля (связь «один ко многим» по hotelId)
    const hotelRooms = rooms.filter((room) => String(room.hotelId) === String(hotelId));
    const selectedRoom = rooms.find((room) => String(room.id) === String(roomId));

    // Сумма считается автоматически, пока пользователь меняет номер или даты
    // Для новой брони сумма считается и по датам, подставленным из условий поиска
    const touched = !!dirtyFields.roomId || !!dirtyFields.checkIn || !!dirtyFields.checkOut;
    const isNew = !data.id;
    useEffect(() => {
        const nights = countNights(checkIn, checkOut);
        if ((touched || isNew) && selectedRoom && nights > 0) {
            setValue("totalPrice", nights * selectedRoom.price);
        }
    }, [touched, isNew, selectedRoom, checkIn, checkOut, setValue]);

    const onSubmit = async (booking: BookingEntry) => {
        try {
            await onSave(booking);
        } catch (error_) {
            setError("root.serverError", { message: (error_ as Error).message });
        }
    };

    const disabled = isSubmitting || isLoading;
    // Без профиля гостя бронирование оформить нельзя
    const noProfile = !isAdmin && myGuest === null;

    return (
        <div className="row justify-content-center">
            <Form className="my-2 p-2 col-md-8" noValidate onSubmit={handleSubmit(onSubmit)}>
                {error && <Alert variant="danger">{error}</Alert>}
                {errors.root?.serverError && <Alert variant="danger">{errors.root.serverError.message}</Alert>}

                <fieldset disabled={disabled}>
                    {isAdmin ? (
                        <Form.Group className="mb-3" controlId="userId">
                            <Form.Label>Гость</Form.Label>
                            <Form.Select
                                {...register("userId", { required: "Выберите гостя" })}
                                isInvalid={!!errors.userId}
                            >
                                <option value="">Выберите гостя</option>
                                {users.map((guest) => (
                                    <option key={guest.id} value={guest.id}>
                                        {guest.lastName} {guest.firstName}
                                    </option>
                                ))}
                            </Form.Select>
                            <Form.Control.Feedback type="invalid">{errors.userId?.message}</Form.Control.Feedback>
                        </Form.Group>
                    ) : (
                        <>
                            <input type="hidden" {...register("userId")} />
                            {noProfile && (
                                <Alert variant="warning">
                                    Чтобы оформить бронирование, заполните данные гостя в разделе{" "}
                                    <Link to="/profile">Профиль</Link>.
                                </Alert>
                            )}
                            {myGuest && (
                                <div className="mb-3">
                                    Бронирование оформляется на: {myGuest.lastName} {myGuest.firstName}
                                </div>
                            )}
                        </>
                    )}

                    <Form.Group className="mb-3" controlId="hotelId">
                        <Form.Label>Отель</Form.Label>
                        <Form.Select
                            {...register("hotelId", {
                                required: "Выберите отель",
                                onChange: () => setValue("roomId", ""),
                            })}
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

                    <Form.Group className="mb-3" controlId="roomId">
                        <Form.Label>Номер</Form.Label>
                        <Form.Select
                            {...register("roomId", { required: "Выберите номер" })}
                            isInvalid={!!errors.roomId}
                            disabled={!hotelId}
                        >
                            <option value="">{hotelId ? "Выберите номер" : "Сначала выберите отель"}</option>
                            {hotelRooms.map((room) => (
                                <option key={room.id} value={room.id}>
                                    {room.type}, до {room.capacity} чел., {room.price} ₽/ночь
                                    {room.available ? "" : " (недоступен)"}
                                </option>
                            ))}
                        </Form.Select>
                        <Form.Control.Feedback type="invalid">{errors.roomId?.message}</Form.Control.Feedback>
                    </Form.Group>

                    <div className="row">
                        <Form.Group className="mb-3 col-md-6" controlId="checkIn">
                            <Form.Label>Дата заезда</Form.Label>
                            <Form.Control
                                type="date"
                                {...register("checkIn", { required: "Укажите дату заезда" })}
                                isInvalid={!!errors.checkIn}
                            />
                            <Form.Control.Feedback type="invalid">{errors.checkIn?.message}</Form.Control.Feedback>
                        </Form.Group>

                        <Form.Group className="mb-3 col-md-6" controlId="checkOut">
                            <Form.Label>Дата выезда</Form.Label>
                            <Form.Control
                                type="date"
                                {...register("checkOut", {
                                    required: "Укажите дату выезда",
                                    validate: (value) =>
                                        !getValues("checkIn") ||
                                        (value ?? "") > getValues("checkIn")! ||
                                        "Дата выезда должна быть позже даты заезда",
                                })}
                                isInvalid={!!errors.checkOut}
                            />
                            <Form.Control.Feedback type="invalid">{errors.checkOut?.message}</Form.Control.Feedback>
                        </Form.Group>
                    </div>

                    <Form.Group className="mb-3" controlId="guests">
                        <Form.Label>Количество гостей</Form.Label>
                        <Form.Control
                            type="number"
                            min="1"
                            {...register("guests", {
                                required: "Введите количество гостей",
                                valueAsNumber: true,
                                min: { value: 1, message: "Должен быть хотя бы один гость" },
                                validate: (value) =>
                                    !selectedRoom ||
                                    (value ?? 0) <= selectedRoom.capacity ||
                                    `В этот номер помещается не более ${selectedRoom.capacity} гостей`,
                            })}
                            isInvalid={!!errors.guests}
                        />
                        <Form.Control.Feedback type="invalid">{errors.guests?.message}</Form.Control.Feedback>
                    </Form.Group>

                    <Form.Group className="mb-3" controlId="totalPrice">
                        <Form.Label>Итоговая стоимость, ₽</Form.Label>
                        <Form.Control
                            type="number"
                            min="0"
                            {...register("totalPrice", {
                                required: "Введите стоимость",
                                valueAsNumber: true,
                                min: { value: 0, message: "Стоимость не может быть отрицательной" },
                            })}
                            isInvalid={!!errors.totalPrice}
                        />
                        <Form.Control.Feedback type="invalid">{errors.totalPrice?.message}</Form.Control.Feedback>
                    </Form.Group>

                    <Form.Group className="mb-3" controlId="status">
                        <Form.Label>Статус</Form.Label>
                        <Form.Select {...register("status", { required: "Выберите статус" })}>
                            {BOOKING_STATUSES.map((status) => (
                                <option key={status} value={status}>
                                    {status}
                                </option>
                            ))}
                        </Form.Select>
                    </Form.Group>
                </fieldset>

                <div className="d-flex gap-2 mt-3 justify-content-center">
                    <Button type="submit" variant="primary" disabled={disabled || noProfile}>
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
