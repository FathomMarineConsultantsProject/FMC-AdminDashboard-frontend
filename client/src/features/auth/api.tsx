import { AxiosError } from 'axios';
import api from '../../config/axios';

interface LoginCredentials{
    username:string;
    password:string;
}

interface ApiErrorResponse{
    message:string;
}

export const loginUser = async(credentials: LoginCredentials)=>
{
    try {
        const response = await api.post('/auth/login',credentials);
        return response.data;
    } catch (error:unknown) {
        const axiosError = error as AxiosError<ApiErrorResponse>;
        
        const message = axiosError.response?.data?.message || 'Login failed';
        throw new Error(message);
    }
    
};