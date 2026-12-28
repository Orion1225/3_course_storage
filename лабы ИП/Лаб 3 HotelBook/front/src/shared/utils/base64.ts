export const base64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();

        reader.addEventListener("load", () => {
            const result = reader.result;
            if (typeof result === "string") {
                resolve(result);
            } else {
                reject(new Error("Не удалось прочитать файл как строку"));
            }
        });

        reader.addEventListener("error", () => {
            reject(new Error("Ошибка при чтении файла"));
        });

        reader.addEventListener("abort", () => {
            reject(new Error("Чтение файла было прервано"));
        });

        reader.readAsDataURL(file);
    });
};
