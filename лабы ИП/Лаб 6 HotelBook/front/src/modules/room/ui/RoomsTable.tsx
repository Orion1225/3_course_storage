import { memo } from "react";
import { Alert, Badge, Button, Spinner, Table } from "react-bootstrap";
import { PencilFill, TrashFill } from "react-bootstrap-icons";

import type { Room } from "../types";

interface RoomRowProps {
    index: number;
    room: Room;
    hotelName: string;
    onEdit: (room: Room) => void;
    onRemove: (room: Room) => void;
}

const RoomTableRow = memo(({ index, room, hotelName, onEdit, onRemove }: RoomRowProps) => {
    const handleEdit = () => onEdit(room);
    const handleRemove = () => onRemove(room);

    return (
        <tr>
            <td>{index + 1}</td>
            <td>{hotelName}</td>
            <td>{room.type}</td>
            <td>{room.capacity}</td>
            <td>{room.price}</td>
            <td>
                {room.available ? <Badge bg="success">Доступен</Badge> : <Badge bg="secondary">Недоступен</Badge>}
            </td>
            <td>{room.availableCount}</td>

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
        </tr>
    );
});

RoomTableRow.displayName = "RoomTableRow";

interface RoomsTableProps {
    data: Room[];
    hotelNames: Map<string, string>;
    isLoading: boolean;
    error: string | null;
    onEdit: (room: Room) => void;
    onRemove: (room: Room) => void;
}

export const RoomsTable = ({ data, hotelNames, isLoading, error, onEdit, onRemove }: RoomsTableProps) => {
    return (
        <>
            {error && !isLoading && <Alert variant="danger">{error}</Alert>}

            <Table bordered responsive>
                <thead>
                    <tr>
                        <th style={{ width: "60px" }}>№</th>
                        <th>Отель</th>
                        <th>Тип номера</th>
                        <th>Мест</th>
                        <th>Цена за ночь</th>
                        <th>Статус</th>
                        <th>Кол-во номеров</th>
                        <th colSpan={2} className="text-center">
                            Действия
                        </th>
                    </tr>
                </thead>

                <tbody>
                    {isLoading && (
                        <tr>
                            <td colSpan={9} className="text-center">
                                <Spinner size="sm" /> Загрузка данных
                            </td>
                        </tr>
                    )}

                    {!isLoading && !error && data.length === 0 && (
                        <tr>
                            <td colSpan={9} className="text-center">
                                Список номеров пуст
                            </td>
                        </tr>
                    )}

                    {!isLoading &&
                        data.map((room, index) => (
                            <RoomTableRow
                                key={room.id}
                                index={index}
                                room={room}
                                hotelName={hotelNames.get(String(room.hotelId)) ?? "—"}
                                onEdit={onEdit}
                                onRemove={onRemove}
                            />
                        ))}
                </tbody>
            </Table>
        </>
    );
};
