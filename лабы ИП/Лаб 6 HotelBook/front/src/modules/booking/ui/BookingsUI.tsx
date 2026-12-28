import { useCallback, useEffect, useMemo, useState } from "react";
import { Button, Col, Form, Row } from "react-bootstrap";
import { PlusCircle } from "react-bootstrap-icons";
import { Link, useNavigate } from "react-router-dom";

import { useHotels } from "@/modules/hotel";
import { useAuth } from "@/modules/session";
import { useAllRooms } from "@/modules/room";
import { useUsers } from "@/modules/user";
import { Pagination } from "@/widgets/pagination";

import { useBookings } from "../hooks/useBookings";
import { BOOKING_STATUSES } from "../types";
import type { Booking, BookingFilters } from "../types";
import { BookingsTable } from "./BookingsTable";
import type { BookingNames } from "./BookingsTable";
import { DeleteBookingModal } from "./DeleteBookingModal";

export const BookingsUI = () => {
    const navigate = useNavigate();
    const [deletingBooking, setDeletingBooking] = useState<Booking | null>(null);
    const [page, setPage] = useState(1);

    const { user } = useAuth();
    const isAdmin = (user?.roles ?? []).some((role) => role.toLowerCase() === "admin");


    // Поля формы отбора и условия, которые применены к запросу (кнопка «Применить»)
    const [draft, setDraft] = useState<BookingFilters>({});
    const [applied, setApplied] = useState<BookingFilters>({});
    const isFiltered = Object.values(applied).some(Boolean);

    const { bookings, pages, isLoading, error, removeBooking } = useBookings(page, applied);

    // После удаления последней записи на странице возвращаемся на последнюю существующую
    useEffect(() => {
        if (pages > 0 && page > pages) {
            setPage(pages);
        }
    }, [page, pages]);
    const { users } = useUsers();
    const { hotels } = useHotels();
    const { rooms } = useAllRooms();

    // Связи по id: название отеля, тип номера и имя гостя берутся из соседних справочников
    const names = useMemo<BookingNames>(
        () => ({
            users: new Map(users.map((user) => [String(user.id), `${user.lastName} ${user.firstName}`])),
            hotels: new Map(hotels.map((hotel) => [String(hotel.id), hotel.name])),
            rooms: new Map(rooms.map((room) => [String(room.id), room.type])),
        }),
        [users, hotels, rooms]
    );

    const setField = (field: keyof BookingFilters) => (value: string) =>
        setDraft((current) => ({ ...current, [field]: value }));

    const handleApply = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (draft.dateFrom && draft.dateTo && draft.dateFrom > draft.dateTo) {
            alert("Начало периода должно быть не позже его конца.");
            return;
        }
        setApplied(draft);
        setPage(1);
    };

    const handleReset = () => {
        setDraft({});
        setApplied({});
        setPage(1);
    };

    const handleEdit = useCallback(
        (booking: Booking) => {
            navigate(`/bookings/edit/${booking.id}`);
        },
        [navigate]
    );

    const handleRemove = useCallback((booking: Booking) => {
        setDeletingBooking(booking);
    }, []);

    const handleClose = useCallback(() => {
        setDeletingBooking(null);
    }, []);

    const handleDelete = async () => {
        if (!deletingBooking) return;

        try {
            await removeBooking(deletingBooking);
        } catch (error_) {
            console.debug((error_ as Error).message);
        } finally {
            setDeletingBooking(null);
        }
    };

    return (
        <div className="my-2">
            <Link className="mb-2 d-block" to={isLoading ? "" : "/bookings/edit"}>
                <Button disabled={isLoading}>
                    <PlusCircle /> Добавить бронирование
                </Button>
            </Link>

            <Form className="mb-3 p-3 border rounded" onSubmit={handleApply}>
                <Row className="g-2 align-items-end">
                    <Col xs={12} md={6} lg={3}>
                        <Form.Group controlId="filterHotel">
                            <Form.Label>Отель</Form.Label>
                            <Form.Select
                                value={draft.hotelId ?? ""}
                                onChange={(event) => setField("hotelId")(event.target.value)}
                            >
                                <option value="">Все отели</option>
                                {hotels.map((hotel) => (
                                    <option key={hotel.id} value={hotel.id}>
                                        {hotel.name}
                                    </option>
                                ))}
                            </Form.Select>
                        </Form.Group>
                    </Col>
                    <Col xs={12} md={6} lg={2}>
                        <Form.Group controlId="filterStatus">
                            <Form.Label>Статус</Form.Label>
                            <Form.Select
                                value={draft.status ?? ""}
                                onChange={(event) => setField("status")(event.target.value)}
                            >
                                <option value="">Любой</option>
                                {BOOKING_STATUSES.map((status) => (
                                    <option key={status} value={status}>
                                        {status}
                                    </option>
                                ))}
                            </Form.Select>
                        </Form.Group>
                    </Col>
                    <Col xs={6} lg={2}>
                        <Form.Group controlId="filterDateFrom">
                            <Form.Label>Заезд с</Form.Label>
                            <Form.Control
                                type="date"
                                value={draft.dateFrom ?? ""}
                                onChange={(event) => setField("dateFrom")(event.target.value)}
                            />
                        </Form.Group>
                    </Col>
                    <Col xs={6} lg={2}>
                        <Form.Group controlId="filterDateTo">
                            <Form.Label>Заезд по</Form.Label>
                            <Form.Control
                                type="date"
                                value={draft.dateTo ?? ""}
                                onChange={(event) => setField("dateTo")(event.target.value)}
                            />
                        </Form.Group>
                    </Col>
                    <Col xs={12} lg={3}>
                        <Form.Group controlId="filterGuest">
                            <Form.Label>Гость (имя или фамилия)</Form.Label>
                            <Form.Control
                                type="text"
                                placeholder="Например, Иванов"
                                value={draft.guest ?? ""}
                                onChange={(event) => setField("guest")(event.target.value)}
                            />
                        </Form.Group>
                    </Col>
                </Row>
                <div className="mt-3">
                    <Button type="submit" disabled={isLoading}>
                        Применить
                    </Button>
                    <Button
                        type="button"
                        variant="outline-secondary"
                        className="ms-2"
                        disabled={isLoading || (!isFiltered && !Object.values(draft).some(Boolean))}
                        onClick={handleReset}
                    >
                        Сбросить
                    </Button>
                </div>
            </Form>
            <BookingsTable
                data={bookings}
                names={names}
                isLoading={isLoading}
                error={error}
                canManage={isAdmin}
                onEdit={handleEdit}
                onRemove={handleRemove}
            />

            <Pagination page={page} total={pages} onChange={setPage} />

            <DeleteBookingModal
                show={!!deletingBooking}
                title={
                    deletingBooking
                        ? `№${deletingBooking.id}: ${names.users.get(String(deletingBooking.userId)) ?? "—"}, ${deletingBooking.checkIn} – ${deletingBooking.checkOut}`
                        : ""
                }
                onClose={handleClose}
                onConfirm={handleDelete}
                isLoading={isLoading}
            />
        </div>
    );
};
