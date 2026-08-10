import api from "../../config/axios";
import axios from 'axios';

export interface CrewSearchPayload{
    q?: string;
    company_id?: string | null;
    ship_id?: string | null;
    rank?: string | null;
    status?: string | null;
    page: number;
    limit: number;
}

export interface CrewListResponse {
    users: BackendUser[];
    total: number;
    count: number;
    page: number;
    limit:number;
}

export interface BackendUser {
    user_id: string | number;
    seafarer_id: string;
    full_name: string | null;
    rank: string | null;
    status: string | null;
    username: string | null;
    company_id: string | null;
    ship_id: string | null;
    role_id: number;
    trip?: number | null;
    plain_password?: string;
    embarkation_date: string | null;
    disembarkation_date: string | null;
    ship_name?: string; 
    has_recent_activity?: boolean;
}

export interface RecentActivityResponse {
    hasRecent: boolean;       
    minutes: number;          
    since: string;            
    lastOccurredAt: string | null; 
}

export const filterCrewData = async (payload: CrewSearchPayload): Promise<CrewListResponse> => {
    try {
        // Updated URL based on your screenshot
        const response = await api.post('/users/users/search', payload);

        return response.data;
        
    } catch (error: unknown) {
        if (axios.isAxiosError(error)) {
            throw new Error(error.response?.data?.error || "Filtering failed");
        }
        throw new Error("An unexpected error occurred");
    }
};

export const fetchAllCrewData = async()=>{

    try {
        const res = await api.get('/users/')
        console.log('from api file',res);
        return res.data;
    } catch (error:unknown) {
        if(error instanceof Error)
        {
            console.log("Fetch Error:", error.message);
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

export const updateCrew = async (dbId: string, newStatus: string) => {
    try {
        const response = await api.put(`/users/${dbId}`, { status: newStatus });
        return response.data;
    } catch (error:unknown) {
        if(error instanceof Error)
        {
            console.log("Fetch Error:", error.message);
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
export const fetchAllCompanies = async()=>{
    
    try {
        const response = await api.get('/companies/');
        return response.data;
    } catch (error) {
        if(error instanceof Error)
        {
            console.log("Fetch Error:", error.message);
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

export const bulkUpdateCrewStatus = (userIds: string[], uiStatus: string) => {
    // Map UI labels to backend expected values
    const status = uiStatus === "Active" ? "onboard" : "offboard";
    
    // Use PATCH to match your successful Postman test
    return api.patch('/users/bulk-status', { 
        // Force conversion to numbers to satisfy backend validation
        user_ids: userIds.map(id => Number(id)), 
        status: status,
        remove_credentials: false
    }).then(res => res.data);
};


//get companoies for dropdown unpaginated
export const fetchCompanyOptions = async()=>{
    try {
        const response = await api.get('/companies/options');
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

//fetch ship for dropdown unpaginated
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

export const bulkUpdateCrewShip = async (userIds: (string | number)[], shipId: string | number) => {
    try {
        const response = await api.patch('/users/bulk-ship', {
            // Force conversion to numbers to satisfy backend validation, matching your status update logic
            user_ids: userIds.map(id => Number(id)),
            ship_id: Number(shipId)
        });
        return response.data;
    } catch (error: unknown) {
        if (error instanceof Error) {
            console.log("Fetch Error:", error.message);
            throw error;
        } else {
            const unexpectedError = new Error("An unexpected error occurred");
            console.error(unexpectedError.message);
            throw unexpectedError;
        }
    }
};

export const bulkUpdateEmbarkationDates = async (userIds: (string | number)[], embarkationDate: string | null, 
disembarkationDate: string | null) => {
    try {

        const payload = {
            user_ids: userIds,
            embarkation_date: embarkationDate || undefined,
            disembarkation_date: disembarkationDate || undefined
        };
        const response = await api.patch('/users/bulk-embarkation-dates', payload);
        return response.data;
    } catch (error: unknown) {
        if (error instanceof Error) {
            console.log("Fetch Error:", error.message);
            throw error;
        } else {
            const unexpectedError = new Error("An unexpected error occurred");
            console.error(unexpectedError.message);
            throw unexpectedError;
        }
    }
};