import { useCallback, useEffect, useState } from "react";
import { Button } from "react-bootstrap";
import { PlusCircle } from "react-bootstrap-icons";
import { Link, useNavigate } from "react-router-dom";

import { Pagination } from "@/widgets/pagination";

import { useUsers } from "../hooks/useUsers";
import type { User } from "../types";
import { DeleteUserModal } from "./DeleteUserModal";
import { UsersTable } from "./UsersTable";

export const UsersUI = () => {
    const navigate = useNavigate();
    const [deletingUser, setDeletingUser] = useState<User | null>(null);
    const [page, setPage] = useState(1);

    const { users, pages, isLoading, error, removeUser } = useUsers(page);

    // После удаления последней записи на странице возвращаемся на последнюю существующую
    useEffect(() => {
        if (pages > 0 && page > pages) {
            setPage(pages);
        }
    }, [page, pages]);

    const handleEdit = useCallback(
        (user: User) => {
            navigate(`/users/edit/${user.id}`);
        },
        [navigate]
    );

    const handleRemove = useCallback((user: User) => {
        setDeletingUser(user);
    }, []);

    const handleClose = useCallback(() => {
        setDeletingUser(null);
    }, []);

    const handleDelete = async () => {
        if (!deletingUser) return;

        try {
            await removeUser(deletingUser);
        } catch (error_) {
            console.debug((error_ as Error).message);
        } finally {
            setDeletingUser(null);
        }
    };

    return (
        <div className="my-2">
            <Link className="mb-2 d-block" to={isLoading ? "" : "/users/edit"}>
                <Button disabled={isLoading}>
                    <PlusCircle /> Добавить пользователя
                </Button>
            </Link>

            <UsersTable data={users} isLoading={isLoading} error={error} onEdit={handleEdit} onRemove={handleRemove} />

            <Pagination page={page} total={pages} onChange={setPage} />

            <DeleteUserModal
                show={!!deletingUser}
                userName={deletingUser ? `${deletingUser.lastName} ${deletingUser.firstName}` : ""}
                onClose={handleClose}
                onConfirm={handleDelete}
                isLoading={isLoading}
            />
        </div>
    );
};
