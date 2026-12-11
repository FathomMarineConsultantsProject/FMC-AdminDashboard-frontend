import type { ExportedScormCourse } from '../types/course.types';
import type { RuntimeAdapter } from '../types/adapter.types';
import type { ResumeAttemptResponse } from '../types/runtime.types';
import type { Scorm12Api } from '../types/scorm12.types';
import { createLocalRuntimeEngine, type LocalRuntimeEngine } from './LocalRuntimeEngine';
import { createScorm12Client, ScormRuntimeError } from './scorm12Client';

const MAX_SUSPEND_DATA_LENGTH = 4096;
export function formatScormTime(totalSeconds: number): string {
    const safe = Math.max(0, Math.min(35_999_999, Math.floor(Number.isFinite(totalSeconds) ? totalSeconds : 0)));
    return [String(Math.floor(safe/3600)).padStart(4,'0'), String(Math.floor(safe/60)%60).padStart(2,'0'), String(safe%60).padStart(2,'0')].join(':');
}
export function parseScormTime(value: string): number {
    const match = value.match(/^(\d+):([0-5]\d):([0-5]\d(?:\.\d+)?)$/);
    if (!match) return 0;
    const seconds = Number(match[1])*3600 + Number(match[2])*60 + Number(match[3]);
    return Number.isFinite(seconds) ? Math.floor(seconds) : 0;
}

/** Standalone adapter. All persistence uses the host LMS; no REST calls. */
export function createScorm12Runtime(course: ExportedScormCourse, providedApi?: Scorm12Api): RuntimeAdapter {
    const client = createScorm12Client(providedApi);
    let engine: LocalRuntimeEngine | null = null;
    let hostReadOnly = false;
    let completionCommitted = false;
    let dirty = false;
    let queue: Promise<unknown> = Promise.resolve();
    function runExclusive<T>(operation: () => Promise<T>): Promise<T> {
        const result = queue.then(operation);
        queue = result.then(() => undefined, () => undefined);
        return result;
    }
    function requireEngine() {
        if (!engine || client.finished) throw new ScormRuntimeError('runtime','RUNTIME_UNAVAILABLE','The SCORM learning runtime is unavailable.');
        return engine;
    }
    async function persist() {
        const runtime = requireEngine();
        if (hostReadOnly) return;
        dirty = true;
        const { attempt, progress } = await runtime.resume();
        const serialized = runtime.serialize();
        if (serialized.length > MAX_SUSPEND_DATA_LENGTH) throw new ScormRuntimeError('LMSSetValue','SUSPEND_DATA_LIMIT','Saved learning state exceeds the SCORM 1.2 storage limit.');
        client.set('cmi.suspend_data',serialized);
        client.set('cmi.core.lesson_location',attempt.lesson_location ?? '');
        if (progress.total_required_assessments > 0 && progress.score_percentage !== null) {
            const score = Number(progress.score_percentage);
            if (Number.isFinite(score)) {
                client.set('cmi.core.score.min','0');
                client.set('cmi.core.score.max','100');
                client.set('cmi.core.score.raw',String(Math.min(100,Math.max(0,score))));
            }
        }
        const completed = attempt.completion_status === 'completed';
        client.set('cmi.core.lesson_status', completed ? attempt.success_status === 'passed' ? 'passed' : 'completed' : 'incomplete');
        client.set('cmi.core.session_time',formatScormTime(runtime.getSessionTime()));
        client.set('cmi.core.exit', completed ? '' : 'suspend');
        client.commit();
        completionCommitted = completed;
        dirty = false;
    }
    async function initializeInternal(): Promise<ResumeAttemptResponse> {
        if (client.finished) throw new ScormRuntimeError('LMSInitialize','ALREADY_FINISHED','Launch the training again from the LMS.');
        if (!engine) {
            client.initialize();
            const status = client.get('cmi.core.lesson_status');
            const mode = client.get('cmi.core.lesson_mode');
            const credit = client.get('cmi.core.credit');
            const suspendData = client.get('cmi.suspend_data');
            const totalTime = client.get('cmi.core.total_time');
            const alreadyCompleted = status === 'passed' || status === 'completed';
            hostReadOnly = alreadyCompleted || mode === 'review' || mode === 'browse' || credit === 'no-credit';
            completionCommitted = alreadyCompleted;
            let previousScore: number | null = null;
            if (alreadyCompleted) {
                const raw = client.get('cmi.core.score.raw');
                if (raw.trim() && Number.isFinite(Number(raw))) previousScore = Number(raw);
            }
            const candidate = createLocalRuntimeEngine(course,'scorm12',{ readOnly: hostReadOnly, completed: alreadyCompleted, passed: status === 'passed', previousTimeSeconds: parseScormTime(totalTime), previousScore });
            if (suspendData) candidate.restore(suspendData);
            engine = candidate;
        }
        const snapshot = await engine.initialize();
        if (!hostReadOnly) await persist();
        return snapshot;
    }
    // Persist before returning a mutation result; retry a failed commit before another mutation.
    function mutation<T>(action: (runtime: LocalRuntimeEngine) => Promise<T>) {
        return runExclusive(async () => {
            const runtime = requireEngine();
            if (dirty) await persist();
            const result = await action(runtime);
            await persist();
            return result;
        });
    }
    return {
        mode: 'scorm12',
        get readOnly() { return hostReadOnly || completionCommitted; },
        initialize: () => runExclusive(initializeInternal),
        resume: () => runExclusive(async () => {
            if (!engine) return initializeInternal();
            if (dirty) await persist();
            return requireEngine().resume();
        }),
        reconnect: () => runExclusive(async () => {
            if (!engine) return initializeInternal();
            const runtime = requireEngine();
            await runtime.reconnect();
            if (!hostReadOnly) await persist();
            return runtime.resume();
        }),
        saveProgress: payload => mutation(runtime => runtime.saveProgress(payload)),
        startAssessment: lessonId => mutation(runtime => runtime.startAssessment(lessonId)),
        submitAssessmentAnswer: (assessmentId, questionId, optionIds) => mutation(runtime => runtime.submitAssessmentAnswer(assessmentId,questionId,optionIds)),
        submitAssessment: payload => mutation(runtime => runtime.submitAssessment(payload)),
        submitKnowledgeCheck: (blockId, selected) => mutation(runtime => runtime.submitKnowledgeCheck(blockId,selected)),
        heartbeat: () => runExclusive(async () => {
            if (hostReadOnly || completionCommitted) return;
            await requireEngine().heartbeat();
            await persist();
        }),
        finish: () => mutation(runtime => runtime.finish()),
        endSession: () => runExclusive(async () => {
            if (client.finished) return;
            if (engine && !hostReadOnly && client.initialized) await persist();
            if (client.initialized) client.finish();
            if (engine) await engine.endSession();
        })
    };
}
