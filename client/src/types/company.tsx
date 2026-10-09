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
    user_id: number;
    user_status?: string | null;
    is_active?: boolean;
    company_name: string;
    role: string;
    regional_address: string;
    ism_address: string;
    type: string;
    contact_person_name: string;
    phone_no: string;
    email: string;
    username: string;
    admin_password?: string;
    updated_at?: string | Date;
}