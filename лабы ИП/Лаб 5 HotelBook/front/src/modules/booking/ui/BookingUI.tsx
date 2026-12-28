import { useCallback, useMemo } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";

import { useBooking } from "../hooks/useBooking";
import type { BookingEntry } from "../types";
import { BookingForm } from "./BookingForm";

export const BookingUI = () => {
    const navigate = useNavigate();
    const { bookingId } = useParams();
    const [searchParams] = useSearchParams();

    const { booking, isLoading, saveBooking } = useBooking(bookingId);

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
        };
    }, [isCreateMode, booking, presetHotelId, presetRoomId]);

    const handleSave = useCallback(
        async (entry: BookingEntry) => {
            const result = await saveBooking(entry);

            if (isCreateMode && result?.id) {
                navigate(`/bookings/edit/${result.id}`, { replace: true });
            }
        },
        [navigate, saveBooking, isCreateMode]
    );

    return <BookingForm key={booking.id || "new"} data={data} isLoading={isLoading} error={null} onSave={handleSave} />;
};
