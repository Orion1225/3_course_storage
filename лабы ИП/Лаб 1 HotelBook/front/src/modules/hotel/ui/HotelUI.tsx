import { useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { useHotel } from "../hooks/useHotel";
import type { HotelEntry } from "../types";
import { HotelForm } from "./HotelForm";

export const HotelUI = () => {
    const navigate = useNavigate();
    const { hotelId } = useParams();

    const {
        hotel,
        isLoading,
        saveHotel,
    } = useHotel(hotelId);

    const isCreateMode = !hotelId;

    const handleSave = useCallback(
        async (data: HotelEntry) => {
            const result = await saveHotel(data);

            if (isCreateMode && result?.id) {
                navigate(`/hotels/edit/${result.id}`, {
                    replace: true,
                });
            }
        },
        [navigate, saveHotel, isCreateMode]
    );

    return (
        <HotelForm
            key={hotel.id || "new"}
            data={hotel}
            isLoading={isLoading}
            error={null}
            onSave={handleSave}
        />
    );
};