import api from "@/config/axios";
const BASE_PATH = "/api/immersive";

// ==========================================
// SCENARIOS API
// ==========================================

export const getScenarios = async () => {
    try {
        const response = await api.get(`${BASE_PATH}/scenarios`);
        return response.data;
    } catch (error) {
        console.error("Error fetching scenarios:", error);
        throw new Error(error.response?.data?.error || "Failed to fetch scenarios");
    }
};

export const createScenario = async (scenarioData) => {
    try {
        const response = await api.post(`${BASE_PATH}/scenarios`, scenarioData);
        return response.data;
    } catch (error) {
        console.error("Error creating scenario:", error);
        throw new Error(error.response?.data?.error || "Failed to create scenario");
    }
};

export const updateScenario = async (id, updateData) => {
    try {
        const response = await api.patch(`${BASE_PATH}/scenarios/${id}`, updateData);
        return response.data;
    } catch (error) {
        console.error("Error updating scenario:", error);
        throw new Error(error.response?.data?.error || "Failed to update scenario");
    }
};

// ==========================================
// EQUIPMENT API
// ==========================================

export const getEquipment = async () => {
    try {
        const response = await api.get(`${BASE_PATH}/equipment`);
        return response.data;
    } catch (error) {
        console.error("Error fetching equipment:", error);
        throw new Error(error.response?.data?.error || "Failed to fetch equipment");
    }
};

export const createEquipment = async (equipmentData) => {
    try {
        const response = await api.post(`${BASE_PATH}/equipment`, equipmentData);
        return response.data;
    } catch (error) {
        console.error("Error creating equipment:", error);
        throw new Error(error.response?.data?.error || "Failed to add equipment");
    }
};

export const updateEquipmentStatus = async (id, status) => {
    try {
        // status should be 'available', 'booked', or 'maintenance'
        const response = await api.patch(`${BASE_PATH}/equipment/${id}/status`, { status });
        return response.data;
    } catch (error) {
        console.error(`Error updating equipment status to ${status}:`, error);
        throw new Error(error.response?.data?.error || "Failed to update equipment status");
    }
};

export const updateEquipmentDetails = async (id, equipmentData) => {
    try {
        const response = await api.patch(`${BASE_PATH}/equipment/${id}`, equipmentData);
        return response.data;
    } catch (error) {
        console.error("Error updating equipment details:", error);
        throw new Error(error.response?.data?.error || "Failed to update equipment details");
    }
};