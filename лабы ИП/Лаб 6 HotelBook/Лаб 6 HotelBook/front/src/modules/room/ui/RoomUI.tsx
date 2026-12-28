import { useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { useRoom } from "../hooks/useRoom";
import type { RoomEntry } from "../types";
import { RoomForm } from "./RoomForm";

export const RoomUI = () => {
    const navigate = useNavigate();
    const { roomId } = useParams();

    const { room, isLoading, saveRoom } = useRoom(roomId);

    const isCreateMode = !roomId;

    const handleSave = useCallback(
        async (data: RoomEntry) => {
            const result = await saveRoom(data);

            if (isCreateMode && result?.id) {
                navigate(`/rooms/edit/${result.id}`, { replace: true });
            }
        },
        [navigate, saveRoom, isCreateMode]
    );

    return <RoomForm key={room.id || "new"} data={room} isLoading={isLoading} error={null} onSave={handleSave} />;
};
