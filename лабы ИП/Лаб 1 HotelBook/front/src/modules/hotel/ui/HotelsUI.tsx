import { useCallback, useState } from "react";
import { Button } from "react-bootstrap";
import { PlusCircle } from "react-bootstrap-icons";
import { Link, useNavigate } from "react-router-dom";

import { useHotels } from "../hooks/useHotels";
import type { Hotel } from "../types";
import { DeleteHotelModal } from "./DeleteHotelModal";
import { HotelsTable } from "./HotelsTable";

export const HotelsUI = () => {
    const navigate = useNavigate();
    const [deletingHotel, setDeletingHotel] = useState<Hotel | null>(null);

    const {
        hotels,
        isLoading,
        removeHotel,
    } = useHotels();

    const handleEdit = useCallback(
        (hotel: Hotel) => {
            navigate(`/hotels/edit/${hotel.id}`);
        },
        [navigate]
    );

    const handleRemove = useCallback((hotel: Hotel) => {
        setDeletingHotel(hotel);
    }, []);

    const handleClose = useCallback(() => {
        setDeletingHotel(null);
    }, []);

    const handleDelete = async () => {
        if (!deletingHotel) return;

        try {
            await removeHotel(deletingHotel);
        } catch (error_) {
            const err = error_ as Error;
            console.debug(err.message);
        } finally {
            setDeletingHotel(null);
        }
    };

    return (
        <div className="my-2">
            <Link
                className="mb-2 d-block"
                to={isLoading ? "" : "/hotels/edit"}
            >
                <Button disabled={isLoading}>
                    <PlusCircle /> Добавить отель
                </Button>
            </Link>

            <HotelsTable
                data={hotels}
                isLoading={isLoading}
                error={null}
                onEdit={handleEdit}
                onRemove={handleRemove}
            />

            <DeleteHotelModal
                show={!!deletingHotel}
                hotelName={deletingHotel?.name || ""}
                onClose={handleClose}
                onConfirm={handleDelete}
                isLoading={isLoading}
            />
        </div>
    );
};