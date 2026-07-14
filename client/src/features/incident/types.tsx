export interface IncidentList {
    title: string;
    description: string;
    incidentType: string;
    severity: string;
    status: string;
    location: string;
    reportedAt:string;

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