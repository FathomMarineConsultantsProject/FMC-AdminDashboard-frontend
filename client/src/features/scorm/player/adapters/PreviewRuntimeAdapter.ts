import type { AuthoringCourse } from '../types/course.types';
import type { RuntimeAdapter } from '../types/adapter.types';
import { createLocalRuntimeEngine } from './LocalRuntimeEngine';

/** Use a new adapter for each author preview; discard it when the preview closes. */
export function createPreviewRuntime(course: AuthoringCourse): RuntimeAdapter {
    const engine = createLocalRuntimeEngine(course, 'preview');
    return {
        mode: 'preview',
        get readOnly() { return engine.readOnly; },
        initialize: () => engine.initialize(),
        resume: () => engine.resume(),
        reconnect: () => engine.reconnect(),
        saveProgress: payload => engine.saveProgress(payload),
        startAssessment: lessonId => engine.startAssessment(lessonId),
        submitAssessmentAnswer: (assessmentId, questionId, optionIds) => engine.submitAssessmentAnswer(assessmentId,questionId,optionIds),
        submitAssessment: payload => engine.submitAssessment(payload),
        submitKnowledgeCheck: (blockId, options) => engine.submitKnowledgeCheck(blockId, options),
        heartbeat: () => engine.heartbeat(),
        finish: () => engine.finish(),
        endSession: () => engine.endSession()
    };
}
