import type {
    AxiosInstance,
    AxiosResponse
} from "axios";

import type {
    ScormAssignment,
    ScormAttempt,
    ScormProgress,
    ScormSession,
    StartAttemptResponse,
    ResumeAttemptResponse,
    SaveProgressPayload,
    SaveProgressResponse
} from "../player/types/runtime.types";

import type {
    AssessmentAttempt,
    AssessmentResponse,
    AssessmentResult,
    SubmitAssessmentPayload
} from "../player/types/assessment.types";


// =====================================================
// COMMON TYPES
// =====================================================

type AssignmentStatus =
    | "active"
    | "completed"
    | "cancelled"
    | "expired";

type CompletionStatus =
    | "not_started"
    | "incomplete"
    | "completed";

type SuccessStatus =
    | "unknown"
    | "passed"
    | "failed";


// =====================================================
// INDIVIDUAL ASSIGNMENT
// =====================================================

export interface MyScormAssignment {

    assignment_id: string;

    course_id: string;

    course_title: string;

    course_description: string | null;

    category: string | null;

    cover_asset_id: string | null;

    estimated_duration_minutes: number | null;

    assigned_at: string;

    due_date: string | null;

    status: AssignmentStatus;

    effective_status: AssignmentStatus;

    attempt_id: string | null;

    completion_status: CompletionStatus;

    success_status: SuccessStatus;

    progress_percentage: number | string;

    score_percentage: number | string | null;

    total_time_seconds: number | string;

    completed_at?: string | null;

    assessment_history?: ScormAssessmentHistory[];
}


// =====================================================
// ASSESSMENT HISTORY
// =====================================================

export interface ScormAssessmentHistory {

    assessment_attempt_id: string;

    attempt_number: number;

    status: "passed" | "failed";

    score_percentage: number | string;

    correct_answers_count: number;

    total_questions: number;

    submitted_at: string | null;
}


// =====================================================
// GROUPED TRAINING RECORD
// One record per course.
// =====================================================

export interface GroupedScormCourse {

    course_id: string;

    course_title: string;

    course_description: string | null;

    category: string | null;

    cover_asset_id: string | null;

    cover_url: string | null;

    assignment_id: string;

    attempt_id: string | null;

    assigned_at: string;

    completed_at: string | null;

    effective_status: AssignmentStatus;

    completion_status: CompletionStatus;

    success_status: SuccessStatus | null;

    score_percentage: number | string | null;

    total_assignments: number;

    total_training_attempts: number;

    completed_training_attempts: number;

    best_completed_score: number | string | null;

    latest_completed_assignment_id: string | null;

    latest_completed_attempt_id: string | null;

    latest_completed_score: number | string | null;

    latest_completed_at: string | null;

    latest_assessment_status:
        | "passed"
        | "failed"
        | null;

    latest_assessment_score: number | string | null;

    latest_total_questions: number | null;

    latest_correct_answers_count: number | null;
}


// =====================================================
// PAGINATED ASSIGNMENT RESPONSE
// =====================================================

export interface MyScormAssignmentsResponse {

    success: true;

    message: string;

    count: number;

    total: number;

    page: number;

    limit: number;

    total_pages: number;

    data: MyScormAssignment[];
}


// =====================================================
// GROUPED COURSE RESPONSE
// =====================================================

export interface GroupedScormCoursesResponse
    extends Omit<MyScormAssignmentsResponse, "data"> {

    data: GroupedScormCourse[];
}


// =====================================================
// SIMPLIFIED TRAINING COMPLETION RESPONSE
// =====================================================

export interface SimplifiedCompletionResult
    extends AssessmentResult {

    training_completed: boolean;

    completion_status:
        | "completed"
        | "incomplete";
}


// =====================================================
// ASSIGNMENT QUERY PARAMETERS
// =====================================================

export interface MyScormAssignmentsQuery {

    page?: number;

    limit?: number;

    status?: "all" | AssignmentStatus;

    course_id?: string;

    include_assessments?: boolean;
}


// =====================================================
// DEVICE INFORMATION
// Retained for the legacy runtime.
// =====================================================

export interface ScormDeviceInfo {

    platform?: string;

    browser?: string;

