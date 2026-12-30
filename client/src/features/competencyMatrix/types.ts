export interface MatrixFilters {
    department?: string;
    category?: string;
    ship_id?: string | number; 
    company_id?: string;
    role_id?: number | null;
}

export interface MatrixRow {
    // Identifiers
    user_id: number;
    company_id: number;
    ship_id: number;
    
    // UI fields (joined from your users table)
    name: string;
    rank: string;
    initials: string;

    // Aggregated Department Totals from DB
    navigation_total_assigned: number;
    navigation_total_completed: number;
    
    deck_total_assigned: number;
    deck_total_completed: number;
    
    engine_total_assigned: number;
    engine_total_completed: number;
    
    galley_total_assigned: number;
    galley_total_completed: number;
    
    shore_total_assigned: number;
    shore_total_completed: number;
    
    safety_total_assigned: number;
    safety_total_completed: number;
    
    environment_total_assigned: number;
    environment_total_completed: number;
    
    human_total_assigned: number;
    human_total_completed: number;
    
    cyber_security_total_assigned: number;
    cyber_security_total_completed: number;
    
    general_induction_total_assigned: number;
    general_induction_total_completed: number;
    
    catering_galley_total_assigned: number;
    catering_galley_total_completed: number;
    
    cargo_total_assigned: number;
    cargo_total_completed: number;
}

export const DEPARTMENT_COLUMNS = [
    { prefix: 'navigation', label: 'Navigation' },
    { prefix: 'deck', label: 'Deck' },
    { prefix: 'engine', label: 'Engine' },
    { prefix: 'galley', label: 'Galley' },
    { prefix: 'shore', label: 'Shore' },
    { prefix: 'safety', label: 'Safety' },
    { prefix: 'environment', label: 'Environment' },
    { prefix: 'human', label: 'Human' },
    { prefix: 'cyber_security', label: 'Cyber Security' },
    { prefix: 'general_induction', label: 'General Induction' },
    { prefix: 'catering_galley', label: 'Catering & Galley' },
    { prefix: 'cargo', label: 'Cargo' }
];




export interface DashboardData {
    total_seafarers: number;
    ready: { count: number; percentage: number };
    conditionally_ready: { count: number };
    not_ready: { count: number };
    competency_gaps: { domain: string; score: number }[];
}

export interface VesselReadiness {
    ship_id: number;
    vessel: string;
    crew: number;
    readiness: string | number;
}

export interface UserClearance {
    user_id: number;
    name: string;
    rank: string;
    vessel: string;
    clearance_status: string;
    compliance_score: number;
    hard_stop_applied: boolean;
}

export interface SeafarerListItem {
    user_id: number;
    name: string;
    rank: string;
    vessel: string;
    compliance_score: number;
    calculated_status: string;
}

// Reusable filter interface for admin/dashboard routes
export interface AdminFilters {
    company_id?: string;
    ship_id?: number | string;
}

// ============================================================
// PILLARS AND RANKS
// ============================================================

export type PillarKey =
    | 'learn'
    | 'competency'
    | 'immersive'
    | 'assurance'
    | 'intelligence';

export type PillarStatus =
    | 'met'
    | 'below_target'
    | 'no_results';

export interface PillarDefinition {
    key: PillarKey;
    label: string;
}

export interface PillarMetric {
    key: string;
    label: string;
    value: number | null;
    unit: string;
}

export interface CompetencyPillar extends PillarDefinition {

    value: number | null;

    achieved: number | null;

    required: number;

    previous: number | null;

    change: number | null;

    gap: number | null;

    available: boolean;

    status: PillarStatus;

    note?: string | null;

    metrics: PillarMetric[];

}

export interface PillarShortfall {

    key: PillarKey;

    label: string;

    achieved: number;

    required: number;

    gap: number;

}

export interface PillarsSummary {

    competency_index: number | null;

    required_index: number | null;

    total_pillars: number;

    pillars_measured: number;

    pillars_met: number;

    pillars_below_target: number;

    pillars_without_results: number;

    largest_shortfall: PillarShortfall | null;

    people_with_results: number;

    total_crew: number;

}

export interface PillarsData {

    summary: PillarsSummary;

    pillars: CompetencyPillar[];

    last_month_end: string;

