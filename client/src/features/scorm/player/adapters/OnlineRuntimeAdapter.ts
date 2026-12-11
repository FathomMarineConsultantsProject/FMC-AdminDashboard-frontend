import type { AxiosInstance } from 'axios';
import type { RuntimeAdapter } from '../types/adapter.types';
import type { ResumeAttemptResponse } from '../types/runtime.types';
import { createScormRuntimeApi } from '../../services/scormRuntimeApi';

interface OnlineRuntimeOptions { reviewAttemptId?: string }

/** Keep session IDs and REST concerns outside the shared React player. */
export function createOnlineRuntime(axios: AxiosInstance, assignmentId: string, options: OnlineRuntimeOptions = {}): RuntimeAdapter {
    const api = createScormRuntimeApi(axios);
    let attemptId = options.reviewAttemptId ?? null as string | null;
    let sessionId: string | null = null;
    let readOnly = Boolean(options.reviewAttemptId);
    let initialization: Promise<ResumeAttemptResponse> | null = null;

    async function resume(): Promise<ResumeAttemptResponse> {
        if (!attemptId) throw new Error('Training attempt is unavailable.');
        const response = await api.resumeAttempt(attemptId);
        if (response.assignment.assignment_id !== assignmentId) throw new Error('Assignment and attempt do not match.');
        const completed = response.attempt.completion_status === 'completed';
        if (options.reviewAttemptId && !completed) throw new Error('Only completed training can be reviewed.');
        readOnly = Boolean(options.reviewAttemptId) || completed;
        sessionId = !readOnly && response.session?.status === 'active' ? response.session.session_id : null;
        return readOnly ? { ...response, session: null, requires_new_session: false } : response;
    }
    function requireSession() {
        if (readOnly) throw new Error('Training is in read-only mode.');
        if (!attemptId || !sessionId) throw new Error('An active learning session is required.');
        return { attemptId, sessionId };
    }
    async function startSession() {
        const response = await api.startAttempt(assignmentId);
        attemptId = response.attempt.attempt_id;
        sessionId = response.session.session_id;
        return resume();
    }
    function initializeOrReconnect() {
        if (initialization) return initialization;
        initialization = (async () => {
            if (!attemptId) return startSession();
            const restored = await resume();
            if (readOnly) return restored;
            if (restored.assignment.status !== 'active') throw new Error('Training assignment is no longer active.');
            if (restored.requires_new_session || !sessionId) return startSession();
            return restored;
        })().finally(() => { initialization = null; });
        return initialization;
    }
    return {
        mode: 'online',
        get readOnly() { return readOnly; },
        initialize: initializeOrReconnect,
        resume,
        reconnect: initializeOrReconnect,
        async saveProgress(payload) {
            const ids = requireSession();
            return api.saveProgress(ids.attemptId, ids.sessionId, payload);
        },
        async startAssessment(lessonId) {
            const ids = requireSession();
            return api.startAssessment(ids.attemptId, ids.sessionId, lessonId);
        },
        async submitAssessmentAnswer(assessmentId,questionId,optionIds){const ids=requireSession();return api.submitAssessmentAnswer(ids.attemptId,ids.sessionId,assessmentId,questionId,optionIds);},
        async submitAssessment(payload) {
            const ids = requireSession();
            return api.submitAssessment(ids.attemptId, ids.sessionId, payload);
        },
        async submitKnowledgeCheck(blockId, selectedOptions) {
            const ids = requireSession();
            const response = await api.submitKnowledgeCheck(ids.attemptId, ids.sessionId, blockId, selectedOptions);
            return { correct: response.correct, feedback: response.feedback ?? '', progress: response.progress };
        },
        async heartbeat() {
            if (readOnly) return;
            await api.heartbeat(requireSession().sessionId);
        },
        async finish() {
            if (readOnly && attemptId) {
                const restored = await resume();
                if (restored.attempt.completion_status === 'completed') return { attempt: restored.attempt, progress: restored.progress };
            }
            const ids = requireSession();
            const result = await api.finishAttempt(ids.attemptId, ids.sessionId);
            readOnly = result.attempt.completion_status === 'completed';
            if (readOnly) sessionId = null;
            return result;
        },
        async endSession(reason = 'learner_exit') {
            if (!sessionId || readOnly) return;
            const endingSessionId = sessionId;
            await api.endSession(endingSessionId, reason);
            if (sessionId === endingSessionId) sessionId = null;
        }
    };
}
