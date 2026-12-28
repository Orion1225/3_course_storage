import type { BaseEntity, DraftEntity } from "@/shared/types";

interface HotelFields {
    name: string;
    address: string;
    city: string;
    rating: number;
    description: string;
    image: string;
}

export interface Hotel extends HotelFields, BaseEntity {}

export interface HotelEntry extends Partial<HotelFields>, DraftEntity {}