    device_type?: string;
}


// =====================================================
// LEGACY KNOWLEDGE CHECK RESPONSE
// =====================================================

export interface KnowledgeCheckResponse {

    response_id: string;

    block_id: string;

    result: "correct" | "incorrect";

    response_sequence: number;

    submitted_at: string;

    correct: boolean;

    feedback: string | null;

    progress: ScormProgress;
}


// =====================================================
// LEGACY FINISH ATTEMPT RESPONSE
// =====================================================

export interface FinishAttemptResponse {

    attempt: ScormAttempt;

    assignment: ScormAssignment;

    session?: ScormSession;

    progress?: ScormProgress;

    already_completed?: boolean;
}


// =====================================================
// HEARTBEAT RESPONSE
// Retained for future use.
// =====================================================

export interface HeartbeatResponse {

    session_id: string;

    attempt_id: string;

    status: "active";

    last_heartbeat_at: string;

    session_duration_seconds: number;

    total_time_seconds: number;

    heartbeat_interval_seconds: number;

    session_timeout_seconds: number;
}


// =====================================================
// END SESSION RESPONSE
// =====================================================

export interface EndSessionResponse {

    session: ScormSession;

    attempt?: ScormAttempt;

    already_closed: boolean;
}


export type SessionExitReason =
    | "learner_exit"
    | "navigation"
    | "logout"
    | "browser_closed";


// =====================================================
// API CONFIGURATION
// =====================================================

export interface ScormRuntimeApiOptions {

    basePath?: string;
}


type ApiEnvelope<T> = {

    success: boolean;

    message: string;

    data?: T;
};


// =====================================================
// API RESPONSE ERROR
// =====================================================

export class ScormApiResponseError extends Error {

    readonly response: AxiosResponse<unknown>;

    constructor(
        response: AxiosResponse<unknown>,
        message: string
    ) {

        super(message);

        this.name = "ScormApiResponseError";

        this.response = response;
    }
}


// =====================================================
// RESOLVE SCORM API BASE PATH
//
// Supports:
//
// https://example.com
// https://example.com/api
// https://example.com/api/scorm
//
// Prevents duplicate /api or /scorm prefixes.
// =====================================================

