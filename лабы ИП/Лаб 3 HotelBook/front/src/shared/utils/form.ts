export const submitFormDummy = () => {
    return new Promise<void>((resolve, reject) => {
        setTimeout(() => {
            if (Math.random() < 0.4) {
                reject(new Error("500: Ошибка на сервере"));
            } else {
                resolve();
            }
        }, 1500);
    });
};
