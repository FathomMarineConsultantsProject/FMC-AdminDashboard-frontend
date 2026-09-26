import api from "../../config/axios";
import type { GenerateAssessmentPayload, GeneratedAssessmentQuestion, RegenerateQuestionPayload } from "./types";

export const generateAssessmentQuestions = async (payload: GenerateAssessmentPayload): Promise<GeneratedAssessmentQuestion[]> => {
    const response = await api.post<{ questions: GeneratedAssessmentQuestion[] }>('/ai/generate-assessment', payload);
    return response.data.questions;
};

export const regenerateAssessmentQuestion = async (payload: RegenerateQuestionPayload): Promise<GeneratedAssessmentQuestion> => {
    const response = await api.post<{ question: GeneratedAssessmentQuestion }>('/ai/regenerate-assessment-question', payload);
    return response.data.question;
};
import axios from "axios";

import { CreateAssessmentPayload, AssessmentSummary, GetAllResponse, AssessmentQuestionPayload, AssessmentOptionPayload, UpdateAssessmentSettingsPayload, AssessmentDetail, GetAssessmentByIdResponse, AssessmentAttemptResult, GetUserResultsResponse, StartAssessmentResponse, SubmitAssessmentPayload, SubmitAssessmentResponse, GetAssessmentQuestionsResponse, AnalyticsData, AnalyticsResponse,

GetAssessmentAttemptQuestionsResponse,
CheckAssessmentAttemptAnswerResponse,
SubmitAssessmentAttemptResponse } from "./types";

export const createAssessment = async (payload: CreateAssessmentPayload) => {
    try {
        const response = await api.post('/assessments', payload);
        console.log("Assessment Created Successfully:", response.data);
        return response.data;
    } catch (error) {
        if (axios.isAxiosError(error)) {
            console.error("Failed to create assessment", error.response?.data || error.message);
            throw error.response?.data || error;
        }
        console.error("Unexpected error:", error);
        throw error;
    }
}