    measures: Record<PillarKey, PillarMetric[]>;

}


// ============================================================
// RANK MATRIX
// ============================================================

export type RankDisplayMode =
    | 'level'
    | 'percent';

export type CompetencyLevel =
    | 1
    | 2
    | 3
    | 4;

export type RankStatus =
    | 'On track'
    | 'Watch'
    | 'Action'
    | null;

export interface CompetencyRankRow {

    key: string;

    name: string;

    rank: string;

    row_type: 'rank' | 'department';

    department: string;

    rank_variants: string[];

    crew: number;

    percentages: Record<
        PillarKey,
        number | null
    >;

    scores: Record<
        PillarKey,
        number | null
    >;

    levels: Record<
        PillarKey,
        CompetencyLevel | null
    >;

    overall_percentage: number | null;

    overall: number | null;

    overallLevel: CompetencyLevel | null;

    status: RankStatus;

}

export interface RankLegend {

    level: CompetencyLevel;

    label: string;

    rule: string;

}

export interface CompetencyRanksData {

    total_crew: number;

    total_ranks: number;

    pillars: PillarDefinition[];

    departments: CompetencyRankRow[];

    ranks: CompetencyRankRow[];

    display_modes: RankDisplayMode[];

    scale: string;

    legend: RankLegend[];

}


// ============================================================
// COMBINED TAB RESPONSE
// ============================================================

export interface PillarsAndRanksData {

    pillars: PillarsData;

    ranks: CompetencyRanksData;

}

export interface CompetencyApiResponse<T> {

    success: boolean;

    message?: string;

    data: T;

}

// ============================================================
// COMMON COMPETENCY TYPES
// ============================================================

export type BigIntId = string | number;

export type UUID = string;

export type DateString = string;

export type DateTimeString = string;


// ============================================================
// PAGINATION
// ============================================================

export interface CompetencyPagination {
    page: number;
    limit: number;
    total?: number;
    total_pages?: number;
    has_more?: boolean;
}

export interface CompetencyPaginatedResponse<T> {
    success: boolean;
    message?: string;
    data: T[];
    pagination: CompetencyPagination;
}


// ============================================================
// COMMON FILTERS
// ============================================================

export interface CompetencyAdminFilters extends AdminFilters {
    excludeTest?: boolean | string;
}

export interface CompetencyListFilters extends CompetencyAdminFilters {
    page?: number;
    limit?: number;
    search?: string;
}


// ============================================================
// READINESS STATUS
// ============================================================

export type ReadinessStatus =
    | 'ready'
    | 'conditionally_ready'
    | 'not_ready'
    | 'unassessed';


// ============================================================
// COMPETENCY CATEGORIES
// ============================================================

export type CompetencyCategory =
    | 'navigation'
    | 'deck'
    | 'engine'
    | 'galley'
    | 'shore'
    | 'safety'
    | 'environment'
    | 'human'
    | 'cyber_security'
    | 'general_induction'
    | 'catering_galley'
    | 'cargo';

export const COMPETENCY_CATEGORIES: {
    value: CompetencyCategory;
    label: string;
}[] = [

    { value: 'navigation', label: 'Navigation' },
    { value: 'deck', label: 'Deck' },
    { value: 'engine', label: 'Engine' },
    { value: 'galley', label: 'Galley' },
    { value: 'shore', label: 'Shore' },
    { value: 'safety', label: 'Safety' },
    { value: 'environment', label: 'Environment' },
    { value: 'human', label: 'Human Resources' },
    { value: 'cyber_security', label: 'Cyber Security' },
    { value: 'general_induction', label: 'General Induction' },
    { value: 'catering_galley', label: 'Catering & Galley' },
    { value: 'cargo', label: 'Cargo' }

];


// ============================================================
// COMMON SEAFARER INFORMATION
// ============================================================

export interface CompetencySeafarer {

    user_id: number;

    seafarer_id?: string | number | null;

    full_name: string;

    rank: string | null;

    company_id: UUID;

    company_name?: string | null;

    ship_id: number | null;

    ship_name?: string | null;

}

// ============================================================
// GAPS AND PLANS
// ============================================================

export type CompetencyGapType =
    | 'training'
    | 'assessment';

