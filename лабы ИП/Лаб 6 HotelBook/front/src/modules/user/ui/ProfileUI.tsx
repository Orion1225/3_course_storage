import { Alert } from "react-bootstrap";

import { useMyGuest } from "../hooks/useMyGuest";
import type { UserEntry } from "../types";
import { UserForm } from "./UserForm";

const EMPTY_PROFILE: UserEntry = { firstName: "", lastName: "", email: "", phone: "" };

// Мой профиль: данные гостя, на которого оформляются бронирования
export const ProfileUI = () => {
    const { guest, isLoading, error, saveGuest } = useMyGuest();

    const handleSave = async (entry: UserEntry) => {
        await saveGuest(entry);
    };

    return (
        <div className="my-2">
            <h1 className="h3 mb-3 text-center">Мой профиль</h1>
            {guest === null && !isLoading && (
                <Alert variant="warning" className="col-md-8 mx-auto">
                    Заполните данные, чтобы оформлять бронирования.
                </Alert>
            )}
            <UserForm data={guest ?? EMPTY_PROFILE} isLoading={isLoading} error={error} onSave={handleSave} />
        </div>
    );
};
