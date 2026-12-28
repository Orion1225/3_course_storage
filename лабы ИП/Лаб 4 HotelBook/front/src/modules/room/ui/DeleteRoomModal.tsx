import { Button, Modal } from "react-bootstrap";

interface DeleteRoomModalProps {
    show: boolean;
    roomName: string;
    isLoading?: boolean;
    onClose: () => void;
    onConfirm: () => Promise<void>;
}

export const DeleteRoomModal = ({ show, roomName, isLoading, onClose, onConfirm }: DeleteRoomModalProps) => {
    return (
        <Modal show={show} onHide={onClose} centered backdrop="static" keyboard={!isLoading}>
            <Modal.Header closeButton={!isLoading}>
                <Modal.Title>Подтверждение удаления</Modal.Title>
            </Modal.Header>

            <Modal.Body>
                Вы уверены, что хотите удалить номер <br />
                <strong>{roomName}</strong>?
                <div className="text-muted mt-2">Все бронирования этого номера тоже будут удалены.</div>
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
