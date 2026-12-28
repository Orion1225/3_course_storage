export const isoToRu = (isoDate?: string): string => {
    if (!isoDate?.includes("-")) return "";
    const [year, month, day] = isoDate.split("-");
    return `${day}.${month}.${year}`;
};

export const ruToIso = (ruDate?: string): string => {
    if (!ruDate?.includes(".")) return "";
    const [day, month, year] = ruDate.split(".");
    return `${year}-${month}-${day}`;
};