export const getAllAssessment = async (): Promise<AssessmentSummary[]> => {
    try {
        const response = await api.get<GetAllResponse>('/assessments');
        return response.data.data;
    } catch (error) {
        if (axios.isAxiosError(error)) {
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
        if (axios.isAxiosError(error)) {
            throw error.response?.data || error;
        }
        throw error;
    }
}

//Editing Assessment
export const editBasicInfo = async (id: string, payload: UpdateAssessmentSettingsPayload) => {
    try {
        const response = await api.put(`/assessments/${id}`, payload);
        console.log("Assessment Settings updated: ", response.data);
        return response.data;
    } catch (error) {
        if (axios.isAxiosError(error)) {
            console.error("Failed to update assessment settings", error.response?.data || error.message);
            throw error.response?.data || error;
        }
        throw error;
    }
}

export const updateAssessmentQuestions = async (id: string, questions: AssessmentQuestionPayload[]) => {
    try {
        const response = await api.put(`/assessments/${id}/questions`, { questions });
        console.log("Assessment Questions Updated:", response.data);
        return response.data;
    } catch (error) {
        if (axios.isAxiosError(error)) {
            console.error("Failed to update assessment questions", error.response?.data || error.message);
            throw error.response?.data || error;
        }
        throw error;
    }
}

export const updateQuestionOptions = async (questionId: string, options: AssessmentOptionPayload[]) => {
    try {
        // Your postman body expects { "options": [...] }
        const response = await api.put(`/assessments/questions/${questionId}/options`, { options });
        console.log("Question Options Updated:", response.data);
        return response.data;
    } catch (error) {
        if (axios.isAxiosError(error)) {
            console.error("Failed to update question options", error.response?.data || error.message);
            throw error.response?.data || error;
        }
        throw error;
    }
}

//Delete
//Delete Assessment Option by id
export const deleteAssessmentOption = async (optionId: string) => {
    try {
        const response = await api.delete(`/assessments/options/${optionId}`);
        console.log("Option Deleted Successfully:", response.data);
        return response.data;
    } catch (error) {
        if (axios.isAxiosError(error)) {
            console.error("Failed to delete option", error.response?.data || error.message);
            throw error.response?.data || error;
        }
        throw error;
    }
}

//Delete and individual question bt id
export const deleteAssessmentQuestion = async (questionId: string) => {
    try {
        const response = await api.delete(`/assessments/questions/${questionId}`);
        console.log("Question Deleted Successfully:", response.data);
        return response.data;
    } catch (error) {
        if (axios.isAxiosError(error)) {
            console.error("Failed to delete question", error.response?.data || error.message);
            throw error.response?.data || error;
        }
        throw error;
    }
}

//Delete assessment by ID
export const deleteAssessment = async (assessmentId: string) => {
    try {
        const response = await api.delete(`/assessments/${assessmentId}`);
        console.log("Assessment Deleted Successfully:", response.data);
        return response.data;
    } catch (error) {
        if (axios.isAxiosError(error)) {
            console.error("Failed to delete assessment", error.response?.data || error.message);
            throw error.response?.data || error;
        }
        throw error;
    }
}

//Fetch single Assessment by id
export const getAssessmentById = async (id: string): Promise<AssessmentDetail> => {
    try {
        const response = await api.get<GetAssessmentByIdResponse>(`/assessments/${id}`);
        return response.data.data;
    } catch (error) {
        if (axios.isAxiosError(error)) {
            console.error("Failed to fetch assessment details", error.response?.data || error.message);
            throw error.response?.data || error;
        }
        throw error;
    }
}


export const getResultByUser = async (): Promise<AssessmentAttemptResult[]> => {
    try {
        const response = await api.get<GetUserResultsResponse>('/assessments/results/me');
        return response.data.data;
    } catch (error) {
        if (axios.isAxiosError(error)) {
            console.error("Failed to fetch user results", error.response?.data || error.message);
            throw error.response?.data || error;
        }
        throw error;
    }
}


// Start an assessment 
export const startAssessment = async (assessmentId: string): Promise<StartAssessmentResponse> => {
    try {
        const response = await api.post<StartAssessmentResponse>(`/assessments/${assessmentId}/start`);
        console.log("Assessment started successfully:", response.data.message);
        return response.data;
    } catch (error) {
        if (axios.isAxiosError(error)) {
            console.error("Failed to start assessment", error.response?.data || error.message);
            throw error.response?.data || error;
        }
        throw error;
    }
}

//Submit the completed assessment
export const submitAssessment = async (assessmentId: string, payload: SubmitAssessmentPayload): Promise<SubmitAssessmentResponse> => {
    try {
        const response = await api.post<SubmitAssessmentResponse>(`/assessments/${assessmentId}/submit`, payload);
        console.log("Assessment submitted successfully:", response.data.message);
        return response.data;
    } catch (error) {
        if (axios.isAxiosError(error)) {
            console.error("Failed to submit assessment", error.response?.data || error.message);
            throw error.response?.data || error;
        }
        throw error;
    }
}

// Fetch the clean questions for a candidate to take the test
export const getAssessmentQuestionsForCandidate = async (
    assessmentId: string
) => {
    try {
        const response = await api.get<GetAssessmentQuestionsResponse>(
            `/assessments/${assessmentId}/questions`
        );
        return response.data.data; // Returns { assessment: {...}, questions: [...] }
    } catch (error) {
        if (axios.isAxiosError(error)) {
            console.error("Failed to fetch assessment questions", error.response?.data || error.message);
            throw error.response?.data || error;
        }
        throw error;
    }
}

export const getAssessmentsAnalytics = async (): Promise<AnalyticsData> => {
    try {
        const response = await api.get<AnalyticsResponse>('/assessments/analytics/users');
        return response.data.data;
    } catch (error: unknown) {
        console.error("Failed to fetch analytics:", error);
        if (error instanceof Error) {
            throw error;
        } else if (typeof error === 'object' && error !== null && 'message' in error) {
            throw new Error(String((error as { message: string }).message));
        }
        throw new Error("An unknown error occurred while fetching analytics.");
    }
}

// Add this to your api.ts file
export const getAssignedAssessments = async () => {
    try {
        const response = await api.get('/assessments/assigned');
        // Adjust this depending on how your axios interceptor is set up, 
        // usually it's response.data.data based on your backend controller
        return response.data.data || [];
    } catch (error) {
        console.error("Failed to fetch assigned assessments", error);
        throw error;
    }
};

//----------------------------------------
export const startAssessmentAttempt = async (
    assessmentId: string
) => {
    const url =
        `/assessments/${assessmentId}/attempts/start`;

    try {
        const response = await api.post(url);
        return response.data;
    } catch (error) {
        if (axios.isAxiosError(error)) {
            throw error.response?.data || error;
        }

        throw error;
    }
};


export const getAssessmentAttemptQuestions = async (
    assessmentId: string,
    attemptId: string
): Promise<GetAssessmentAttemptQuestionsResponse['data']> => {
    try {
        const response =
            await api.get<GetAssessmentAttemptQuestionsResponse>(
                `/assessments/${assessmentId}/attempts/${attemptId}/questions`
            );

        return response.data.data;
    } catch (error) {
        if (axios.isAxiosError(error)) {
            throw error.response?.data || error;
        }

        throw error;
    }
};



export const checkAssessmentAttemptAnswer = async (
    assessmentId: string,
    attemptId: string,
    payload: {
        question_id: string;
        selected_option_id?: string;
        selected_option_ids?: string[];
        answer_text?: string;
    }
): Promise<CheckAssessmentAttemptAnswerResponse> => {
    try {
        const response =
            await api.post<CheckAssessmentAttemptAnswerResponse>(
                `/assessments/${assessmentId}/attempts/${attemptId}/answer`,
                payload
            );

        return response.data;
    } catch (error) {
        if (axios.isAxiosError(error)) {
            throw error.response?.data || error;
        }

        throw error;
    }
};
    


export const submitAssessmentAttempt = async (
    assessmentId: string,
    attemptId: string
): Promise<SubmitAssessmentAttemptResponse> => {
    try {
        const response =
            await api.post<SubmitAssessmentAttemptResponse>(
                `/assessments/${assessmentId}/attempts/${attemptId}/submit`
            );

        return response.data;
    } catch (error) {
        if (axios.isAxiosError(error)) {
            throw error.response?.data || error;
        }

        throw error;
    }
};
