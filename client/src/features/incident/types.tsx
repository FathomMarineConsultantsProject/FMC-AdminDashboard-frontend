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
    title: string;
    description: string;
    incident_type: string;
    severity: string;
    status: string;
    location_on_ship: string;
    reported_at: string;
}