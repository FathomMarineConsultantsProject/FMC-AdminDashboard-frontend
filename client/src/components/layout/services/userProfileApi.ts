import api from "@/config/axios";

// =====================================================
// TYPES
// =====================================================

export interface PersonalInformation {
    user_id: number;
    full_name: string | null;
    username: string | null;
    email: string | null;
    nationality: string | null;
}

export interface ProfessionalInformation {
    seafarer_id: string | null;
    company_name: string | null;
    ship_name: string | null;
    ship_type: string | null;
    rank: string | null;
    role_id: number;
    role_name: string;
    status: string | null;
}

export interface LearningSummary {
    courses_completed: number;
    e_modules_completed: number;
    certificates_earned: number;
    sea_miles: number;
}

export interface UserProfile {
    personal_information: PersonalInformation;
    professional_information: ProfessionalInformation;
    learning_summary: LearningSummary;
}

interface UserProfileResponse {
    success: boolean;
    message: string;
    data: UserProfile;
}

// =====================================================
// GET LOGGED-IN USER PROFILE
// =====================================================

export const getMyProfile = async (
    signal?: AbortSignal
): Promise<UserProfile> => {
    const response = await api.get<UserProfileResponse>(
        "/users/me/profile",
        { signal }
    );

    if (!response.data.success) {
        throw new Error(
            response.data.message || "Failed to fetch profile"
        );
    }

    return response.data.data;
};