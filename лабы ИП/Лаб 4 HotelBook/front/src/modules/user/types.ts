import type { BaseEntity, DraftEntity } from "@/shared/types";

interface UserFields {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
}

export interface User extends UserFields, BaseEntity {}

export interface UserEntry extends Partial<UserFields>, DraftEntity {}
