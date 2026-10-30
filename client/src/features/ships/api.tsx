import api from '../../config/axios'
import axios, { AxiosError } from 'axios';
import { CompanyData, BackendCompanyResponse, Company } from '@/types/company';
import { Ships, NewShip } from '@/types/ship';
import { ApiErrorResponse } from '@/types/api';

export interface BulkEmailUpdate {
    user_id: number;
    email: string | null;
}

export interface IndividualCredentialResult {
    user_id: number;
    full_name: string;
    email?: string;
    status: "sent" | "skipped" | "failed";
    reason?: string;
}

export interface IndividualCredentialResponse {
    message: string;
    requested_count: number;
    sent_count: number;
    skipped_count: number;
    failed_count: number;
    results: IndividualCredentialResult[];
}
interface ShipPaginationResponse {
    rows: Ships[];
    total: number;
    page: number;
    limit: number;
}
export interface CompanyListResponse {
    rows: Company[];
    total: number;
    page: number;
    limit: number;
}
export const fetchCompanyById = async (id: string): Promise<BackendCompanyResponse> => {
    try {
        const response = await api.get<BackendCompanyResponse>(`/companies/${id}`);
        return response.data;
    } catch (error: unknown) {
        if (axios.isAxiosError(error)) {
            const message = error.response?.data?.error || 'Failed to fetch company details';
            throw new Error(message);
        }
        throw new Error('An unexpected error occurred');
    }
};
//Fetch all companies via pagination
export const fetchAllCompaniesPagination = async (
    page: number = 1,
    limit: number = 50,
    search: string = ''
): Promise<CompanyListResponse> => {
    try {
        const response = await api.get<CompanyListResponse>('/companies', {
            params: {
                page,
                limit,
                q: search
            }
        });
        return response.data;
    } catch (error: unknown) {
        if (axios.isAxiosError(error)) {
            throw new Error(error.response?.data?.error || "Failed to fetch companies");
        }
        throw new Error("An unexpected error occurred");
    }
};

/**
 * Register a new company (Super Admin only)
 */
export const registerCompany = async (companyData: CompanyData) => {
    try {
        const payload = {
            company_name: companyData.companyName,
            regional_address: companyData.addressRegional,
            ism_address: companyData.addressIsm,
            role: companyData.role,
            type: companyData.shipType,
            contact_person_name: companyData.personOfContact,
            phone_no: companyData.phoneNumber,
            email: companyData.email,
            username: companyData.username,
            password: companyData.password,
            ships_count: 0,
            metadata_json: {}
        };

        const response = await api.post('/companies', payload);
        return response.data;
    } catch (error: unknown) {
        if (axios.isAxiosError(error)) {
            const message = error.response?.data?.error || 'Failed to register company';
            throw new Error(message);
        }
        throw new Error('An unexpected error occurred');
    }
};

/**
 * Update existing company details
 */
export const editCompany = async (id: string, companyData: CompanyData) => {
    try {
        // Map frontend camelCase to backend snake_case
        const payload = {
            company_name: companyData.companyName,
            regional_address: companyData.addressRegional,
            ism_address: companyData.addressIsm,
            role: companyData.role,
            type: companyData.shipType,
            contact_person_name: companyData.personOfContact,
            phone_no: companyData.phoneNumber,
            email: companyData.email,
            
            ...(companyData.username && { username: companyData.username }),
            
            ...(companyData.password && { password: companyData.password }) 
        };

        console.log("Sending Payload to Backend:", payload);

        const response = await api.patch(`/companies/edit/${id}`, payload);
        return response.data;
    } catch (error: unknown) {
        if (axios.isAxiosError(error)) {
            const message = error.response?.data?.error || 'Failed to update the company';
            throw new Error(message);
        }
        throw new Error('An unexpected error occurred');
    }
};

//Fetch all companies from the database
export const fetchAllCompanies = async (): Promise<Company[]> => {
    try {
        const response = await api.get('/companies');

        return response.data;
    } catch (error: unknown) {
        if (axios.isAxiosError(error)) {
            const message = error.response?.data?.error || 'Failed to load companies';
            throw new Error(message);
        }
        throw new Error('An unexpected error occurred while fetching companies');
    }
};

