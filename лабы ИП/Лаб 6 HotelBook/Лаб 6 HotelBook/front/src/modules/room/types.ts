import type { BaseEntity, DraftEntity } from "@/shared/types";

interface RoomFields {
    hotelId: string | number;
    type: string;
    capacity: number;
    price: number;
    available: boolean;
    availableCount: number;
    image: string;
    // id загруженного изображения (файл в хранилище), null - не загружено
    imageId: number | null;
}

export interface Room extends RoomFields, BaseEntity {}

export interface RoomEntry extends Partial<RoomFields>, DraftEntity {}
