import { useCallback, useEffect, useMemo, useState } from "react";
import { Button } from "react-bootstrap";
import { PlusCircle } from "react-bootstrap-icons";
import { Link, useNavigate } from "react-router-dom";

import { useHotels } from "@/modules/hotel";
import { useAuth } from "@/modules/session";
import { useAllRooms } from "@/modules/room";
import { useUsers } from "@/modules/user";
import { Pagination } from "@/widgets/pagination";

import { useBookings } from "../hooks/useBookings";
import type { Booking } from "../types";
import { BookingsTable } from "./BookingsTable";
import type { BookingNames } from "./BookingsTable";
import { DeleteBookingModal } from "./DeleteBookingModal";

export const BookingsUI = () => {
    const navigate = useNavigate();
    const [deletingBooking, setDeletingBooking] = useState<Booking | null>(null);
    const [page, setPage] = useState(1);

    const { user } = useAuth();
    const isAdmin = (user?.roles ?? []).some((role) => role.toLowerCase() === "admin");

    const { bookings, pages, isLoading, error, removeBooking } = useBookings(page);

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
