import type {
    ScormAssignment
} from "../player/types/runtime.types";

// =====================================================
// COURSE SCOPE AND COMPLETION STATUS
// =====================================================

export type CourseScope =
    | "global"
    | "company";

export type CatalogueCompletionStatus =
    | "not_started"
    | "incomplete"
    | "completed";

// =====================================================
// BACKEND AVAILABLE COURSE RESPONSE
// =====================================================

export interface AvailableCourseRecord {

    course_id: string;

    company_id?: string | null;

    title: string;

    description: string | null;

    // Department
    category: string | null;

    learning_objectives?: string[];

    // Target Ranks
    target_audience?: string[];

    // Target Ship Types
    ship_types?: string[];

    language?: string;

    estimated_duration_minutes: number | null;

    cover_asset_id?: string | null;

    cover_url?: string | null;

    course_scope?: CourseScope;

    created_at?: string;

    updated_at?: string;

    can_start: boolean;

    valid?: boolean;

    can_edit?: boolean;

    can_download?: boolean;

    assignment_id?: string | null;

    attempt_id?: string | null;

    completion_status?: CatalogueCompletionStatus;
}

// =====================================================
// NORMALIZED FRONTEND CATALOGUE ITEM
// =====================================================

export interface EModuleCatalogueItem
    extends AvailableCourseRecord {

    // Normalized arrays

    target_audience: string[];

    ship_types: string[];

    cover_url: string | null;

    valid: boolean;

    validity_known?: boolean;

    can_edit: boolean;

    can_download: boolean;
}

// =====================================================
// ACTUAL BACKEND CATALOGUE RESPONSE
// =====================================================

export interface AvailableCoursesResponse {

    success: boolean;

    message: string;

    count?: number;

    data: AvailableCourseRecord[];

    page?: number;

    limit?: number;

    total?: number;

    total_pages?: number;
}

// =====================================================
// NORMALIZED PAGINATED RESPONSE
// =====================================================

export interface CataloguePage {

    success: true;

    message: string;

    data: EModuleCatalogueItem[];

    count?: number;

    page: number;

    limit: number;

    total: number;

    total_pages: number;
}

// =====================================================
// CATALOGUE QUERY PARAMETERS
// =====================================================

export interface CatalogueQuery {

    page?: number;

    limit?: number;

    search?: string;

    category?: string;
}

// =====================================================
// ENROLLMENT REQUEST
// =====================================================

export interface EnrollmentRequest {

    retake?: boolean;
}

// =====================================================
// BACKEND ENROLLMENT DATA
// =====================================================

export interface EnrollmentData {

    assignment: ScormAssignment;

    reused_assignment: boolean;

    is_retake?: boolean;

    previous_assignment_id?: string | null;

    attempt_id?: string | null;

    completion_status?: CatalogueCompletionStatus;
}

// =====================================================
// BACKEND ENROLLMENT RESPONSE
// =====================================================

export interface EnrollmentResponse {

    success: boolean;

    message: string;

    data?: EnrollmentData;
}

// =====================================================
// NORMALIZED FRONTEND ENROLLMENT RESULT
// =====================================================

export interface EnrollmentResult {

    assignment_id: string;

    assignment: ScormAssignment;

    reused_assignment: boolean;

    is_retake: boolean;

    previous_assignment_id: string | null;

    attempt_id?: string | null;

    completion_status?: CatalogueCompletionStatus;
}