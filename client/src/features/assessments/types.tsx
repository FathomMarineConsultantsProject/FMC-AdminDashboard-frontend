export interface AssessmentOptionPayload {
    option_id?: string;
    option_text: string;
    is_correct: boolean;
    option_order: number;
}

export interface GenerateAssessmentPayload {
    title: string;
    description: string;
    assessment_type: 'mcq_single' | 'mcq_multiple' | 'subjective';
    question_count: number;
    difficulty_level: string;
    category?: string;
}

export interface RegenerateQuestionPayload {
    title?: string;
    description?: string;
    assessment_type: 'mcq_single' | 'mcq_multiple' | 'subjective';
    difficulty_level: string;
    category?: string;
    course_id?: string;
    current_question: string;
}

export interface QuestionRegenerateControls {
    available: (id: string) => boolean;
    loading: (id: string) => boolean;
    error: (id: string) => string | undefined;
    run: (id: string) => void;
}

export interface GeneratedAssessmentQuestion {
    question_text: string;
    options?: { option_text: string; is_correct: boolean }[];
}

export interface AssessmentQuestionPayload {
    question_id?: string;
    assessment_id?: string;
    question_text: string;
    question_type: 'mcq_single' | 'mcq_multiple' | 'subjective';
    marks: number;
    question_order: number;
    explanation?: string;
    is_required?: boolean;
    options?: AssessmentOptionPayload[];
}

export interface CreateAssessmentPayload {
    course_id?: string;
    title: string;
    description: string;
    assessment_type: 'mcq_single' | 'mcq_multiple' | 'subjective',
    category: string;
    difficulty_level: string;
    passing_percentage: number;
    duration_minutes?: number;
    instructions: string;
    is_published: boolean;
    allow_multiple_attempts: boolean;
    max_attempts: number | null;
    randomize_questions: boolean;
    show_result_immediately: boolean;
    company_id?: string;
    ship_id?: number;
    questions: AssessmentQuestionPayload[];
}

export interface FormattedQuestion {
    question_text: string;
    question_type: 'mcq_single' | 'mcq_multiple' | 'subjective';
    marks: number;
    question_order: number;
    options?: {
        option_text: string;
        is_correct: boolean;
        option_order: number;
    }[];
}

export interface AssessmentSummary {
    can_take?: boolean;
    linked_course_id?: string | null;
    allow_multiple_attempts?: boolean;
    max_attempts?: number;
    attempt_count?: number;
    is_completed?: boolean;
    attempt_status?: string;
    due_date?: string;
    assessment_id: string; 
    title: string;
    description: string;
    assessment_type: 'mcq_single' | 'mcq_multiple' | 'subjective';
    category: string;
    difficulty_level: string;
    passing_percentage: string; 
    duration_minutes: number;
    total_marks: string;
    is_published: boolean;
    question_count: number;
    created_at: string; 
}

export interface GetAllResponse {
    success: boolean;
    count: number;
    data: AssessmentSummary[];
}

//Interface for editing
export interface UpdateAssessmentSettingsPayload {
    title?: string;
    description?: string;
    passing_percentage?: number;
    duration_minutes?: number;
    instructions?: string;
    is_published?: boolean;
    allow_multiple_attempts?: boolean;
    max_attempts?: number;
    assessment_type?: 'mcq_single' | 'mcq_multiple' | 'subjective';
    category?: string;
    difficulty_level?: string;
    randomize_questions?: boolean;
    show_result_immediately?: boolean;
}



export interface AssessmentOptionDetail {
    option_id: string;
    question_id: string;
    option_text: string;
    option_order: number;
    is_correct: boolean;
}

export interface AssessmentQuestionDetail {
    question_id: string;
    assessment_id: string;
    question_text: string;
    question_type: string;
    marks: string; 
    question_order: number;
    explanation: string;
    is_required: boolean;
    options: AssessmentOptionDetail[];
}

export interface AssessmentDetail extends AssessmentSummary {
    instructions: string;
    allow_multiple_attempts: boolean;
    max_attempts: number;
    randomize_questions: boolean;
    show_result_immediately: boolean;
    company_id?: string;
    ship_id?: number;
    questions: AssessmentQuestionDetail[];
}

export interface GetAssessmentByIdResponse {
    success: boolean;
    data: AssessmentDetail;
}

export interface AssessmentAttemptResult {
    attempt_id: string;
    assessment_id: string;
    user_id: number;
    started_at: string;
    submitted_at: string;
    status: string;
    score_obtained: string;
    percentage: string;
    is_passed: boolean | null; // Can be null if subjective review is pending
    correct_answers_count: number;
    total_questions: number;
    subjective_pending_review: boolean;
    reviewed_by: number | null;
    reviewed_at: string | null;
    attempt_number: number;
    created_at: string;
    updated_at: string;
    title: string;
    assessment_type: string;
    difficulty_level: string;
    passing_percentage: string;
    total_marks: string;
}

export interface GetUserResultsResponse {
    success: boolean;
    count: number;
    data: AssessmentAttemptResult[];
}

