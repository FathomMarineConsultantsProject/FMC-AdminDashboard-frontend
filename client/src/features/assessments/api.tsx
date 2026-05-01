import api from "../../config/axios";
import axios from "axios";

import { CreateAssessmentPayload, AssessmentSummary, GetAllResponse} from "./types";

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


export const getAllAssessment = async(): Promise<AssessmentSummary[]>=>{
    try {
        const response = await api.get<GetAllResponse>('/assessments');
        return response.data.data;
    } catch (error) {
        if(axios.isAxiosError(error))
        {
            console.error("Failed to fetch the assessment", error.response?.data || error.message);
            throw error.response?.data || error;
        }
        console.error("Unexpected error", error);
        throw error;
    }
}

export const uploadAssessmentExcel = async (formData: FormData) => {
    try {
        const response = await api.post('/assessments/import-excel', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    } catch (error) {
        if(axios.isAxiosError(error)) {
            throw error.response?.data || error;
        }
        throw error;
    }
}