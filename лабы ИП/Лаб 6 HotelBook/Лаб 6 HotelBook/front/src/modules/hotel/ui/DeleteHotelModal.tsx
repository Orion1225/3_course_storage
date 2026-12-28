import { Button, Modal } from "react-bootstrap";

interface DeleteHotelModalProps {
    show: boolean;
    hotelName: string;
    isLoading?: boolean;
    onClose: () => void;
    onConfirm: () => Promise<void>;
}

export const DeleteHotelModal = ({
    show,
    hotelName,
    isLoading,
    onClose,
    onConfirm,
}: DeleteHotelModalProps) => {
    return (
        <Modal
            show={show}
            onHide={onClose}
            centered
            backdrop="static"
            keyboard={!isLoading}
        >
            <Modal.Header closeButton={!isLoading}>
                <Modal.Title>Подтверждение удаления</Modal.Title>
            </Modal.Header>

            <Modal.Body>
                Вы уверены, что хотите удалить отель <br />
                <strong>{hotelName}</strong>?
            </Modal.Body>

            <Modal.Footer>
                <Button
                    variant="secondary"
                    onClick={onClose}
                    disabled={isLoading}
                >
                    Отмена
                </Button>

                <Button
                    variant="danger"
                    onClick={onConfirm}
                    disabled={isLoading}
                >
                    {isLoading ? "Удаление..." : "Удалить"}
                </Button>
            </Modal.Footer>
        </Modal>
    );
};