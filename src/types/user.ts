export interface User {
    id: string;
    email: string;
    created_at: string;
    updated_at?: string;
    name?: string;
    age?: number;
    is_anonymous: boolean;
    is_onboarding_done: boolean;
    plan_generation_status?:
        | "initial"
        | "generating"
        | "completed"
        | "failed"
        | null;
    plan_generation_error?: string | null;
    expo_push_token?: string | null;
}
