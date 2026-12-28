import { memo } from "react";
import { Alert, Button, Spinner, Table } from "react-bootstrap";
import { PencilFill, TrashFill } from "react-bootstrap-icons";

import type { User } from "../types";

interface UserRowProps {
    index: number;
    user: User;
    onEdit: (user: User) => void;
    onRemove: (user: User) => void;
}

const UserTableRow = memo(({ index, user, onEdit, onRemove }: UserRowProps) => {
    const handleEdit = () => onEdit(user);
    const handleRemove = () => onRemove(user);

    return (
        <tr>
            <td>{index + 1}</td>
            <td>{user.lastName}</td>
            <td>{user.firstName}</td>
            <td>{user.email}</td>
            <td>{user.phone}</td>

            <td className="text-center">
                <Button variant="warning" size="sm" onClick={handleEdit}>
                    <PencilFill />
                </Button>
            </td>

            <td className="text-center">
                <Button variant="danger" size="sm" onClick={handleRemove}>
                    <TrashFill />
                </Button>
            </td>
        </tr>
    );
});

UserTableRow.displayName = "UserTableRow";

interface UsersTableProps {
    data: User[];
    isLoading: boolean;
    error: string | null;
    onEdit: (user: User) => void;
    onRemove: (user: User) => void;
}

export const UsersTable = ({ data, isLoading, error, onEdit, onRemove }: UsersTableProps) => {
    return (
        <>
            {error && !isLoading && <Alert variant="danger">{error}</Alert>}

            <Table bordered responsive>
                <thead>
                    <tr>
                        <th style={{ width: "60px" }}>№</th>
                        <th>Фамилия</th>
                        <th>Имя</th>
                        <th>Email</th>
                        <th>Телефон</th>
                        <th colSpan={2} className="text-center">
                            Действия
                        </th>
                    </tr>
                </thead>

                <tbody>
                    {isLoading && (
                        <tr>
                            <td colSpan={7} className="text-center">
                                <Spinner size="sm" /> Загрузка данных
                            </td>
                        </tr>
                    )}

                    {!isLoading && !error && data.length === 0 && (
                        <tr>
                            <td colSpan={7} className="text-center">
                                Список пользователей пуст
                            </td>
                        </tr>
                    )}

                    {!isLoading &&
                        data.map((user, index) => (
                            <UserTableRow key={user.id} index={index} user={user} onEdit={onEdit} onRemove={onRemove} />
                        ))}
                </tbody>
            </Table>
        </>
    );
};
