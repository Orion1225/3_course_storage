import { memo } from "react";
import { Alert, Badge, Button, Spinner, Table } from "react-bootstrap";
import { PencilFill, TrashFill } from "react-bootstrap-icons";

import { STATUS_CONFIRMED } from "../types";
import type { Booking } from "../types";

export interface BookingNames {
    users: Map<string, string>;
    hotels: Map<string, string>;
    rooms: Map<string, string>;
}

interface BookingRowProps {
    index: number;
    booking: Booking;
    names: BookingNames;
    canManage: boolean;
    onEdit: (booking: Booking) => void;
    onRemove: (booking: Booking) => void;
}

const formatPrice = (price: number) =>
    new Intl.NumberFormat("ru-RU", { style: "currency", currency: "RUB", maximumFractionDigits: 0 }).format(price);

const BookingTableRow = memo(({ index, booking, names, canManage, onEdit, onRemove }: BookingRowProps) => {
    const handleEdit = () => onEdit(booking);
    const handleRemove = () => onRemove(booking);

    return (
        <tr>
            <td>{index + 1}</td>
            <td>{names.users.get(String(booking.userId)) ?? "—"}</td>
            <td>{names.hotels.get(String(booking.hotelId)) ?? "—"}</td>
            <td>{names.rooms.get(String(booking.roomId)) ?? "—"}</td>
            <td>{booking.checkIn}</td>
            <td>{booking.checkOut}</td>
            <td>{booking.guests}</td>
            <td>{formatPrice(booking.totalPrice)}</td>
            <td>
                <Badge bg={booking.status === STATUS_CONFIRMED ? "success" : "secondary"}>{booking.status}</Badge>
            </td>

            {canManage && (
                <>
                    <td className="text-center">
                        <Button variant="warning" size="sm" onClick={handleEdit}>
                            <PencilFill />
                        </Button>
                    </td>

                    <td className="text-center">
                        <Button variant="danger" size="sm" onClick={handleRemove}>
                            <TrashFill />
                        </Button>
                    </td>
                </>
            )}
        </tr>
    );
});

BookingTableRow.displayName = "BookingTableRow";

interface BookingsTableProps {
    data: Booking[];
    names: BookingNames;
    isLoading: boolean;
    error: string | null;
    // редактировать и удалять бронирования может только администратор
    canManage: boolean;
    onEdit: (booking: Booking) => void;
    onRemove: (booking: Booking) => void;
}

export const BookingsTable = ({ data, names, isLoading, error, canManage, onEdit, onRemove }: BookingsTableProps) => {
    return (
        <>
            {error && !isLoading && <Alert variant="danger">{error}</Alert>}

            <Table bordered responsive>
                <thead>
                    <tr>
                        <th style={{ width: "60px" }}>№</th>
                        <th>Гость</th>
                        <th>Отель</th>
                        <th>Номер</th>
                        <th>Заезд</th>
                        <th>Выезд</th>
                        <th>Гостей</th>
                        <th>Сумма</th>
                        <th>Статус</th>
                        {canManage && (
                            <th colSpan={2} className="text-center">
                                Действия
                            </th>
                        )}
                    </tr>
                </thead>

                <tbody>
                    {isLoading && (
                        <tr>
                            <td colSpan={canManage ? 11 : 9} className="text-center">
                                <Spinner size="sm" /> Загрузка данных
                            </td>
                        </tr>
                    )}

                    {!isLoading && !error && data.length === 0 && (
                        <tr>
                            <td colSpan={canManage ? 11 : 9} className="text-center">
                                Список бронирований пуст
                            </td>
                        </tr>
                    )}

                    {!isLoading &&
                        data.map((booking, index) => (
                            <BookingTableRow
                                key={booking.id}
                                index={index}
                                booking={booking}
                                names={names}
                                canManage={canManage}
                                onEdit={onEdit}
                                onRemove={onRemove}
                            />
                        ))}
                </tbody>
            </Table>
        </>
    );
};
