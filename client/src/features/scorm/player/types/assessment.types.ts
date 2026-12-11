import type { UUID, ScormQuestion } from "./course.types";
import type { ScormProgress } from "./runtime.types";
export interface AssessmentAnswer {
    question_id: UUID;
    selected_option_ids: string[];
}
export type AssessmentAnswers = Record<UUID, string[]>;
export interface AssessmentResponse extends AssessmentAnswer {
    result: "correct" | "incorrect";
    marks_obtained: number;
    feedback?: string | null;
    correct_option_ids?: string[];
}
export interface AssessmentAttempt {
    assessment_attempt_id: UUID;
    attempt_id: UUID;
    lesson_id: UUID;
    assessment_title: string;
    attempt_number: number;
    maximum_attempts: number | null;
    passing_percentage: number;
    total_marks: number;
    total_questions: number;
    started_at: string;
    deadline_at: string | null;
    time_limit_minutes: number | null;
    remaining_seconds: number | null;
    show_feedback: boolean;
    reused_attempt: boolean;
    questions: ScormQuestion[];
    submitted_answers?: AssessmentResponse[];
}
export interface SubmitAssessmentPayload {
    assessment_attempt_id: UUID;
    answers: AssessmentAnswer[];
}
export interface AssessmentResult {
    assessment: {
        assessment_attempt_id: UUID;
        attempt_id?: UUID;
        course_id?: UUID;
        lesson_id?: UUID;
        attempt_number: number;
        total_marks: number | string;
        marks_obtained: number | string;
        score_percentage: number | string;
        passing_percentage: number | string;
        status: "passed" | "failed";
        started_at?: string;
        submitted_at?: string;
        duration_seconds?: number;
    };
    passed?: boolean;
    correct_answers_count?: number;
    total_questions?: number;
    attempts_remaining?: number | null;
    progress?: ScormProgress;
    already_submitted?: boolean;
    responses?: AssessmentResponse[];
}
export interface LocalAssessmentEvaluation {
    total_marks: number;
    marks_obtained: number;
    score_percentage: number;
    passed: boolean;
    correct_answers_count: number;
    total_questions: number;
    responses?: AssessmentResponse[];
}
