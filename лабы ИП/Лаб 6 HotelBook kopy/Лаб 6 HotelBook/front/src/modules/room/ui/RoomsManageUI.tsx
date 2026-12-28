import { useCallback, useEffect, useMemo, useState } from "react";
import { Button } from "react-bootstrap";
import { PlusCircle } from "react-bootstrap-icons";
import { Link, useNavigate } from "react-router-dom";

import { useHotels } from "@/modules/hotel";
import { Pagination } from "@/widgets/pagination";

import { useRoomsManage } from "../hooks/useRoomsManage";
import type { Room } from "../types";
import { DeleteRoomModal } from "./DeleteRoomModal";
import { RoomsTable } from "./RoomsTable";

// Страница управления номерами (список + кнопки добавления, редактирования и удаления)
export const RoomsManageUI = () => {
    const navigate = useNavigate();
    const [deletingRoom, setDeletingRoom] = useState<Room | null>(null);
    const [page, setPage] = useState(1);

    const { rooms, pages, isLoading, error, removeRoom } = useRoomsManage(page);

    // После удаления последней записи на странице возвращаемся на последнюю существующую
    useEffect(() => {
        if (pages > 0 && page > pages) {
            setPage(pages);
        }
    }, [page, pages]);
    const { hotels } = useHotels();

    const hotelNames = useMemo(() => new Map(hotels.map((hotel) => [String(hotel.id), hotel.name])), [hotels]);

    const handleEdit = useCallback(
        (room: Room) => {
            navigate(`/rooms/edit/${room.id}`);
        },
        [navigate]
    );

    const handleRemove = useCallback((room: Room) => {
        setDeletingRoom(room);
    }, []);

    const handleClose = useCallback(() => {
        setDeletingRoom(null);
    }, []);

    const handleDelete = async () => {
        if (!deletingRoom) return;

        try {
            await removeRoom(deletingRoom);
        } catch (error_) {
            console.debug((error_ as Error).message);
        } finally {
            setDeletingRoom(null);
        }
    };

    return (
        <div className="my-2">
            <Link className="mb-2 d-block" to={isLoading ? "" : "/rooms/edit"}>
                <Button disabled={isLoading}>
                    <PlusCircle /> Добавить номер
                </Button>
            </Link>

            <RoomsTable
                data={rooms}
                hotelNames={hotelNames}
                isLoading={isLoading}
                error={error}
                onEdit={handleEdit}
                onRemove={handleRemove}
            />

            <Pagination page={page} total={pages} onChange={setPage} />

            <DeleteRoomModal
                show={!!deletingRoom}
                roomName={
                    deletingRoom
                        ? `${deletingRoom.type} (${hotelNames.get(String(deletingRoom.hotelId)) ?? "—"})`
                        : ""
                }
                onClose={handleClose}
                onConfirm={handleDelete}
                isLoading={isLoading}
            />
        </div>
    );
};
