// src/types/index.ts — Shared TypeScript Type Definitions
// Place types here that are shared across multiple features.
// Feature-specific types should live co-located with their feature.

// ─────────────────────────────────────────────────────────────────────────────
// Utility Types
// ─────────────────────────────────────────────────────────────────────────────

/** Make selected keys optional */
export type PartialBy<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;

/** Make selected keys required */
export type RequiredBy<T, K extends keyof T> = Omit<T, K> & Required<Pick<T, K>>;

/** Enforce at least one key from a type */
export type AtLeastOne<T> = { [K in keyof T]-?: Required<Pick<T, K>> & Partial<Omit<T, K>> }[keyof T];

/** Non-nullable version of a type */
export type NonNullable<T> = T extends null | undefined ? never : T;

// ─────────────────────────────────────────────────────────────────────────────
// Domain Types — Core Entities
// (Add your project's actual entity types here)
// ─────────────────────────────────────────────────────────────────────────────

export type ID = string; // Prefer string IDs (UUID or CUID2) over numbers

export type Timestamps = {
    createdAt: Date;
    updatedAt: Date;
};

/** Base entity all DB records extend */
export type BaseEntity = {
    id: ID;
} & Timestamps;

/** User record */
export type User = BaseEntity & {
    name: string;
    email: string;
    image: string | null;
    role: UserRole;
};

export const USER_ROLES = ['user', 'admin'] as const;
export type UserRole = (typeof USER_ROLES)[number];

// ─────────────────────────────────────────────────────────────────────────────
// API Types
// ─────────────────────────────────────────────────────────────────────────────

/** Standard API response envelope */
export type ApiResponse<T> =
    | { success: true; data: T }
    | { success: false; error: string; code?: string };

/** Paginated API response */
export type PaginatedResponse<T> = {
    items: T[];
    total: number;
    page: number;
    pageSize: number;
    hasMore: boolean;
};

// ─────────────────────────────────────────────────────────────────────────────
// UI Types
// ─────────────────────────────────────────────────────────────────────────────

export type Size = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
export type Variant = 'default' | 'primary' | 'secondary' | 'ghost' | 'destructive';
export type Status = 'idle' | 'loading' | 'success' | 'error';

export type SelectOption<T = string> = {
    label: string;
    value: T;
    disabled?: boolean;
};
