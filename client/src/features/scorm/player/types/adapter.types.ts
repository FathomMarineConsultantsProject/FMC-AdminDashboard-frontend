import type { ResumeAttemptResponse, SaveProgressPayload, SaveProgressResponse, ScormAttempt, ScormProgress } from './runtime.types';
import type { AssessmentAttempt, AssessmentResult, SubmitAssessmentPayload, AssessmentResponse } from './assessment.types';

export type PlayerMode = 'online' | 'preview' | 'scorm12' | 'standalone';
export interface KnowledgeCheckResult { correct: boolean; feedback: string; progress: ScormProgress }
export interface RuntimeFinishResult { attempt: ScormAttempt; progress?: ScormProgress }
export interface RuntimeAdapter {
    readonly mode: PlayerMode;
    readonly readOnly?: boolean;
    initialize(): Promise<ResumeAttemptResponse>;
    resume(): Promise<ResumeAttemptResponse>;
    reconnect(): Promise<ResumeAttemptResponse>;
    saveProgress(payload: SaveProgressPayload): Promise<SaveProgressResponse>;
    startAssessment(lessonId: string): Promise<AssessmentAttempt>;
    submitAssessmentAnswer(assessmentId: string, questionId: string, optionIds: string[]): Promise<AssessmentResponse>;
    submitAssessment(payload: SubmitAssessmentPayload): Promise<AssessmentResult>;
    submitKnowledgeCheck(blockId: string, selectedOptions: string[]): Promise<KnowledgeCheckResult>;
    heartbeat(): Promise<void>;
    finish(): Promise<RuntimeFinishResult>;
    endSession(reason?: string): Promise<void>;
}
