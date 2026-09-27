export interface IncidentList {
    title: string;
    description: string;
    incidentType: string;
    severity: string;
    status: string;
    location: string;
    reportedAt:string;
    ai_dashboard_data?: any | null;
}

export interface RawIncident {
    incident_id: string;
    title: string;
    description: string;
    incident_type: string;
    severity: string;
    status: string;
    location_on_ship: string;
    reported_at: string;
    training_requested?: boolean;
    training_request_type?: string[];
    ai_dashboard_data?: any | null;
}

export interface IncidentFormData {
    title: string;
    type: string;
    severity: string;
    priority: string;
    location: string;
    dateOccured: string;
    description: string;
    immediateAction: string;
    rootCause: string;
    lessonLearned: string;
    correctiveActions: string;
    preventiveActions: string;
    shipId?: number | string;
}

export interface IncidentFillSuggestions {
    title: string;
    severity: string;
    priority: string;
    location_on_ship: string;
    description: string;
    immediate_action: string;
    root_cause: string;
    lesson_learned: string;
    corrective_action: string;
    preventive_action: string;
}


export interface IncidentList {
    incident_id?: string;
    title: string;
    description: string;
    incidentType: string;
    severity: string;
    status: string;
    location: string;
    reportedAt: string;

    priority?: string;
    ship_id?: number | string;
    occurred_at?: string;

    immediate_action?: string;
    root_cause?: string;
    lesson_learned?: string;
    corrective_action?: string;
    preventive_action?: string;

    ai_dashboard_data?: any | null;

    training_requested?: boolean;
    training_request_type?: string[];
}


export interface RawIncident {
    incident_id: string;
    title: string;
    description: string;
    incident_type: string;
    severity: string;
    status: string;
    location_on_ship: string;
    reported_at: string;

    priority?: string;
    ship_id?: number | string;
    occurred_at?: string;

    immediate_action?: string;
    root_cause?: string;
    lesson_learned?: string;
    corrective_action?: string;
    preventive_action?: string;

    training_requested?: boolean;
    training_request_type?: string[];

    ai_dashboard_data?: any | null;
}


export interface IncidentFormData {
    title: string;
    type: string;
    severity: string;
    priority: string;
    location: string;
    dateOccured: string;
    description: string;
    immediateAction: string;
    rootCause: string;
    lessonLearned: string;
    correctiveActions: string;
    preventiveActions: string;
    shipId?: number | string;
}