export interface AssessmentAttempt {
    attempt_id: string;
    assessment_id: string;
    user_id: number;
    started_at: string;
    submitted_at: string | null;
    status: string; 
    score_obtained: string;
    percentage: string | null;
    is_passed: boolean | null;
    correct_answers_count: number;
    total_questions: number;
    subjective_pending_review: boolean;
    reviewed_by: number | null;
    reviewed_at: string | null;
    attempt_number: number;
    created_at: string;
    updated_at: string;
}

export interface StartAssessmentResponse {
    success: boolean;
    message: string;
    data: AssessmentAttempt;
}


//Answer from the user
export interface SubmitAnswerPayload {
    question_id: string;
    selected_option_ids?: string[];
    selected_option_id?: string;
    answer_text?: string;
}
//Assessment payload sent to backend
export interface SubmitAssessmentPayload {
    attempt_id: string;
    answers: SubmitAnswerPayload[];
}

//the submit response from the backend
export interface SubmitAssessmentResponse {
    success: boolean;
    message: string;
    data: AssessmentAttempt;
}

export interface CandidateOption {
    option_id: string;
    option_text: string;
    option_order: number;
}

// The question wrapper
export interface CandidateQuestion {
    question_id: string;
    question_text: string;
    question_type: 'mcq_single' | 'mcq_multiple' | 'subjective';
    marks: string;
    question_order: number;
    is_required: boolean;
    options: CandidateOption[]; // Will be an empty array [] for subjective
}

// The basic assessment info
export interface CandidateAssessmentInfo {
    assessment_id: string;
    title: string;
    assessment_type: 'mcq_single' | 'mcq_multiple' | 'subjective';
    duration_minutes: number | null;
    instructions: string;
    randomize_questions: boolean;
}

// The full response wrapper
export interface GetAssessmentQuestionsResponse {
    success: boolean;
    data: {
        assessment: CandidateAssessmentInfo;
        questions: CandidateQuestion[];
    }
}

// --- Analytics Overview ---
export interface AnalyticsOverview {
    total_attempts: number;
    total_users: number;
    total_assessments: number;
    average_percentage: string;
    highest_percentage: string;
    lowest_percentage: string;
    passed_count: number;
    failed_count: number;
    pending_review_count: number;
}

// --- Assessment Breakdown ---
export interface AssessmentBreakdown {
    assessment_id: string;
    title: string;
    assessment_type: string;
    category: string;
    total_attempts: number;
    unique_users: number;
    average_percentage: string;
    passed_count: number;
    failed_count: number;
    pending_review_count: number;
}

// --- User Breakdown ---
export interface UserBreakdown {
    user_id: number;
    full_name: string;
    email: string | null;
    role_id: number;
    company_id: number | null;
    ship_id: number | null;
    company_name: string | null;
    ship_name: string | null;
    total_attempts: number;
    average_percentage: string;
    passed_count: number;
    failed_count: number;
    pending_review_count: number;
}

// --- Full Analytics Response ---
export interface AnalyticsData {
    overview: AnalyticsOverview;
    assessment_breakdown: AssessmentBreakdown[];
    user_breakdown: UserBreakdown[];
}

export interface AnalyticsResponse {
    success: boolean;
    data: AnalyticsData;
}

export interface RawAssessmentResult {
    id?: string;
    title: string;
    assessment_type: string;
    percentage: string | number;
    is_passed: boolean | null;
    updated_at: string | Date;
}


export interface AssessmentAttemptQuestion {
    attempt_question_id: string;
    question_id: string;
    question_text: string;
    question_type: 'mcq_single' | 'mcq_multiple' | 'subjective';
    marks: string;
    question_order: number;
    is_required: boolean;
    options: CandidateOption[];
}

export interface StartAssessmentAttemptResponse {
    success: boolean;
    message: string;
    data: {
        attempt_id: string;
        assessment_id: string;
        status: string;
        attempt_number: number;
        started_at: string;
    };
}


export interface AssessmentAttemptInfo {
    attempt_id: string;
    assessment_id: string;
    user_id: number;
    status: string;
    total_questions: number;
    attempt_number: number;

    title: string;

    assessment_type:
        | 'mcq_single'
        | 'mcq_multiple'
        | 'subjective';

    duration_minutes: number | null;
    instructions: string;
}

export interface GetAssessmentAttemptQuestionsResponse {
    success: boolean;

    data: {
        attempt: AssessmentAttemptInfo;
        questions: AssessmentAttemptQuestion[];
    };
}

export interface CheckAssessmentAttemptAnswerResponse {
    success: boolean;

    data: {
        question_id: string;

        is_correct: boolean | null;

        marks_awarded: number;

        correct_option_id: string | null;

        correct_option_text: string | null;

        correct_option_ids: string[];

        correct_options: {
            option_id: string;
            option_text: string;
        }[];

        explanation: string | null;

        status: string;
    };
}

export interface SubmitAssessmentAttemptResponse {
    success: boolean;
    message: string;
    data: AssessmentAttempt;
}