export type DevelopmentPlanAction =
    | 'assign_course'
    | 'retake_assessment';

export type DevelopmentPlanStatus =
    | 'open'
    | 'in_progress'
    | 'awaiting_verification'
    | 'completed'
    | 'cancelled';

export type DevelopmentPlanStatusFilter =
    | DevelopmentPlanStatus
    | 'overdue';

export type GapFilter =
    | 'everyone'
    | 'failed_assessment'
    | 'no_plan';


// ============================================================
// DEVELOPMENT PLAN ACTION OPTIONS
// ============================================================

export const DEVELOPMENT_PLAN_ACTIONS: {
    value: DevelopmentPlanAction;
    label: string;
}[] = [

    {
        value: 'assign_course',
        label: 'Assign the course'
    },

    {
        value: 'retake_assessment',
        label: 'Retake the assessment'
    }

];


// ============================================================
// GAPS OVERVIEW KPIs
// ============================================================

export interface GapsOverviewSummary {

    total_crew: number;

    people_with_gaps: number;

    courses_to_finish: number;

    people_with_failed_assessments: number;

    development_plans_open: number;

    overdue_plans: number;

    people_without_plans: number;

}


// ============================================================
// PENDING COURSES BY DEPARTMENT
// ============================================================

export interface PendingCoursesByDepartment {

    department: string | null;

    people: number;

    pending_courses: number;

}


// ============================================================
// UNRESOLVED ASSESSMENTS
// ============================================================

export interface UnresolvedAssessment {

    assessment_id: UUID;

    assessment_title: string;

    people: number;

}


// ============================================================
// GAPS OVERVIEW API DATA
// ============================================================

export interface GapsOverviewData {

    summary: GapsOverviewSummary;

    pending_courses_by_department:
        PendingCoursesByDepartment[];

    unresolved_assessments:
        UnresolvedAssessment[];

}


// ============================================================
// PENDING COURSE GAP
// ============================================================

export interface PendingCourseGap {

    enrollment_id?: BigIntId;

    course_id: BigIntId;

    course_title?: string;

    title?: string;

    department?: string | null;

    enrolled_at?: DateTimeString;

    status?: string;

    completion_status?: string;

    assigned?: boolean;

}


// ============================================================
// FAILED ASSESSMENT GAP
// ============================================================

export interface FailedAssessmentGap {

    assessment_id: UUID;

    assessment_title?: string;

    title?: string;

    attempt_id?: UUID;

    attempt_number?: number;

    percentage?: number | null;

    score?: number | null;

    passing_percentage?: number | null;

    is_passed?: boolean;

    status?: string;

    category?: string | null;

    result_at?: DateTimeString | null;

    submitted_at?: DateTimeString | null;

    reviewed_at?: DateTimeString | null;

}


// ============================================================
// SEAFARER WITH GAPS
// ============================================================

export interface GapSeafarer extends CompetencySeafarer {

    readiness_score?: number | null;

    readiness_status?: ReadinessStatus;

    compliance_score?: number | null;

    clearance_status?: string;

    pending_courses: PendingCourseGap[];

    failed_assessments: FailedAssessmentGap[];

    pending_course_count?: number;

    failed_assessment_count?: number;

    active_plan_count?: number;

    open_plan_count?: number;

    has_active_plan?: boolean;

    active_plans?: DevelopmentPlan[];

}


// ============================================================
// INDIVIDUAL SEAFARER DETAILS
// ============================================================

export interface GapSeafarerDetails extends GapSeafarer {

    development_plans?: DevelopmentPlan[];

}


// ============================================================
// SEAFARER GAP FILTERS
// ============================================================

export interface GapSeafarerFilters extends CompetencyListFilters {

    rank?: string;

    filter?: GapFilter;

}


// ============================================================
// GAP SELECTION OPTIONS
// ============================================================

export interface CompetencyGapOption {

    gap_type: CompetencyGapType;

    label: string;

    course_id?: BigIntId;

    assessment_id?: UUID;

    department?: string | null;

}
// ============================================================
// RESPONSIBLE DESIGNATION OPTIONS
// ============================================================

