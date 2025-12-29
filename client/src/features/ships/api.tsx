import api from '../../config/axios'
import axios, {AxiosError} from 'axios';

interface ApiErrorResponse{
    error:string;
}

export interface CompanyData {
    companyName: string;
    addressRegional: string;
    addressIsm: string;
    role: string;
    shipType: string;
    personOfContact: string;
    phoneNumber: string;
    email: string;
    username: string;
    password?: string;
    ships_count?: number; 
    metadata_json?: Record<string, unknown>; 
}

export interface BackendCompanyResponse {
    company_name: string;
    regional_address: string;
    ism_address: string;
    role: string;
    type: string;
    contact_person_name: string;
    phone_no: string;
    email: string;
    username: string;
}
export interface Company {
    company_id: string;     
    company_name: string;    
    role: string;
    regional_address: string; 
    ism_address: string;     
    type: string;
    contact_person_name: string; 
    phone_no: string;        
    email: string;
    username: string;     
    password_hash?: string;   
}


export interface Ships {
    ship_id: string;      
    ship_name: string;    
    imo_number: string;   
    flag: string;         
    class: string;        
    owner: string;  
    company_id: string | number;      
    company_name?: string;
    
}

export interface NewShip {
    name: string;
    ImoNumber: string;
    flag: string;
    class: string;
    owner: string;
    validity: string;
    shipType: string; 
    username: string;
    password: string;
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


/**
 * Register a new company (Super Admin only)
 */
export const registerCompany = async (companyData: CompanyData) => {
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
            username: companyData.username,
            password_hash: companyData.password,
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
            username: companyData.username,
        };

        console.log("Sending Payload to Backend:", payload);

        const response = await api.put(`/companies/${id}`, payload);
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

/**
 * Register a new ship (Admin/Super Admin)
 */
export const registerShip = async (shipData: NewShip, companyId?: string) => {
    try {
        
        const payload = {
            ship_name: shipData.name,
            imo_number: shipData.ImoNumber,
            flag: shipData.flag,
            class: shipData.class,
            owner: shipData.owner,
            validity: shipData.validity, 
            ship_type: shipData.shipType, 
            username: shipData.username,
            password_hash: shipData.password,
            company_id: companyId,
        };

        const response = await api.post('/ships', payload); 
        return response.data;
    } catch (error: unknown) {
        if (axios.isAxiosError(error)) {
            
            const axiosError = error as AxiosError<ApiErrorResponse>;

            
            const message = axiosError.response?.data?.error || 'Failed to register ship';
            throw new Error(message);
        }
        if (error instanceof Error) 
        {
            throw new Error(error.message); 
        }
    
    throw new Error('An unexpected error occurred');
    }
};

export const uploadCrewExcel = async(shipId: string, companyId: string, file: File)=>{
    try {
        const formData = new FormData();
        formData.append('file',file);
        formData.append('shipId', shipId);
        formData.append('companyId', companyId);

        const response = await api.post('/users/upload-excel', formData,{
            headers: {
                'Content-Type' : 'multipart/form-data',
            },
        });
        return response.data;
    } catch (error:unknown) {
        if(axios.isAxiosError(error))
        {
            const axiosError = error as AxiosError<ApiErrorResponse>
            const message = axiosError.response?.data?.error || 'Failed to upload the Excel file';
            throw new Error(message);
        }
        if(error instanceof Error)
        {
            throw new Error(error.message);
        }
        throw new Error("An unexpected error occured");
    }
}