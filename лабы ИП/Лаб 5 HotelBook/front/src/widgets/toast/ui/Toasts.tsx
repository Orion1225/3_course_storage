import { memo } from "react";
import { Toast, ToastContainer } from "react-bootstrap";

import { useToast, useToasts, type ToastItem } from "@/shared/lib";

const HIDE_DELAY = 5000;

interface ToastCardProps {
    toast: ToastItem;
    onClose: (id: string) => void;
}

const ToastCard = memo(({ toast, onClose }: ToastCardProps) => {
    const handleClose = () => onClose(toast.id);
    return (
        <Toast
            show={toast.show}
            onClose={handleClose}
            bg={toast.type === "error" ? "danger" : toast.type === "success" ? "success" : "light"}
            className={toast.type && toast.type !== "info" ? "text-white" : ""}
            delay={HIDE_DELAY}
            autohide
        >
            <Toast.Header>
                <strong className="me-auto">{toast.title || "Уведомление"}</strong>
                <small className="text-muted">{toast.date}</small>
            </Toast.Header>
            <Toast.Body>{toast.text}</Toast.Body>
        </Toast>
    );
});
ToastCard.displayName = "ToastCard";

export const Toasts = () => {
    const toasts = useToasts();
    const { hideToast } = useToast();

    return (
        <ToastContainer position="top-end" className="p-2 pt-5">
            {toasts.map((toast) => {
                return <ToastCard key={toast.id} toast={toast} onClose={hideToast} />;
            })}
        </ToastContainer>
    );
};
