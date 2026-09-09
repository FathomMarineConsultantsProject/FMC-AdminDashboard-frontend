export interface MatrixFilters {
    department?: string;
    category?: string;
    ship_id?: string | number; 
    company_id?: string;
    role_id?: number | null;
}

export interface MatrixRow {
    // Identifiers
    user_id: number;
    company_id: number;
    ship_id: number;
    
    // UI fields (joined from your users table)
    name: string;
    rank: string;
    initials: string;

    // Aggregated Department Totals from DB
    navigation_total_assigned: number;
    navigation_total_completed: number;
    
    deck_total_assigned: number;
    deck_total_completed: number;
    
    engine_total_assigned: number;
    engine_total_completed: number;
    
    galley_total_assigned: number;
    galley_total_completed: number;
    
    shore_total_assigned: number;
    shore_total_completed: number;
    
    safety_total_assigned: number;
    safety_total_completed: number;
    
    environment_total_assigned: number;
    environment_total_completed: number;
    
    human_total_assigned: number;
    human_total_completed: number;
    
    cyber_security_total_assigned: number;
    cyber_security_total_completed: number;
    
    general_induction_total_assigned: number;
    general_induction_total_completed: number;
    
    catering_galley_total_assigned: number;
    catering_galley_total_completed: number;
    
    cargo_total_assigned: number;
    cargo_total_completed: number;
}

export const DEPARTMENT_COLUMNS = [
    { prefix: 'navigation', label: 'Navigation' },
    { prefix: 'deck', label: 'Deck' },
    { prefix: 'engine', label: 'Engine' },
    { prefix: 'galley', label: 'Galley' },
    { prefix: 'shore', label: 'Shore' },
    { prefix: 'safety', label: 'Safety' },
    { prefix: 'environment', label: 'Environment' },
    { prefix: 'human', label: 'Human' },
    { prefix: 'cyber_security', label: 'Cyber Security' },
    { prefix: 'general_induction', label: 'General Induction' },
    { prefix: 'catering_galley', label: 'Catering & Galley' },
    { prefix: 'cargo', label: 'Cargo' }
];


export interface MatrixRow {
    user_id: number;
    company_id: string;
    ship_id: number;
    readiness_score: string | number;
    name: string;
    rank: string;
    // ... include your other total_assigned / total_completed fields here
}

export interface DashboardData {
    total_seafarers: number;
    ready: { count: number; percentage: number };
    conditionally_ready: { count: number };
    not_ready: { count: number };
    competency_gaps: { domain: string; score: number }[];
}

export interface VesselReadiness {
    ship_id: number;
    vessel: string;
    crew: number;
    readiness: string | number;
}

export interface UserClearance {
    user_id: number;
    name: string;
    rank: string;
    vessel: string;
    clearance_status: string;
    compliance_score: number;
    hard_stop_applied: boolean;
}

export interface SeafarerListItem {
    user_id: number;
    name: string;
    rank: string;
    vessel: string;
    compliance_score: number;
    calculated_status: string;
}

// Reusable filter interface for admin/dashboard routes
export interface AdminFilters {
    company_id?: string;
    ship_id?: number | string;
}