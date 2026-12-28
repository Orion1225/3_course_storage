import { Button, Modal } from "react-bootstrap";

interface DeleteUserModalProps {
    show: boolean;
    userName: string;
    isLoading?: boolean;
    onClose: () => void;
    onConfirm: () => Promise<void>;
}

export const DeleteUserModal = ({ show, userName, isLoading, onClose, onConfirm }: DeleteUserModalProps) => {
    return (
        <Modal show={show} onHide={onClose} centered backdrop="static" keyboard={!isLoading}>
            <Modal.Header closeButton={!isLoading}>
                <Modal.Title>Подтверждение удаления</Modal.Title>
            </Modal.Header>

            <Modal.Body>
                Вы уверены, что хотите удалить пользователя <br />
                <strong>{userName}</strong>?
                <div className="text-muted mt-2">Все бронирования этого пользователя тоже будут удалены.</div>
            </Modal.Body>

            <Modal.Footer>
                <Button variant="secondary" onClick={onClose} disabled={isLoading}>
                    Отмена
                </Button>

                <Button variant="danger" onClick={onConfirm} disabled={isLoading}>
                    {isLoading ? "Удаление..." : "Удалить"}
                </Button>
            </Modal.Footer>
        </Modal>
    );
};