export const RESPONSIBLE_ROLE_OPTIONS = [

    {
        value: 'Master',
        label: 'Master'
    },

    {
        value: 'Chief Officer',
        label: 'Chief officer'
    },

    {
        value: 'Chief Engineer',
        label: 'Chief engineer'
    },

    {
        value: 'Crewing Manager',
        label: 'Crewing manager'
    },

    {
        value: 'Training Head',
        label: 'Training head'
    }

];

// ============================================================
// RESPONSIBLE USER OPTIONS
// ============================================================

export interface ResponsibleUserOption {

    user_id: number;

    full_name: string;

    rank?: string | null;

    role_id?: number;

    company_id?: UUID;

    ship_id?: number | null;

}


// ============================================================
// DEVELOPMENT PLAN
// ============================================================

export interface DevelopmentPlan {

    plan_id: BigIntId;

    user_id: number;

    company_id: UUID;

    ship_id: number | null;

    gap_type: CompetencyGapType;

    gap_course_id: BigIntId | null;

    gap_assessment_id: UUID | null;

    action_type: DevelopmentPlanAction;

    enrollment_id: BigIntId | null;

    assessment_id: UUID | null;

    // Responsible fields
    responsible_user_id: number | null;

    responsible_role: string | null;

    due_date: DateString;

    note: string | null;

    status: DevelopmentPlanStatus;

    effective_status?: DevelopmentPlanStatus;

    action_completed?: boolean;

    original_gap_open?: boolean;

    is_overdue?: boolean;

    overdue?: boolean;

    created_by: number;

    created_at: DateTimeString;

    updated_at: DateTimeString;

    completed_at: DateTimeString | null;

}


// ============================================================
// DEVELOPMENT PLAN DISPLAY DETAILS
// ============================================================

export interface DevelopmentPlanDetails extends DevelopmentPlan {

    full_name?: string;

    seafarer_id?: string | number | null;

    rank?: string | null;

    company_name?: string | null;

    ship_name?: string | null;

    gap_course_title?: string | null;

    gap_assessment_title?: string | null;

    gap_title?: string | null;

    course_id?: BigIntId | null;

    course_title?: string | null;

    assessment_title?: UUID | string | null;

    action_course_title?: string | null;

    action_assessment_title?: string | null;

    // Responsible display fields
    responsible_name?: string | null;

    responsible_user_name?: string | null;

    created_by_name?: string | null;

    signoff_id?: BigIntId | null;

}


// ============================================================
// ORIGINAL DEVELOPMENT PLAN GAP
// ============================================================

export type DevelopmentPlanGap =

    | {
        gap_type: 'training';
        gap_course_id: BigIntId;
        gap_assessment_id?: never;
    }

    | {
        gap_type: 'assessment';
        gap_assessment_id: UUID;
        gap_course_id?: never;
    };


// ============================================================
// CREATE DEVELOPMENT PLAN COMMON FIELDS
// ============================================================

export interface CreateDevelopmentPlanBase {

    user_id: number;

    responsible_user_id?: number | null;

    responsible_role?: string | null;

    due_date: DateString;

    note?: string | null;

}


// ============================================================
// ASSIGN COURSE PAYLOAD
// ============================================================

export type CreateCourseDevelopmentPlanPayload =

    CreateDevelopmentPlanBase &

    DevelopmentPlanGap & {

        action_type: 'assign_course';

        course_id: BigIntId;

        assessment_id?: never;

    };


// ============================================================
// RETAKE ASSESSMENT PAYLOAD
// ============================================================

export type CreateAssessmentDevelopmentPlanPayload =

    CreateDevelopmentPlanBase & {

        gap_type: 'assessment';

        gap_assessment_id: UUID;

        gap_course_id?: never;

        action_type: 'retake_assessment';

        assessment_id: UUID;

        course_id?: never;

    };


// ============================================================
// CREATE DEVELOPMENT PLAN PAYLOAD
// ============================================================

export type CreateDevelopmentPlanPayload =
    | CreateCourseDevelopmentPlanPayload
    | CreateAssessmentDevelopmentPlanPayload;


// ============================================================
// DEVELOPMENT PLAN ASSIGNMENT RESULT
// ============================================================

export type PlanAssignmentStatus =
    | 'new_assignment'
    | 'existing_assignment'
    | 'upgraded_to_assigned';

export interface DevelopmentPlanAssignment {

