
import api from "@/config/axios";

// -------------------- Types --------------------
import type {
    
    IncidentList,
    RawIncident,
    
} from "./types";
export interface ShipOption {
    ship_id: number;
    ship_name: string;
}

export interface IncidentPayload {
    ship_id?: number | null;
    visible_to_ship_only?: boolean;
    title: string;
    description: string;
    incident_type: string;
    severity: string | null;
    priority: string | null;
    location_on_ship?: string | null;
    immediate_action?: string | null;
    root_cause?: string | null;
    lesson_learned?: string | null;
    corrective_action?: string | null;
    preventive_action?: string | null;
    status?: string;
    occurred_at: string;
    closed_at?: string | null;
    details: Record<string, unknown>;
}

// -------------------- Ship APIs --------------------

export const fetchShipOptions = async (
    companyId?: string
): Promise<ShipOption[]> => {
    const response = await api.get("/ships/options", {
        params: companyId ? { company_id: companyId } : {},
    });

    return response.data.rows ?? response.data ?? [];
};

// -------------------- Incident APIs --------------------

export const createIncident = async (
    payload: IncidentPayload
) => {
    // The wizard should omit ship_id entirely when reporting by free text.
    const response = await api.post("/incidents", payload);
    return response.data;
};


export const getIncidents = async (): Promise<IncidentList[]> => {
    try {
        const response = await api.get("/incidents");

        const data = response.data;

        const rows = Array.isArray(data)
            ? data
            : Array.isArray(data?.incidents)
                ? data.incidents
                : Array.isArray(data?.rows)
                    ? data.rows
                    : [];

        return rows.map((item: RawIncident) => ({
            ...item,

            incident_id: item.incident_id,
            title: item.title,
            description: item.description,
            incidentType: item.incident_type,
            severity: item.severity,
            status: item.status,
            location: item.location_on_ship,
            reportedAt: item.reported_at,

            training_requested:
                item.training_requested,

            training_request_type:
                item.training_request_type,

            ai_dashboard_data:
                item.ai_dashboard_data,

            // New field
            training_status:
                item.training_status,

        })) as IncidentList[];

    } catch (error) {
        console.error("Failed to fetch incidents:", error);
        throw error;
    }
};


export const getIncidentById = async (id: string) => {
    const response = await api.get(`/incidents/${id}`);
    return response.data;
};

export const updateIncident = async (
    id: string,
    payload: Record<string, unknown>,
) => {
    const response = await api.put(`/incidents/${id}`, payload);
    return response.data;
};


// -------------------- Training APIs --------------------

export const getRequestedTrainings = async () => {
    const response = await api.get("/incidents/training-requests");
    return response.data;
};

export const getRecentTrainingRequestCount = async () => {
    const response = await api.get(
        "/incidents/recent-training-request-count"
    );

    return response.data;
};

export const requestIncidentTraining = async (
    incidentId: string,
    trainingFormats: string[]
) => {
    const response = await api.post(
        `/incidents/${incidentId}/request-training`,
        {
            training_formats: trainingFormats,
        }
    );

    return response.data;
};

// -------------------- Dashboard API --------------------

export const generateDashboard = async (
    params?: Record<string, unknown>
) => {
    const response = await api.get("/incidents/dashboard", {
        params,
    });

    return response.data;
};

// -------------------- Legacy compatibility --------------------

export const postIncident = async (
    data: Record<string, unknown>
) => {
    const response = await api.post("/incidents", data);
    return response.data;
};

export const fillIncidentReport = async (
    incidentId: string | number,
    data: Record<string, unknown>
) => {
    const response = await api.put(
        `/incidents/${incidentId}`,
        data
    );

    return response.data;
};




export const extractIncidentPdf = async (file: File) => {
    const formData = new FormData();
    formData.append("file", file);

    const response = await api.post("ai/extract-incident-pdf", formData, {
        headers: {
            "Content-Type": "multipart/form-data",
        },
    });

    return response.data;
};


// Get training created for an incident
export const getTrainingByIncident = async (
    incidentId: string
) => {
    try {
        const response = await api.get(
            `/incidents/${incidentId}/training`
        );

        return response.data.data;
    } catch (error) {
        console.error("Error fetching training by incident:", error);
        throw error;
    }
};

// Get prefill information for creating training from an incident
export const createTrainingByIncident = async (
    incidentId: string
) => {
    try {
        const response = await api.get(
            `/incidents/${incidentId}/training/prefill`
        );

        return response.data.data;
    } catch (error) {
        console.error("Error fetching incident training prefill:", error);
        throw error;
    }
};

export const deleteIncident = async (
    incidentId: string
) => {
    try {
        const response = await api.delete(
            `/incidents/${incidentId}`
        );

        return response.data;

    } catch (error) {
        console.error("Error deleting incident:", error);
        throw error;
    }
};


export type IncidentTrainingDecision = "Approved" | "Declined";

export interface UpdateIncidentTrainingRequestResponse {
    success: boolean;
    message: string;
    data: {
        id: number | string;
        incident_id: string;
        requested_by: number;
        requested_by_name: string;
        requested_by_username: string | null;
        company_id: string | null;
        role_id: number;
        training_formats: string[];
        status: IncidentTrainingDecision;
        requested_at: string;
        created_at: string;
        updated_at: string;
    };
}

export const updateIncidentTrainingRequestStatus = async (
    requestId: number | string,
    status: IncidentTrainingDecision
): Promise<UpdateIncidentTrainingRequestResponse> => {
    const response =
        await api.patch<UpdateIncidentTrainingRequestResponse>(
            `/api/incidents/training-requests/${encodeURIComponent(
                String(requestId)
            )}/status`,
            {
                status,
            }
        );

    return response.data;
};