import type { ScormCourse, UUID } from "./course.types";

// =====================================================
// 1. RUNTIME STATUS TYPES
// =====================================================

export type AssignmentType = "individual" | "ship" | "company";
export type AssignmentStatus = "active" | "completed" | "cancelled" | "expired";
export type CompletionStatus = "not_started" | "incomplete" | "completed";
export type SuccessStatus = "unknown" | "passed" | "failed";
export type SessionStatus = "active" | "ended" | "timed_out";

/** PostgreSQL numeric columns may be serialized as strings. */
export type RuntimeNumeric = number | string;

// =====================================================
// 2. TRAINING ASSIGNMENT
// =====================================================

export interface ScormAssignment {
    assignment_id: UUID;
    course_id: UUID;
    user_id: number;
    company_id: UUID | null;
    ship_id: number | null;
    assignment_type: AssignmentType;
    status: AssignmentStatus;
    due_date: string | null;
    completed_at: string | null;
    assigned_at?: string;
    assigned_by?: number | null;
    created_at?: string;
    updated_at?: string;
}

// =====================================================
// 3. TRAINING ATTEMPT AND STORED PROGRESS
// =====================================================

export interface ScormProgressData {
    completed_block_ids: UUID[];
    completed_lesson_ids: UUID[];
    total_required_items?: number;
    total_completed_items?: number;
}

export interface ScormAttempt {
    attempt_id: UUID;
    assignment_id: UUID;
    course_id: UUID;
    user_id: number;
    attempt_number: number;
    completion_status: CompletionStatus;
    success_status: SuccessStatus;
    progress_percentage: RuntimeNumeric;
    score_percentage: RuntimeNumeric | null;
    last_lesson_id: UUID | null;
    last_block_id: UUID | null;
    lesson_location: string | null;
    progress_data: ScormProgressData;
    suspend_data: string | null;
    total_time_seconds: RuntimeNumeric;
    started_at?: string | null;
    completed_at?: string | null;
    last_accessed_at?: string | null;
    created_at?: string;
    updated_at?: string;
}

// =====================================================
// 4. LEARNING SESSION
// =====================================================

export interface ScormSession {
    session_id: UUID;
    attempt_id: UUID;
    status: SessionStatus;
    started_at: string;
    last_heartbeat_at: string;
    ended_at: string | null;
    duration_seconds: RuntimeNumeric;
    exit_reason: string | null;
}

// =====================================================
// 5. CALCULATED TRAINING PROGRESS
// =====================================================

export type PendingItemReason =
    | "assessment_not_passed"
    | "lesson_has_no_content"
    | "knowledge_check_not_passed"
    | "block_not_completed";

export interface PendingItem {
    lesson_id: UUID;
    lesson_title: string;
    block_id?: UUID;
    /** Preserve compatibility with future server reason codes. */
    reason: string;
}

/** Full calculated progress expected by the existing player and local engine. */
export interface ScormProgress {
    progress_percentage: number;
    score_percentage: number | null;
    total_required_items: number;
    total_completed_items: number;
    total_required_assessments: number;
    passed_assessments: number;
    completed_lesson_ids: UUID[];
    pending_items: PendingItem[];
    ready_to_complete: boolean;
    /** Older online API responses omit these IDs. */
    passed_knowledge_check_ids?: UUID[];
}

// =====================================================
// 6. START / RESUME RESPONSES (APIs 40, 41)
// =====================================================

export interface StartAttemptResponse {
    assignment_id: UUID;
    course_id: UUID;
    course_title: string;
    attempt: ScormAttempt;
    session: ScormSession;
    reused_attempt: boolean;
    reused_session: boolean;
    heartbeat_interval_seconds: number;
    session_timeout_seconds: number;
}

export interface ResumeAttemptResponse {
    assignment: ScormAssignment;
    attempt: ScormAttempt;
    session: ScormSession | null;
    course: ScormCourse;
    progress: ScormProgress;
    requires_new_session: boolean;
    heartbeat_interval_seconds: number;
}

// =====================================================
// 7. SAVE PROGRESS (API 42)
// =====================================================

/** The adapter/service supplies session_id. The server calculates scores and completion. */
export interface SaveProgressPayload {
    last_lesson_id?: UUID;
    last_block_id?: UUID | null;
    lesson_location?: string;
    completed_block_ids?: UUID[];
    suspend_data?: string;
}

export interface SaveProgressRequest extends SaveProgressPayload {
    session_id: UUID;
}

export interface SaveProgressResponse {
    attempt: ScormAttempt;
    progress: ScormProgress;
}

// =====================================================
// 8. GENERIC API ENVELOPE
// =====================================================

export interface ApiResponse<T> {
    success: boolean;
    message: string;
    data: T;
}
