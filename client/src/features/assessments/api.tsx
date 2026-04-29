import api from "../../config/axios";
import axios from "axios";

import { CreateAssessmentPayload } from "./types";

export const createAssessment = async(payload:CreateAssessmentPayload)=>{
    try {
        const response = await api.post('/assessments', payload);
        console.log("Assessment Created Successfully:", response.data);
        return response.data;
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


