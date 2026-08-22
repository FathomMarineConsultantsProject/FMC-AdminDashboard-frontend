import api from "@/config/axios";
export const askFMCNeptune = async (message: string): Promise<string> => {
    try {
        const response = await api.post('/ai/chat', { message });
        return response.data.reply;
    } catch (error) {
        console.error("AI API Error:", error);
        throw new Error("Failed to communicate with the AI server.");
    }
};