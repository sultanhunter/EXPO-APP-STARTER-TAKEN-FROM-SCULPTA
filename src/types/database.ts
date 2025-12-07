// Shared database-related types

export interface DatabaseResponse<T = any> {
    data: T | null;
    error: string | null;
    success: boolean;
}
