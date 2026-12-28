import { useCallback, useEffect, useMemo, useState } from "react";
import { Button } from "react-bootstrap";
import { PlusCircle } from "react-bootstrap-icons";
import { Link, useNavigate } from "react-router-dom";

import { useHotels } from "@/modules/hotel";
import { useAuth } from "@/modules/session";
import { useAllRooms } from "@/modules/room";
import { useMyGuest } from "@/modules/user";
import { Pagination } from "@/widgets/pagination";

import { useMyBookings } from "../hooks/useMyBookings";
import type { Booking } from "../types";
import { BookingsTable } from "./BookingsTable";
import type { BookingNames } from "./BookingsTable";
import { DeleteBookingModal } from "./DeleteBookingModal";

export const MyBookingsUI = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const isAdmin = (user?.roles ?? []).some((role) => role.toLowerCase() === "admin");
    const [deletingBooking, setDeletingBooking] = useState<Booking | null>(null);
    const [page, setPage] = useState(1);
    const { bookings, pages, isLoading, error, removeBooking } = useMyBookings(page);

    // Если текущей страницы больше нет, возвращаемся на последнюю существующую
    useEffect(() => {
        if (pages > 0 && page > pages) {
            setPage(pages);
        }
    }, [page, pages]);

    const { guest } = useMyGuest(!isAdmin);
    const { hotels } = useHotels();
    const { rooms } = useAllRooms();

    // Название отеля, тип номера и имя гостя берутся из справочников по id
    const names = useMemo<BookingNames>(
        () => ({
            users: new Map<string, string>(guest ? [[String(guest.id), `${guest.lastName} ${guest.firstName}`]] : []),
            hotels: new Map(hotels.map((hotel) => [String(hotel.id), hotel.name])),
            rooms: new Map(rooms.map((room) => [String(room.id), room.type])),
        }),
        [guest, hotels, rooms]
    );

    // Администратор редактирует бронирования на общей странице, обычный пользователь - на своей
    const handleEdit = useCallback(
        (booking: Booking) => {
            navigate(isAdmin ? `/bookings/edit/${booking.id}` : `/my-bookings/edit/${booking.id}`);
        },
        [navigate, isAdmin]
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
            <h1 className="h3 mb-3">Мои бронирования</h1>

            <Link className="mb-2 d-block" to={isLoading ? "" : "/bookings/edit"}>
                <Button disabled={isLoading}>
                    <PlusCircle /> Добавить бронирование
                </Button>
            </Link>

            <BookingsTable
                data={bookings}
                names={names}
                isLoading={isLoading}
                error={error}
                canManage
                onEdit={handleEdit}
                onRemove={handleRemove}
            />

            <Pagination page={page} total={pages} onChange={setPage} />

            <DeleteBookingModal
                show={!!deletingBooking}
                title={
                    deletingBooking
                        ? `№${deletingBooking.id}: ${names.hotels.get(String(deletingBooking.hotelId)) ?? "—"}, ${deletingBooking.checkIn} – ${deletingBooking.checkOut}`
                        : ""
                }
                onClose={handleClose}
                onConfirm={handleDelete}
                isLoading={isLoading}
            />
        </div>
    );
};
