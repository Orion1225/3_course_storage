import { BaseFetch } from "@/shared/api";

import type { FileResource } from "../types";

class FileApi extends BaseFetch {
    private readonly URL = "file";

    async post(formData: FormData): Promise<FileResource> {
        // Content-Type (multipart/form-data с boundary) браузер выставляет сам
        const result = await this.authenticatedFetch(`${this.baseUrl}/${this.URL}`, {
            method: "POST",
            body: formData,
        });
        await this.checkResponse(result);
        return await result.json();
    }
}

const fileApi = new FileApi();

// Загружает изображение на сервер; файл привязывается к отелю или номеру при их сохранении
export const uploadFile = async (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    const data = await fileApi.post(formData);
    console.debug("Upload file resource:", data);
    return data;
};
