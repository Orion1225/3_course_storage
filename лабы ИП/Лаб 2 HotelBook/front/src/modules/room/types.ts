import type { BaseEntity } from "@/shared/types";

export interface Room extends BaseEntity {
    hotelId: string | number;
    type: string;
    capacity: number;
    price: number;
    available: boolean;
    availableCount: number;
    image: string;
}