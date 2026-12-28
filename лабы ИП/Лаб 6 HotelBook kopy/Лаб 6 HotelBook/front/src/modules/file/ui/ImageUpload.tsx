import { useRef, useState } from "react";
import { Alert, Button, Form } from "react-bootstrap";

import { fileUrl } from "@/shared/api";

import { uploadFile } from "../api/fileApi";

const MAX_SIZE = 5 * 1024 * 1024; // как spring.servlet.multipart.max-file-size на сервере
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/gif", "image/webp"];

interface ImageUploadProps {
    // id уже загруженного файла (null/undefined - файла нет)
    imageId?: number | null;
    // прежняя картинка (путь), которая показывается, пока файл не загружен
    legacySrc?: string;
    disabled?: boolean;
    onChange: (imageId: number | null) => void;
}

// Выбор изображения: файл сразу загружается на сервер, форма получает только его id
export const ImageUpload = ({ imageId, legacySrc, disabled, onChange }: ImageUploadProps) => {
    const inputRef = useRef<HTMLInputElement | null>(null);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const src = imageId ? fileUrl(imageId) : legacySrc;

    const handleChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        setError(null);
        if (!ALLOWED_TYPES.includes(file.type)) {
            setError("Допустимы изображения JPEG, PNG, GIF и WEBP");
        } else if (file.size > MAX_SIZE) {
            setError("Размер файла не должен превышать 5 МБ");
        } else {
            setUploading(true);
            try {
                const uploaded = await uploadFile(file);
                onChange(Number(uploaded.id));
            } catch (error_) {
                setError((error_ as Error).message);
            } finally {
                setUploading(false);
            }
        }

        // позволяет выбрать тот же файл повторно
        if (inputRef.current) inputRef.current.value = "";
    };

    return (
        <div>
            {src && (
                <img
                    src={src}
                    alt="Изображение"
                    className="mb-2 d-block"
                    style={{ maxWidth: "100%", maxHeight: 200, objectFit: "cover", borderRadius: 8 }}
                />
            )}
            <Form.Control
                type="file"
                accept={ALLOWED_TYPES.join(",")}
                ref={inputRef}
                disabled={disabled || uploading}
                onChange={handleChange}
            />
            {uploading && <Form.Text muted>Загрузка...</Form.Text>}
            {imageId && (
                <Button
                    variant="outline-danger"
                    size="sm"
                    className="mt-2"
                    disabled={disabled || uploading}
                    onClick={() => onChange(null)}
                >
                    Убрать изображение
                </Button>
            )}
            {error && (
                <Alert variant="danger" className="mt-2 mb-0">
                    {error}
                </Alert>
            )}
        </div>
    );
};