    action_type: DevelopmentPlanAction;

    status: PlanAssignmentStatus;

    enrollment_id: BigIntId | null;

    assessment_assignment_id: UUID | null;

}

export interface CreateDevelopmentPlanResult extends DevelopmentPlan {

    assignment: DevelopmentPlanAssignment;

}


// ============================================================
// UPDATE DEVELOPMENT PLAN PAYLOAD
// ============================================================

export interface UpdateDevelopmentPlanPayload {

    status?: Exclude<
        DevelopmentPlanStatus,
        'completed'
    >;

    due_date?: DateString;

    note?: string | null;

}


// ============================================================
// DEVELOPMENT PLAN FILTERS
// ============================================================

export interface DevelopmentPlanFilters
    extends CompetencyListFilters {

    status?: DevelopmentPlanStatusFilter;

    user_id?: number;

}


// ============================================================
// DEVELOPMENT PLAN MODAL STATE
// ============================================================

export interface DevelopmentPlanFormData {

    user_id: number | null;

    selected_gap: CompetencyGapOption | null;

    action_type: DevelopmentPlanAction;

    course_id: BigIntId | null;

    assessment_id: UUID | null;

    responsible_user_id: number | null;

    responsible_role: string;

    due_date: string;

    note: string;

}

// ============================================================
// SIGN-OFFS
// ============================================================

export type SignoffVerificationMethod =
    | 'observed_on_job'
    | 'assessment_review'
    | 'training_review'
    | 'practical_demonstration'
    | 'simulator_session'
    | 'professional_discussion';

export type SignoffReviewInterval =
    | 3
    | 6
    | 12
    | 24;

export type SignoffReviewStatus =
    | 'valid'
    | 'review_due'
    | 'overdue';


// ============================================================
// COMPETENCY LEVEL OPTIONS
// ============================================================

// Reuses your existing CompetencyLevel type

export const COMPETENCY_LEVEL_OPTIONS: {
    value: CompetencyLevel;
    label: string;
}[] = [

    { value: 1, label: '1 · Foundation' },

    { value: 2, label: '2 · Developing' },

    { value: 3, label: '3 · Proficient' },

    { value: 4, label: '4 · Expert' }

];


// ============================================================
// VERIFICATION METHOD OPTIONS
// ============================================================

export const VERIFICATION_METHOD_OPTIONS: {
    value: SignoffVerificationMethod;
    label: string;
}[] = [

    {
        value: 'observed_on_job',
        label: 'Observed on the job'
    },

    {
        value: 'assessment_review',
        label: 'Assessment review'
    },

    {
        value: 'training_review',
        label: 'Training review'
    },

    {
        value: 'practical_demonstration',
        label: 'Practical demonstration'
    },

    {
        value: 'simulator_session',
        label: 'Simulator session'
    },

    {
        value: 'professional_discussion',
        label: 'Professional discussion'
    }

];


// ============================================================
// REVIEW INTERVAL OPTIONS
// ============================================================

export const SIGNOFF_REVIEW_INTERVAL_OPTIONS: {
    value: SignoffReviewInterval;
    label: string;
}[] = [

    { value: 3, label: '3 months' },

    { value: 6, label: '6 months' },

    { value: 12, label: '12 months' },

    { value: 24, label: '24 months' }

];


// ============================================================
// SIGN-OFF OVERVIEW KPIs
// ============================================================

export interface SignoffOverviewData {

    total_crew: number;

    signoffs_recorded: number;

    people_signed_off: number;

    proficient_or_expert: number;

    to_check_again: number;

    overdue: number;

    valid_signoffs: number;

}


// ============================================================
// SEAFARER OPTIONS FOR SIGN-OFF MODAL
// ============================================================

export interface SignoffSeafarer
    extends CompetencySeafarer {

    seafarer_id?: string | number | null;

}


// ============================================================
// SIGN-OFF RECORD
// ============================================================

export interface CompetencySignoff {

    signoff_id: BigIntId;

    user_id: number;

    company_id: UUID;

    ship_id: number | null;

    competency: CompetencyCategory;

    competency_level: CompetencyLevel;

    assessor_name: string;

    verification_method: SignoffVerificationMethod;

    signoff_date: DateString;

