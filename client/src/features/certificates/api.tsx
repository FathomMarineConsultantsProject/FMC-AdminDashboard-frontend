import api from "../../config/axios";
import axios from "axios";
import { IssueCertificateData, MyCertificate } from "./types";



export const issueCertificate = async (
    formData: IssueCertificateData
) => {
    const backendType =
        formData.type === "training"
            ? "course"
            : formData.type;

    const payload: Record<string, unknown> = {
        type: backendType,
        certificate_name: formData.certificate_name,
        certificate_description: formData.certificate_description,
        notes: formData.notes,
        issuing_authority: formData.issuing_authority,
    };

    if (backendType === "assessment") {
        payload.assessment_id = formData.course_id;
    } else {
        payload.course_id = parseInt(formData.course_id, 10);
    }

    try {
        const response = await api.post(
            "/certificates/issue",
            payload
        );

        console.log("Success:", response.data);
        return response.data;

    } catch (error) {
        if (axios.isAxiosError(error)) {
            console.error(
                "API call failed:",
                error.response?.data || error.message
            );

            throw error.response?.data || error;
        }

        console.error("Unexpected error:", error);
        throw error;
    }
};

export const getCertificateOptions = async () => {
    try {

        const response = await api.get('/certificates/options');

        console.log("Fetched Options:", response.data);
        return response.data;

    } catch (error) {
        if (axios.isAxiosError(error)) {

            console.error("API call failed:", error.response?.data || error.message);
            throw error.response?.data || error;
        }


        console.error("Unexpected error:", error);
        throw error;
    }
};


export const generateUserCertificate = async (type: string, id: string) => {

    const backendType = type === 'training' ? 'course' : type;

    const idKey = `${backendType}_id`;


    const payload = {
        type: backendType,
        [idKey]: parseInt(id, 10)
    };

    try {
        const response = await api.post('/certificates/generate', payload);

        console.log("Certificate Generated Successfully:", response.data);
        return response.data;

    } catch (error) {
        if (axios.isAxiosError(error)) {
            console.error("Failed to fetch my certificates:", error.response?.data || error.message);
            throw error.response?.data || error;
        }
        console.error("Unexpected error:", error);
        throw error;
    }
};


export const getMyCertificates = async (): Promise<MyCertificate[]> => {
    try {

        const response = await api.get('/certificates/my');

        console.log("Fetched My Certificates:", response.data);
        return response.data;

    } catch (error) {
        if (axios.isAxiosError(error)) {
            console.error("Failed to fetch my certificates:", error.response?.data || error.message);
            throw error.response?.data || error;
        }
        console.error("Unexpected error:", error);
        throw error;
    }
};