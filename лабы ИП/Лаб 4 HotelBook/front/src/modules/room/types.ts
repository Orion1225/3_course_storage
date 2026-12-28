import type { BaseEntity, DraftEntity } from "@/shared/types";

interface RoomFields {
    hotelId: string | number;
    type: string;
    capacity: number;
    price: number;
    available: boolean;
    availableCount: number;
    image: string;
}

export interface Room extends RoomFields, BaseEntity {}

export interface RoomEntry extends Partial<RoomFields>, DraftEntity {}