    review_interval_months: SignoffReviewInterval;

    next_review_date: DateString;

    plan_id: BigIntId | null;

    created_by: number | null;

    created_at: DateTimeString;

}


// ============================================================
// SIGN-OFF DISPLAY DETAILS
// ============================================================

export interface CompetencySignoffDetails
    extends CompetencySignoff {

    full_name: string;

    seafarer_id?: string | number | null;

    rank: string | null;

    company_name: string | null;

    current_ship_id: number | null;

    ship_name: string | null;

    recorded_ship_name: string | null;

    created_by_name: string | null;

    review_status: SignoffReviewStatus;

}


// ============================================================
// CREATE MANUAL SIGN-OFF PAYLOAD
// ============================================================

export interface CreateSignoffPayload {

    user_id: number;

    competency: CompetencyCategory;

    competency_level: CompetencyLevel;

    assessor_name: string;

    verification_method: SignoffVerificationMethod;

    signoff_date: DateString;

    review_interval_months: SignoffReviewInterval;

}


// ============================================================
// DEVELOPMENT PLAN SIGN-OFF PAYLOAD
// ============================================================

export type DevelopmentPlanSignoffPayload = Omit<

    CreateSignoffPayload,

    'user_id'

>;


// ============================================================
// DEVELOPMENT PLAN SIGN-OFF RESPONSE DATA
// ============================================================

export interface DevelopmentPlanSignoffResult {

    signoff: CompetencySignoff;

    development_plan: DevelopmentPlan;

}


// ============================================================
// SIGN-OFF FILTERS
// ============================================================

export interface SignoffFilters
    extends CompetencyListFilters {

    user_id?: number;

    competency?: CompetencyCategory;

    competency_level?: CompetencyLevel;

    review_status?: SignoffReviewStatus;

    latest_only?: boolean;

}


// ============================================================
// SIGN-OFF SEAFARER SEARCH FILTERS
// ============================================================

export interface SignoffSeafarerFilters
    extends CompetencyListFilters {

}


// ============================================================
// SIGN-OFF MODAL STATE
// ============================================================

export interface SignoffFormData {

    user_id: number | null;

    competency: CompetencyCategory;

    competency_level: CompetencyLevel;

    assessor_name: string;

    verification_method: SignoffVerificationMethod;

    signoff_date: string;

    review_interval_months: SignoffReviewInterval;

}

// ============================================================
// PILLARS AND RANKS API RESPONSES
// ============================================================

export type PillarsApiResponse =
    CompetencyApiResponse<PillarsData>;

export type RanksApiResponse =
    CompetencyApiResponse<CompetencyRanksData>;


// ============================================================
// GAPS AND PLANS API RESPONSES
// ============================================================

export type GapsOverviewApiResponse =
    CompetencyApiResponse<GapsOverviewData>;

export type GapSeafarersApiResponse =
    CompetencyPaginatedResponse<GapSeafarer>;

export type GapSeafarerDetailsApiResponse =
    CompetencyApiResponse<GapSeafarerDetails>;

export type CreateDevelopmentPlanApiResponse =
    CompetencyApiResponse<CreateDevelopmentPlanResult>;

export type DevelopmentPlansApiResponse =
    CompetencyPaginatedResponse<DevelopmentPlanDetails>;

export type DevelopmentPlanDetailsApiResponse =
    CompetencyApiResponse<DevelopmentPlanDetails>;

export type UpdateDevelopmentPlanApiResponse =
    CompetencyApiResponse<DevelopmentPlan>;


// ============================================================
// SIGN-OFF API RESPONSES
// ============================================================

export type SignoffOverviewApiResponse =
    CompetencyApiResponse<SignoffOverviewData>;

export type SignoffSeafarersApiResponse =
    CompetencyPaginatedResponse<SignoffSeafarer>;

export type SignoffsApiResponse =
    CompetencyPaginatedResponse<CompetencySignoffDetails>;

export type SignoffDetailsApiResponse =
    CompetencyApiResponse<CompetencySignoffDetails>;

export type CreateSignoffApiResponse =
    CompetencyApiResponse<CompetencySignoff>;

export type DevelopmentPlanSignoffApiResponse =
    CompetencyApiResponse<DevelopmentPlanSignoffResult>;