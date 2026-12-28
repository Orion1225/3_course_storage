import type { BaseEntity, DraftEntity } from "@/shared/types";

interface HotelFields {
    name: string;
    address: string;
    city: string;
    rating: number;
    description: string;
    image: string;
    // id загруженного изображения (файл в хранилище), null - не загружено
    imageId: number | null;
}

export interface Hotel extends HotelFields, BaseEntity {}

// Условия отбора отелей (даты в формате ISO гггг-мм-дд, как в <input type="date">)
export interface HotelFilters {
    city?: string;
    minRating?: number;
    checkIn?: string;
    checkOut?: string;
    guests?: number;
}

export interface HotelEntry extends Partial<HotelFields>, DraftEntity {}