//  fetchAllShips
export const fetchAllShips = async (companyId?: string): Promise<Ships[]> => {
    try {

        const url = companyId ? `/ships?company_id=${companyId}` : '/ships';
        const response = await api.get(url);
        return response.data;
    } catch (error) {
        if (axios.isAxiosError(error)) {
            const message = error.response?.data?.error || 'Failed to load ships';
            throw new Error(message);
        }
        throw new Error('An unexpected error occurred while fetching ships');
    }
}


export const registerShip = async (shipData: NewShip, companyId?: string) => {
    try {
        const payload = {
            ship_name: shipData.name,         // Backend expects ship_name
            imo_number: shipData.ImoNumber,
            flag: shipData.flag,
            class: shipData.class,
            owner: shipData.owner,
            validity: shipData.validity,
            ship_type: shipData.shipType,
            company_id: companyId,           // Passed as the UUID string from your URL
        };

        const response = await api.post('/ships', payload);
        return response.data;
    } catch (error: unknown) {
        if (axios.isAxiosError(error)) {
            const axiosError = error as AxiosError<ApiErrorResponse>;
            const message = axiosError.response?.data?.error || 'Failed to register ship';
            throw new Error(message);
        }
        throw new Error('An unexpected error occurred');
    }
};

export const uploadCrewExcel = async (shipId: string, companyId: string, file: File) => {
    try {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('ship_id', shipId);
        formData.append('company_id', companyId);

        const response = await api.post('/users/import', formData);
        return response.data;
    } catch (error: unknown) {
        if (axios.isAxiosError(error)) {
            const axiosError = error as AxiosError<ApiErrorResponse>
            const message = axiosError.response?.data?.error || 'Failed to upload the Excel file';
            throw new Error(message);
        }
        if (error instanceof Error) {
            throw new Error(error.message);
        }
        throw new Error("An unexpected error occured");
    }
}



/**
 * Update an existing ship's details
 * Matches Backend Controller destructuring
 */
export const editShip = async (shipId: string, shipData: NewShip) => {
    try {
        const payload = {
            ship_name: shipData.name,
            imo_number: shipData.ImoNumber,
            flag: shipData.flag,
            class: shipData.class,
            owner: shipData.owner,
            validity: shipData.validity === '' ? null : shipData.validity,
            ship_type: shipData.shipType,
            company_id: shipData.companyId,
        };

        const response = await api.put(`/ships/${shipId}`, payload);
        return response.data;
    } catch (error: unknown) {
        if (axios.isAxiosError(error)) {
            const message = error.response?.data?.error || 'Failed to update ship';
            throw new Error(message);
        }
        throw new Error('An unexpected error occurred');
    }
};

/**
 * Delete a ship from the fleet
 */
export const deleteShip = async (shipId: string) => {
    try {
        const response = await api.delete(`/ships/${shipId}`);
        return response.data;
    } catch (error: unknown) {
        if (axios.isAxiosError(error)) {
            const message = error.response?.data?.error || 'Failed to delete ship';
            throw new Error(message);
        }
        throw new Error('An unexpected error occurred');
    }
};

export const fetchShipById = async (shipId: string): Promise<Ships> => {
    try {
        const response = await api.get(`/ships/${shipId}`);
        return response.data;
    } catch (error: unknown) {
        if (axios.isAxiosError(error)) {
            const message = error.response?.data?.error || 'Failed to fetch ship details';
            throw new Error(message);
        }
        throw new Error('An unexpected error occurred');
    }
};

export const fetchCrewByShip = async (shipId: string) => {
    try {
        const response = await api.get(`/users/users/by-ship/${shipId}`);
        return response.data.users || [];
    } catch (error) {
        console.error("Error fetching crew by ship:", error);
        throw error;
    }
}

