export interface UserCertificate {
    id: string;
    certificateName: string;
    type: string;
    issueDate: string;
    expiryDate: string;
    status:'Active' | 'Expired';
}

export interface IssueCertificateData {
    type: string;
    course_id: string; // It comes from a <select> as a string initially
    certificate_name: string;
    certificate_description: string;
    notes: string;
    issuing_authority: string;
}

export interface MyCertificate {
    certificate_id: string;
    certificate_uid: string;
    certificate_type: string;
    certificate_name: string;
    user_id: number;
    course_id: string | null;
    training_id: string | null;
    assessment_id: string | null;
    full_name_snapshot: string;
    seafarer_id_snapshot: string;
    item_title_snapshot: string;
    completion_date: string;
    issue_date: string;
    expiry_date: string | null;
    status: string;
    computed_status: string; // e.g., "active", "expired"
    issuing_authority: string;
    certificate_description: string | null;
    notes: string | null;
    score: number | string | null; 
    grade: string | null;
}