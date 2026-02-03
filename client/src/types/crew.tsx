export interface LogEntry {
    activity_id: string;
    activity_type: string;
    username: string;
    training_type: string | null;
    created_at: string;
}

export interface CrewMember {
    id: string;
    seafarer_id: string;
    name: string;
    rank: string;
    shipName: string; 
    trip: string;
    status: string;
    userId: string;
    password: string;
    embark: string;
    disembark: string;
    hasRecentActivity: boolean;
}

export interface RawUser {
    user_id: string | number;
    seafarer_id: string;
    full_name: string | null;
    rank: string | null;
    trip: number | null;
    status: string | null;
    username: string | null;
    company_id: string | null;
    ship_id: string | null;
    role_id?: number;
    plain_password?: string;
    embarkation_date: string | null;
    disembarkation_date: string | null;
    ship_name?: string;
}

export interface BulkUpdateResponse {
    message: string;
    updatedCount: number;
}

export interface CrewFilterPayload {
    search_term?: string;
    company_id?: string | null;
    ship_id?: string | null;
    rank?: string | null;
    status?: string | null; // "onboard" | "offboard"
}