import api from "@/config/axios";

export const getRecentTrainingRequestCount = async() =>{
    try {
        const response = await api.get('/incidents/training-requests/recent-count');
        return response.data.count || 0;
    } catch (error) {
        console.error("Failed to fetch recent training request count", error);
        return 0;
    }
}