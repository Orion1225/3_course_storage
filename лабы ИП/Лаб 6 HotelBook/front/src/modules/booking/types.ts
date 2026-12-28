import type { BaseEntity, DraftEntity } from "@/shared/types";

export const STATUS_CONFIRMED = "Подтверждено";
export const STATUS_CANCELLED = "Отменено";
export const BOOKING_STATUSES = [STATUS_CONFIRMED, STATUS_CANCELLED];

interface BookingFields {
    userId: string | number;
    hotelId: string | number;
    roomId: string | number;
    checkIn: string;
    checkOut: string;
    guests: number;
    totalPrice: number;
    status: string;
}

// Бронирование как оно хранится на сервере (даты в формате дд.мм.гггг)
export interface Booking extends BookingFields, BaseEntity {}

// Данные формы (даты в формате ISO гггг-мм-дд для <input type="date">)
export interface BookingEntry extends Partial<BookingFields>, DraftEntity {}

// Условия отбора бронирований (даты в формате ISO гггг-мм-дд, как в <input type="date">)
export interface BookingFilters {
    hotelId?: string;
    status?: string;
    dateFrom?: string;
    dateTo?: string;
    guest?: string;
}
