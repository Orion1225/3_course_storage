import { useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { useUser } from "../hooks/useUser";
import type { UserEntry } from "../types";
import { UserForm } from "./UserForm";

export const UserUI = () => {
    const navigate = useNavigate();
    const { userId } = useParams();

    const { user, isLoading, saveUser } = useUser(userId);

    const isCreateMode = !userId;

    const handleSave = useCallback(
        async (data: UserEntry) => {
            const result = await saveUser(data);

            if (isCreateMode && result?.id) {
                navigate(`/users/edit/${result.id}`, { replace: true });
            }
        },
        [navigate, saveUser, isCreateMode]
    );

    return <UserForm key={user.id || "new"} data={user} isLoading={isLoading} error={null} onSave={handleSave} />;
};
