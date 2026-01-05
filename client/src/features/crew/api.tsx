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
    
    const status = uiStatus === "Active" ? "Onboard" : "Offboard";
    
    return api.put('/users/bulk-status', { 
        user_ids: userIds.map(id => Number(id)), 
        status: status 
    }).then(res => res.data);
};