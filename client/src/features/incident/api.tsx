import api from "@/config/axios";
import { IncidentFormData, IncidentList, RawIncident, IncidentFillSuggestions } from "./types";
import axios from "axios";

export const fillIncidentReport = async (incident_type: string): Promise<IncidentFillSuggestions> => {
    const response = await api.post<{ suggestions: IncidentFillSuggestions }>('/ai/fill-incident-report', { incident_type });
    return response.data.suggestions;
};

export const getIncidents = async():Promise<IncidentList[]>=>{
    try {
        const response = await api.get<RawIncident[]>('/incidents');
        const formattedIncidents: IncidentList[] = response.data.map((item:RawIncident)=>({
            incident_id: item.incident_id,
            title: item.title,
            description: item.description,
            incidentType: item.incident_type,
            severity: item.severity,
            status: item.status,
            location: item.location_on_ship,
            reportedAt: item.reported_at,
            training_requested: item.training_requested,
            training_request_type: item.training_request_type,
            ai_dashboard_data: item.ai_dashboard_data
        }));
        return formattedIncidents;
    } catch (error) {
        if(axios.isAxiosError(error))
        {
            console.error("Failed to create assessment", error.response?.data || error.message);
            throw error.response?.data || error;
        }
        console.error("Unexpected error:", error);
        throw error;
    }
}

export const fetchAllShips = async()=>{
    try {
        const response = await api.get('/ships/');
        return response.data.rows || response.data || [];
    } catch (error) {
        if(error instanceof Error)
        {
            console.log("Fetch Error :",error.message);
            throw error;
        }
        else
        {
            const unexpectedError = new Error("An unexpected error occurred");
            console.error(unexpectedError.message);
            throw unexpectedError;
        }
    }
}

export const fetchShipOptions = async (companyId?: string) =>{
    try {
        const response = await api.get('/ships/options',{
            params: companyId ? {company_id: companyId}:{}
        });
        return response.data.rows || [];
    } catch (error) {
        if(error instanceof Error)
        {
            console.log("Fetch Error :",error.message);
            throw error;
        }
        else
        {
            const unexpectedError = new Error("An unexpected error occurred");
            console.error(unexpectedError.message);
            throw unexpectedError;
        }
    }
}

export const postIncident = async(data: IncidentFormData) => { 
    try {
        const payload = {
            ship_id: data.shipId,
            visible_to_ship_only: true,
            title: data.title,
            description: data.description,
            incident_type: data.type,
            severity: data.severity,
            priority: data.priority,
            location_on_ship: data.location,
            root_cause: data.rootCause,
            immediate_action: data.immediateAction,
            lesson_learned: data.lessonLearned,
            corrective_action: data.correctiveActions,
            preventive_action: data.preventiveActions,
            status: "Reported",
            occurred_at: data.dateOccured 
                ? new Date(data.dateOccured).toISOString() 
                : new Date().toISOString(),
        }

        const response = await api.post('/incidents', payload);
        return response.data;
    } catch (error) {
        if (axios.isAxiosError(error)) {
            console.error("Failed to create incident", error.response?.data || error.message);
            throw error.response?.data || error;
        }
        console.error("Unexpected error:", error);
        throw error;
    }
}

//api to request for training from incident
export const requestIncidentTraining = async (incidentId: string, trainingTypes: string[]) => {
    try {
        const response = await api.post(`/incidents/${incidentId}/request-training`, {
            training_type: trainingTypes
        });
        return response.data;
    } catch (error) {
        if (axios.isAxiosError(error)) {
            console.error("Failed to request training", error.response?.data || error.message);
            throw error.response?.data || error;
        }
        console.error("Unexpected error:", error);
        throw error;
    }
}

export const deleteIncident = async(incidentId:string)=>{
    try {
        const response = await api.delete(`/incidents/${incidentId}`);
        return response.data;
    } catch (error) {
        if (axios.isAxiosError(error)) {
            console.error("Failed to delete incident", error.response?.data || error.message);
            throw error.response?.data || error;
        }
        console.error("Unexpected error:", error);
        throw error;
    }
}

export const generateIncidentDashboard = async (incidentId: string) => {
    try {
        const response = await api.post(`/incidents/${incidentId}/generate-dashboard`); 

        

        return await response.data;
    } catch (error) {
        if (axios.isAxiosError(error)) {
            console.error("Failed to delete incident", error.response?.data || error.message);
            throw error.response?.data || error;
        }
        console.error("Unexpected error:", error);
        throw error;
    }
};

// Get single incident for editing
export const getIncidentById = async (incidentId: string) => {
    try {
        const response = await api.get(`/incidents/${incidentId}`);
        return response.data;
    } catch (error) {
        if (axios.isAxiosError(error)) {
            console.error(
                "Failed to fetch incident",
                error.response?.data || error.message
            );
            throw error.response?.data || error;
        }

        console.error("Unexpected error:", error);
        throw error;
    }
};


// Update incident
export const updateIncident = async (
    incidentId: string,
    data: IncidentFormData
) => {
    try {
        const payload = {
            title: data.title,
            description: data.description,
            incident_type: data.type,
            severity: data.severity,
            priority: data.priority,
            location_on_ship: data.location,
            immediate_action: data.immediateAction,
            root_cause: data.rootCause,
            lesson_learned: data.lessonLearned,
            corrective_action: data.correctiveActions,
            preventive_action: data.preventiveActions,
            occurred_at: data.dateOccured
                ? new Date(data.dateOccured).toISOString()
                : null,
        };

        
        const response = await api.put(
            `/incidents/${incidentId}`,
            payload
        );

        return response.data;
    } catch (error) {
        if (axios.isAxiosError(error)) {
            console.error(
                "Failed to update incident",
                error.response?.data || error.message
            );
            throw error.response?.data || error;
        }

        console.error("Unexpected error:", error);
        throw error;
    }
};