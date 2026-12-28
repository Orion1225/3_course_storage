import { useQueryClient } from "@tanstack/react-query";
import { Dropdown } from "react-bootstrap";
import { PersonFill } from "react-bootstrap-icons";
import { useNavigate } from "react-router-dom";

import { useAuth } from "@/modules/session";

// Имя и роль текущего пользователя + выход
export const UserInfo = () => {
    const { user, logout } = useAuth();
    const queryClient = useQueryClient();
    const navigate = useNavigate();

    if (user === undefined) {
        return;
    }

    const handleLogout = async () => {
        await logout();
        // данные прошлого пользователя не должны остаться в кэше
        queryClient.clear();
        navigate("/login", { replace: true });
    };

    return (
        <Dropdown className="ms-2">
            <Dropdown.Toggle variant="primary">
                <PersonFill className="me-1" />
                {user.login}
                {user.roles && user.roles.length > 0 && (
                    <small className="ms-1">({user.roles.join(", ").toLowerCase()})</small>
                )}
            </Dropdown.Toggle>
            <Dropdown.Menu align="end">
                <Dropdown.Item onClick={handleLogout} as="button" style={{ fontSize: "0.8rem" }}>
                    Выход
                </Dropdown.Item>
            </Dropdown.Menu>
        </Dropdown>
    );
};
