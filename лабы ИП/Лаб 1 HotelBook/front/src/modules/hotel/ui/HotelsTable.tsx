import { memo } from "react";
import { Alert, Button, Spinner, Table } from "react-bootstrap";
import { PencilFill, TrashFill } from "react-bootstrap-icons";

import type { Hotel } from "../types";

interface HotelRowProps {
    index: number;
    hotel: Hotel;
    onEdit: (hotel: Hotel) => void;
    onRemove: (hotel: Hotel) => void;
}

const HotelTableRow = memo(
    ({ index, hotel, onEdit, onRemove }: HotelRowProps) => {
        const handleEdit = () => onEdit(hotel);
        const handleRemove = () => onRemove(hotel);

        return (
            <tr>
                <td>{index + 1}</td>
                <td>{hotel.name}</td>
                <td>{hotel.city}</td>
                <td>{hotel.address}</td>
                <td>{hotel.rating}</td>
                <td>{hotel.description}</td>

                <td className="text-center">
                    <Button
                        variant="warning"
                        size="sm"
                        onClick={handleEdit}
                    >
                        <PencilFill />
                    </Button>
                </td>

                <td className="text-center">
                    <Button
                        variant="danger"
                        size="sm"
                        onClick={handleRemove}
                    >
                        <TrashFill />
                    </Button>
                </td>
            </tr>
        );
    }
);

HotelTableRow.displayName = "HotelTableRow";

interface HotelsTableProps {
    data: Hotel[];
    isLoading: boolean;
    error: string | null;
    onEdit: (hotel: Hotel) => void;
    onRemove: (hotel: Hotel) => void;
}

export const HotelsTable = ({
    data,
    isLoading,
    error,
    onEdit,
    onRemove,
}: HotelsTableProps) => {
    return (
        <>
            {error && !isLoading && (
                <Alert variant="danger">{error}</Alert>
            )}

            <Table bordered responsive>
                <thead>
                    <tr>
                        <th style={{ width: "60px" }}>№</th>
                        <th>Название</th>
                        <th>Город</th>
                        <th>Адрес</th>
                        <th style={{ width: "90px" }}>Рейтинг</th>
                        <th>Описание</th>
                        <th colSpan={2} className="text-center">
                            Действия
                        </th>
                    </tr>
                </thead>

                <tbody>
                    {isLoading && (
                        <tr>
                            <td colSpan={8} className="text-center">
                                <Spinner size="sm" /> Загрузка данных
                            </td>
                        </tr>
                    )}

                    {!isLoading && !error && data.length === 0 && (
                        <tr>
                            <td colSpan={8} className="text-center">
                                Список отелей пуст
                            </td>
                        </tr>
                    )}

                    {!isLoading &&
                        data.map((hotel, index) => (
                            <HotelTableRow
                                key={hotel.id}
                                index={index}
                                hotel={hotel}
                                onEdit={onEdit}
                                onRemove={onRemove}
                            />
                        ))}
                </tbody>
            </Table>
        </>
    );
};