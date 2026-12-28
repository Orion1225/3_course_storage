import type { BaseEntity } from "@/shared/types";

// Метаданные загруженного файла (ответ POST /file)
export interface FileResource extends BaseEntity {
    name: string;
    path: string;
    type: string;
    size: number;
}
