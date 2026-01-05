import api from "../../config/axios";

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
        return response.data;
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