export const sendCrewCredentials = async (id: string, email: string) => {

    try {
        const payload = {
            user_id: Number(id),
            email: email
        };
        const response = await api.post('/api/users/send-credentials', payload);
        return response.data;
    } catch (error: unknown) {
        if (axios.isAxiosError(error)) {
            // Extract error message from backend response if available
            const message = error.response?.data?.error || error.response?.data?.message || 'Failed to send credentials';
            throw new Error(message);
        }
        throw new Error('An unexpected error occurred while sending credentials');
    }
}

export const sendBulkCrewCredentialsToSingleUser = async (userIds: string[], email: string) => {

    try {
        const payload = {
            user_ids: userIds.map(id => Number(id)),
            email: email
        }
        const response = await api.post('api/users/send-credentials/bulk', payload);
        return response.data;
    } catch (error: unknown) {
        if (axios.isAxiosError(error)) {
            const message = error.response?.data?.error || 'Failed to send bulk credentials';
            throw new Error(message);
        }
        throw new Error('An unexpected error occurred');
    }
}

export const fetchAllShipsPagination = async (
    companyId: string,
    page: number = 1,
    limit: number = 10,
    search: string = ''
): Promise<ShipPaginationResponse> => {
    const response = await api.get(`/ships?company_id=${companyId}&page=${page}&limit=${limit}&q=${search}`);
    return response.data;
};

export const regenerateUserPassword = async(userId: string) =>{
    try {
        const response = await api.put(`/auth/admin/users/${userId}/password`);
        return response.data;
    } catch (error: unknown) {
        if (axios.isAxiosError(error)) {
            const message = error.response?.data?.error || 'Failed to regenerate password';
            throw new Error(message);
        }
        throw new Error('An unexpected error occurred');
    }
}



export const createUser = async (userData: any) => {
    try {
        // Clean up empty strings to null before sending to the backend
        const cleanedData = Object.fromEntries(
            Object.entries(userData).map(([key, value]) => [key, value === '' ? null : value])

            );

        const response = await api.post('/users', cleanedData);
        return response.data;
    } catch (error: unknown) {
        if (axios.isAxiosError(error)) {
            console.error("Failed to create user:", error.response?.data || error.message);
            throw new Error(error.response?.data?.error || "Failed to create user. Please try again.");
        }
        throw new Error("An unexpected error occurred while creating the user.");
    }
};


//send bulk credentials to multiple users

export const sendBulkCrewCredentials = async (
    userIds: string[],
    emails: string[]
) => {
    try {
        const response = await api.post(
            "/api/users/send-credentials/multiple",
            {
                user_ids: userIds,
                emails: emails,
            }
        );

        return response.data;

    } catch (error) {
        console.error(
            "sendBulkCrewCredentials error:",
            error
        );

        if (axios.isAxiosError(error)) {
            throw new Error(
                error.response?.data?.error ||
                error.message ||
                "Failed to send bulk credentials."
            );
        }

        if (error instanceof Error) {
            throw error;
        }

        throw new Error(
            "Failed to send bulk credentials."
        );
    }
};




// ==========================================
// 1. BULK UPDATE CREW EMAIL ADDRESSES
// PATCH /users/bulk-email
// ==========================================

export const bulkUpdateUserEmails = async (
    updates: BulkEmailUpdate[]
) => {
    try {
        const response = await api.patch("/users/users/bulk-email", {
            updates,
        });

        return response.data;
    } catch (error: unknown) {
        if (axios.isAxiosError(error)) {
            throw new Error(
                error.response?.data?.error ||
                error.message ||
                "Failed to update crew email addresses."
            );
        }

        throw error;
    }
};

// ==========================================
// 2. SEND INDIVIDUAL CREW CREDENTIALS
// POST /users/send-credentials/individual
// ==========================================

export const sendCredentialsIndividually = async (
    userIds: number[]
): Promise<IndividualCredentialResponse> => {
    try {
        const response = await api.post(
            "/api/users/send-credentials/individual",
            {
                user_ids: userIds,
            }
        );

        return response.data;
    } catch (error: unknown) {
        if (axios.isAxiosError(error)) {
            throw new Error(
                error.response?.data?.error ||
                error.message ||
                "Failed to send credential emails."
            );
        }

        throw error;
    }
};