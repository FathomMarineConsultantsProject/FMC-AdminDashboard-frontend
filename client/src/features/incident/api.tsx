import api from "@/config/axios";
import { IncidentList, RawIncident } from "./types";
import axios from "axios";

export const getIncidents = async():Promise<IncidentList[]>=>{
    try {
        const response = await api.get<RawIncident[]>('/incidents');
        const formattedIncidents: IncidentList[] = response.data.map((item:RawIncident)=>({
            title: item.title,
            description: item.description,
            incidentType: item.incident_type,
            severity: item.severity,
            status: item.status,
            location: item.location_on_ship,
            reportedAt: item.reported_at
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