export function resolveScormBasePath(

    api: AxiosInstance,

    override?: string

): string {

    if (override !== undefined) {

        const path =
            override.trim().replace(/\/+$/, "");

        if (
            path &&
            (
                !path.startsWith("/") ||
                path.startsWith("//") ||
                /[?#]/.test(path)
            )
        ) {

            throw new Error(
                "SCORM basePath must be a relative API path beginning with /."
            );
        }

        return path;
    }

    const base = (
        api.defaults.baseURL ?? ""
    ).replace(/\/+$/, "");

    if (/\/api\/scorm$/i.test(base)) {

        return "";
    }

    if (/\/api$/i.test(base)) {

        return "/scorm";
    }

    return "/api/scorm";
}


// =====================================================
// VALIDATE RESOURCE IDENTIFIER
// =====================================================

function segment(value: string): string {

    if (
        typeof value !== "string" ||
        !value.trim() ||
        value === "." ||
        value === ".."
    ) {

        throw new Error(
            "A valid SCORM resource identifier is required."
        );
    }

    return encodeURIComponent(value);
}


// =====================================================
// VALIDATE SUCCESSFUL RESPONSE
// =====================================================

function assertSuccess<T>(
    response: AxiosResponse<T>
): T {

    const body = response.data;

    const record =

        body !== null &&
        typeof body === "object"

            ? body as Record<string, unknown>

            : {};

    if (
        response.status < 200 ||
        response.status >= 300 ||
        record.success !== true
    ) {

        throw new ScormApiResponseError(

            response,

            typeof record.message === "string"

                ? record.message

                : "Invalid SCORM API response."
        );
    }

    return body;
}


// =====================================================
// EXTRACT DATA FROM API RESPONSE
// =====================================================

function unwrap<T>(

    response: AxiosResponse<ApiEnvelope<T>>

): T {

    const envelope =
        assertSuccess(response);

    if (
        envelope.data === undefined ||
        envelope.data === null
    ) {

        throw new ScormApiResponseError(

            response,

            "SCORM API response is missing its data payload."
        );
    }

    return envelope.data;
}


// =====================================================
// SCORM RUNTIME API FACTORY
// =====================================================

export function createScormRuntimeApi(

    api: AxiosInstance,

    options: ScormRuntimeApiOptions = {}

) {

    const base = resolveScormBasePath(
        api,
        options.basePath
    );

    const url = (path: string) =>
        `${base}${path}`;

    const attempt = (id: string) =>
        `/attempts/${segment(id)}`;

    const session = (id: string) =>
        `/sessions/${segment(id)}`;


    return {


        // =============================================
        // 1. GET MY SCORM ASSIGNMENTS
        //
        // GET /assignments/my
        //
        // Also supports:
        // course_id
        // include_assessments
        // =============================================

        async getMyAssignments(

            query: MyScormAssignmentsQuery = {},

            signal?: AbortSignal,

            path?: string

        ): Promise<MyScormAssignmentsResponse> {

            const response =

                await api.get<MyScormAssignmentsResponse>(

                    path ?? url("/assignments/my"),

                    {
                        params: query,
                        signal
                    }
                );

            const page =
                assertSuccess(response);

            if (

                !Array.isArray(page.data) ||

                !Number.isInteger(page.total) ||

                page.total < 0 ||

                !Number.isInteger(page.total_pages) ||

                page.total_pages < 0 ||

                !Number.isInteger(page.page) ||

                page.page < 1 ||

                !Number.isInteger(page.limit) ||

                page.limit < 1

            ) {

                throw new ScormApiResponseError(

                    response,

                    "Invalid SCORM assignment pagination response."
                );
            }

            return page;
        },


        // =============================================
        // 2. GET GROUPED TRAINING HISTORY
        //
        // NEW
        //
        // GET /assignments/my?group_by=course
        //
        // One course card per course.
        // =============================================

        async getGroupedMyAssignments(

            query: Omit<
                MyScormAssignmentsQuery,
                "include_assessments"
            > = {},

            signal?: AbortSignal,

            path?: string

        ): Promise<GroupedScormCoursesResponse> {

            const response =

                await api.get<GroupedScormCoursesResponse>(

                    path ?? url("/assignments/my"),

                    {
                        params: {

                            ...query,

                            group_by: "course"
                        },

                        signal
                    }
                );

            const result =
                assertSuccess(response);

            if (

                !Array.isArray(result.data) ||

                !Number.isInteger(result.total) ||

                result.total < 0 ||

                !Number.isInteger(result.total_pages) ||

                result.total_pages < 0

            ) {

                throw new ScormApiResponseError(

                    response,

                    "Invalid grouped training response."
                );
            }

            return result;
        },


        // =============================================
        // 3. START SIMPLIFIED TRAINING
        //
        // NEW
        //
        // POST /assignments/:assignmentId/start
        //
        // No heartbeat.
        // No saved progress dependency.
        // =============================================

        async startSimplifiedAttempt(

            assignmentId: string,

            launchId: string

        ): Promise<StartAttemptResponse> {

            return unwrap(

                await api.post<
                    ApiEnvelope<StartAttemptResponse>
                >(

                    url(
                        `/assignments/${segment(assignmentId)}/start`
                    ),

                    {
                        runtime_mode: "simplified",

                        launch_id: launchId
                    }
                )
            );
        },


        // =============================================
        // 4. COMPLETE SIMPLIFIED TRAINING
        //
        // NEW
        //
        // POST /attempts/:attemptId/assessments/submit
        //
        // Submit assessment and complete training
        // in one request.
        // =============================================

        async completeSimplifiedTraining(

            attemptId: string,

            sessionId: string,

            assessmentId: string

        ): Promise<SimplifiedCompletionResult> {

            return unwrap(

                await api.post<
                    ApiEnvelope<SimplifiedCompletionResult>
                >(

                    url(
                        `${attempt(attemptId)}/assessments/submit`
                    ),

                    {
                        session_id: sessionId,

                        assessment_attempt_id: assessmentId,

                        complete_training: true
                    }
                )
            );
        },


        // =============================================
        // 5. CHECK SIMPLIFIED KNOWLEDGE QUESTION
        //
        // NEW
        //
        // POST /attempts/:attemptId/
        // knowledge-checks/:blockId/submit
        //
        // Feedback only.
        // No learning progress persistence.
        // =============================================

        async checkSimplifiedKnowledge(

            attemptId: string,

            sessionId: string,

            blockId: string,

            selected: string[]

        ): Promise<{

            correct: boolean;

            feedback: string | null;

            correct_option_ids: string[];

        }> {

            return unwrap(

                await api.post<
                    ApiEnvelope<{

                        correct: boolean;

                        feedback: string | null;

                        correct_option_ids: string[];
                    }>
                >(

                    url(
                        `${attempt(attemptId)}/knowledge-checks/${segment(blockId)}/submit`
                    ),

                    {
                        session_id: sessionId,

                        selected_option_ids: selected
                    }
                )
            );
        },


        // =============================================
        // 6. START LEGACY TRAINING ATTEMPT
        //
        // RETAINED
        //
        // POST /assignments/:assignmentId/start
        // =============================================

        async startAttempt(

            assignmentId: string,

            deviceInfo?: ScormDeviceInfo

        ): Promise<StartAttemptResponse> {

            return unwrap(

                await api.post<
                    ApiEnvelope<StartAttemptResponse>
                >(

                    url(
                        `/assignments/${segment(assignmentId)}/start`
                    ),

                    deviceInfo

                        ? {
                            device_info: deviceInfo
                        }

                        : {}
                )
            );
        },


        // =============================================
        // 7. LOAD / RESUME TRAINING
        //
        // GET /attempts/:attemptId/resume
        //
        // Retrieves learner-safe course content,
        // lessons, blocks and signed asset URLs.
        // =============================================

        async resumeAttempt(

            attemptId: string

        ): Promise<ResumeAttemptResponse> {

            return unwrap(

                await api.get<
                    ApiEnvelope<ResumeAttemptResponse>
                >(

                    url(
                        `${attempt(attemptId)}/resume`
                    )
                )
            );
        },


        // =============================================
        // 8. SAVE LEGACY TRAINING PROGRESS
        //
        // RETAINED FOR FUTURE USE
        //
        // PATCH /attempts/:attemptId/progress
        //
        // Not called by SimplifiedScormPlayer.
        // =============================================

        async saveProgress(

            attemptId: string,

            sessionId: string,

            payload: SaveProgressPayload

        ): Promise<SaveProgressResponse> {

            const {

                last_lesson_id,

                last_block_id,

                lesson_location,

                completed_block_ids,

                suspend_data

            } = payload;

            return unwrap(

                await api.patch<
                    ApiEnvelope<SaveProgressResponse>
                >(

                    url(
                        `${attempt(attemptId)}/progress`
                    ),

                    {
                        session_id: sessionId,

                        last_lesson_id,

                        last_block_id,

                        lesson_location,

                        completed_block_ids,

                        suspend_data
                    }
                )
            );
        },


        // =============================================
        // 9. CHECK INDIVIDUAL ASSESSMENT ANSWER
        //
        // UPDATED
        //
        // POST /attempts/:attemptId/assessments/
        // :assessmentAttemptId/answer
        //
        // Server evaluates and locks the answer.
        // =============================================

        async submitAssessmentAnswer(

            attemptId: string,

            sessionId: string,

            assessmentId: string,

            questionId: string,

            optionIds: string[]

        ): Promise<AssessmentResponse> {

            return unwrap(

                await api.post<
                    ApiEnvelope<AssessmentResponse>
                >(

                    url(
                        `${attempt(attemptId)}/assessments/${segment(assessmentId)}/answer`
                    ),

                    {
                        session_id: sessionId,

                        question_id: questionId,

                        selected_option_ids: optionIds
                    }
                )
            );
        },


        // =============================================
        // 10. SUBMIT LEGACY ASSESSMENT
        //
        // RETAINED
        //
        // POST /attempts/:attemptId/assessments/submit
        //
        // Simplified player uses
        // completeSimplifiedTraining() instead.
        // =============================================

        async submitAssessment(

            attemptId: string,

            sessionId: string,

            payload: SubmitAssessmentPayload

        ): Promise<AssessmentResult> {

            return unwrap(

                await api.post<
                    ApiEnvelope<AssessmentResult>
                >(

                    url(
                        `${attempt(attemptId)}/assessments/submit`
                    ),

                    {
                        session_id: sessionId,

                        assessment_attempt_id:
                            payload.assessment_attempt_id,

                        answers: payload.answers.map(

                            answer => ({

                                question_id:
                                    answer.question_id,

                                selected_option_ids:
                                    answer.selected_option_ids
                            })
                        )
                    }
                )
            );
        },


        // =============================================
        // 11. FINISH LEGACY TRAINING ATTEMPT
        //
        // RETAINED FOR FUTURE USE
        //
        // POST /attempts/:attemptId/finish
        // =============================================

        async finishAttempt(

            attemptId: string,

            sessionId: string

        ): Promise<FinishAttemptResponse> {

            return unwrap(

                await api.post<
                    ApiEnvelope<FinishAttemptResponse>
                >(

                    url(
                        `${attempt(attemptId)}/finish`
                    ),

                    {
                        session_id: sessionId
                    }
                )
            );
        },


        // =============================================
        // 12. START FINAL ASSESSMENT
        //
        // POST /attempts/:attemptId/assessments/start
        //
        // Backend determines assessment settings.
        // Simplified sessions have unlimited attempts.
        // =============================================

        async startAssessment(

            attemptId: string,

            sessionId: string,

            lessonId: string

        ): Promise<AssessmentAttempt> {

            return unwrap(

                await api.post<
                    ApiEnvelope<AssessmentAttempt>
                >(

                    url(
                        `${attempt(attemptId)}/assessments/start`
                    ),

                    {
                        session_id: sessionId,

                        lesson_id: lessonId
                    }
                )
            );
        },


        // =============================================
        // 13. SUBMIT LEGACY KNOWLEDGE CHECK
        //
        // RETAINED
        //
        // POST /attempts/:attemptId/
        // knowledge-checks/:blockId/submit
        //
        // Existing response persistence retained.
        // =============================================

        async submitKnowledgeCheck(

            attemptId: string,

            sessionId: string,

            blockId: string,

            selectedOptions: string[]

        ): Promise<KnowledgeCheckResponse> {

            return unwrap(

                await api.post<
                    ApiEnvelope<KnowledgeCheckResponse>
                >(

                    url(
                        `${attempt(attemptId)}/knowledge-checks/${segment(blockId)}/submit`
                    ),

                    {
                        session_id: sessionId,

                        selected_option_ids:
                            selectedOptions
                    }
                )
            );
        },


        // =============================================
        // 14. UPDATE SESSION HEARTBEAT
        //
        // RETAINED FOR FUTURE USE
        //
        // PATCH /sessions/:sessionId/heartbeat
        //
        // Not called by the simplified player.
        // =============================================

        async heartbeat(

            sessionId: string

        ): Promise<HeartbeatResponse> {

            return unwrap(

                await api.patch<
                    ApiEnvelope<HeartbeatResponse>
                >(

                    url(
                        `${session(sessionId)}/heartbeat`
                    ),

                    {}
                )
            );
        },


        // =============================================
        // 15. END LEARNING SESSION
        //
        // POST /sessions/:sessionId/end
        //
        // Explicitly closes the learner's session.
        // =============================================

        async endSession(

            sessionId: string,

            reason: string = "learner_exit"

        ): Promise<EndSessionResponse> {

            const allowed: readonly string[] = [

                "learner_exit",

                "navigation",

                "logout",

                "browser_closed"
            ];

            if (!allowed.includes(reason)) {

                throw new Error(
                    "Unsupported SCORM session exit reason."
                );
            }

            return unwrap(

                await api.post<
                    ApiEnvelope<EndSessionResponse>
                >(

                    url(
                        `${session(sessionId)}/end`
                    ),

                    {
                        exit_reason: reason
                    }
                )
            );
        }
    };
}


// =====================================================
// EXPORTED RUNTIME API TYPE
// =====================================================

export type ScormRuntimeApi =
    ReturnType<typeof createScormRuntimeApi>;