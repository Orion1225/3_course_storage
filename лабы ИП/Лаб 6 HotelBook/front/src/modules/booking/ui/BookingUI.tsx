import { useCallback, useMemo } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";

import { useHotelSearch } from "@/modules/hotel";
import { useAuth } from "@/modules/session";

import { useBooking } from "../hooks/useBooking";
import type { BookingEntry } from "../types";
import { BookingForm } from "./BookingForm";

export const BookingUI = () => {
    const navigate = useNavigate();
    const { bookingId } = useParams();
    const { user } = useAuth();
    const isAdmin = (user?.roles ?? []).some((role) => role.toLowerCase() === "admin");
    const [searchParams] = useSearchParams();
    const { applied } = useHotelSearch();

    const { booking, isLoading, saveBooking } = useBooking(bookingId, !isAdmin);

    const isCreateMode = !bookingId;

    // При создании из карточки номера отель и номер подставляются из адреса (?hotelId=..&roomId=..)
    const presetHotelId = searchParams.get("hotelId");
    const presetRoomId = searchParams.get("roomId");
    const data = useMemo<BookingEntry>(() => {
        if (!isCreateMode) return booking;
        return {
            ...booking,
            hotelId: presetHotelId ?? booking.hotelId,
            roomId: presetRoomId ?? booking.roomId,
            // Если номер выбран в карточке отеля, даты и число гостей берутся из условий поиска на главной
            ...(presetRoomId
                ? {
                      checkIn: applied.checkIn ?? booking.checkIn,
                      checkOut: applied.checkOut ?? booking.checkOut,
                      guests: applied.guests ?? booking.guests,
                  }
                : {}),
        };
    }, [isCreateMode, booking, presetHotelId, presetRoomId, applied.checkIn, applied.checkOut, applied.guests]);

    const handleSave = useCallback(
        async (entry: BookingEntry) => {
            const result = await saveBooking(entry);

            if (!isAdmin) {
                // Обычный пользователь после создания или изменения возвращается к своим бронированиям
                navigate("/my-bookings", { replace: true });
            } else if (isCreateMode && result?.id) {
                navigate(`/bookings/edit/${result.id}`, { replace: true });
            }
        },
        [navigate, saveBooking, isCreateMode, isAdmin]
    );

    return <BookingForm key={booking.id || "new"} data={data} isLoading={isLoading} error={null} onSave={handleSave} />;
};
