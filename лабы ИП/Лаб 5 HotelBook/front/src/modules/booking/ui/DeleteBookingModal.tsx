import { Button, Modal } from "react-bootstrap";

interface DeleteBookingModalProps {
    show: boolean;
    title: string;
    isLoading?: boolean;
    onClose: () => void;
    onConfirm: () => Promise<void>;
}

export const DeleteBookingModal = ({ show, title, isLoading, onClose, onConfirm }: DeleteBookingModalProps) => {
    return (
        <Modal show={show} onHide={onClose} centered backdrop="static" keyboard={!isLoading}>
            <Modal.Header closeButton={!isLoading}>
                <Modal.Title>Подтверждение удаления</Modal.Title>
            </Modal.Header>

            <Modal.Body>
                Вы уверены, что хотите удалить бронирование <br />
                <strong>{title}</strong>?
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
