import { AxiosError } from 'axios';
import api from '../../config/axios';

interface LoginCredentials {
    username: string;
    password: string;
}

// Updated to match backend 'error' key
interface ApiErrorResponse {
    error: string; 
}

export const loginUser = async (credentials: LoginCredentials) => {
    try {
        const response = await api.post('/auth/login', credentials);
        // This returns { access_token, refresh_token, user: { role_id, company_id... } }
        return response.data;
    } catch (error: unknown) {
        const axiosError = error as AxiosError<ApiErrorResponse>;
        
        
        const message = axiosError.response?.data?.error || 'Login failed';
        throw new Error(message);
    }
};