export interface BaseEntity {
    id: string | number;
}

export interface DraftEntity {
    id?: string | number;
}

export interface Page<T extends BaseEntity> {
    pages: number;
    items: number;
    data: T[];
}
