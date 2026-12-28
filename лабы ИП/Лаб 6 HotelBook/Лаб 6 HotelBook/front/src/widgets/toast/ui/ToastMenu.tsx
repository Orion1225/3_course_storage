import { useMemo } from "react";
import { Dropdown } from "react-bootstrap";
import { BellFill, BellSlashFill } from "react-bootstrap-icons";

import { useToast, useToasts, type ToastItem } from "@/shared/lib";
import "./style.css";

interface ToastMenuItemProps {
    toast: ToastItem;
    onDelete: (id: string) => void;
}

const ToastMenuItem = ({ toast, onDelete }: ToastMenuItemProps) => {
    return (
        <Dropdown.Item className="toast-menu-item" onClick={() => onDelete(toast.id)} as="button">
            <span className="fw-bold">{toast.date}</span>
            &nbsp;
            <span>{toast.text}</span>
        </Dropdown.Item>
    );
};

export const ToastMenu = () => {
    const toasts = useToasts();
    const { deleteToast, deleteAllToasts } = useToast();

    const hiddenToasts = useMemo(() => {
        return toasts.filter((toast) => !toast.show);
    }, [toasts]);
    const isEmpty = hiddenToasts.length === 0;
    const icon = isEmpty ? <BellSlashFill /> : <BellFill />;
    const variant = isEmpty ? "secondary" : "primary";

    return (
        <Dropdown>
            <Dropdown.Toggle className="toast-toggle" variant={variant}>
                {icon}
            </Dropdown.Toggle>

            <Dropdown.Menu className="toast-menu" align="end">
                {hiddenToasts.map((toast) => (
                    <ToastMenuItem key={toast.id} toast={toast} onDelete={deleteToast} />
                ))}

                <Dropdown.Item
                    disabled={isEmpty}
                    className="toast-menu-item text-center text-body-tertiary"
                    onClick={deleteAllToasts}
                    as="button"
                >
                    Очистить
                </Dropdown.Item>
            </Dropdown.Menu>
        </Dropdown>
    );
};
