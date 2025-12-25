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