import { fileUrl } from "@/shared/api";

export const DEFAULT_IMAGE = "/images/banner1.png";

// Откуда брать картинку: загруженный файл (imageId), иначе прежний путь (legacy), иначе заглушка
export const imageSource = (imageId?: string | number | null, legacy?: string, fallback = DEFAULT_IMAGE): string => {
    if (imageId) return fileUrl(imageId);
    return legacy || fallback;
};
