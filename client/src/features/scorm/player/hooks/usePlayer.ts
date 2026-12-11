import { useCallback, useRef, useState } from 'react';
import { usePlayerContext } from '../context/PlayerContext';
import type { ResumeAttemptResponse } from '../types/runtime.types';
import { sortLessons } from '../core/navigationEngine';
import { normalizeRuntimeError, type NormalizedRuntimeError } from '../core/runtimeErrors';
import { getRuntimeSaveQueue } from '../core/saveQueue';

/** Instantiate once in the root player; keep mounted during recovery screens. */
export function usePlayer() {
    const { runtime, state, setState } = usePlayerContext();
    const pending = useRef(false);
    const [runtimeError, setRuntimeError] = useState<NormalizedRuntimeError | null>(null);
    const queue = getRuntimeSaveQueue(runtime);
    const applySnapshot = useCallback((snapshot: ResumeAttemptResponse, preserveLocation = false) => {
        setState(previous => {
            const lessons = sortLessons(snapshot.course.lessons);
            const wanted = preserveLocation ? previous.currentLessonId : snapshot.attempt.last_lesson_id;
            const lesson = lessons.find(l => l.lesson_id === wanted) ?? lessons[0];
            const wantedBlock = preserveLocation ? previous.currentBlockId : snapshot.attempt.last_block_id;
            const block = lesson?.blocks.find(b => b.block_id === wantedBlock);
            const status = snapshot.attempt.completion_status === 'completed' ? 'completed' : runtime.readOnly ? 'review' : snapshot.requires_new_session ? 'session_expired' : lesson?.lesson_type === 'assessment' ? 'assessment' : 'learning';
            return { ...previous, course: snapshot.course, attempt: snapshot.attempt, session: snapshot.session, progress: snapshot.progress, currentLessonId: lesson?.lesson_id ?? null, currentBlockId: block?.block_id ?? null, status, error: null };
        });
    },[runtime,setState]);
    const reportError = useCallback((error: unknown) => {
        const normalized = normalizeRuntimeError(error); setRuntimeError(normalized);
        setState(previous => ({ ...previous, error: normalized.message,
            status: normalized.type === 'session_expired' ? 'session_expired' : normalized.type === 'network' || normalized.retryable ? 'reconnecting' : 'error' }));
        return normalized;
    },[setState]);
    const startTraining = useCallback(async () => {
        if (pending.current) return;
        pending.current = true; setRuntimeError(null);
        setState(previous => ({...previous,status:'loading',error:null}));
        try { applySnapshot(await runtime.initialize()); }
        catch (error) { reportError(error); throw error; }
        finally { pending.current = false; }
    },[runtime,setState,applySnapshot,reportError]);
    const reconnect = useCallback(async () => {
        if (pending.current) return;
        pending.current = true;
        try {
            await runtime.reconnect();
            if (!runtime.readOnly) await queue.retryFailed();
            applySnapshot(await runtime.resume(),true); setRuntimeError(null);
        } catch (error) { reportError(error); throw error; }
        finally { pending.current = false; }
    },[runtime,queue,applySnapshot,reportError]);
    const refresh = useCallback(async () => {
        const snapshot = await runtime.resume(); applySnapshot(snapshot,true); return snapshot;
    },[runtime,applySnapshot]);
    const finishTraining = useCallback(async () => {
        if (pending.current || !state.progress?.ready_to_complete || runtime.readOnly) throw new Error('Training is not ready to finish.');
        pending.current = true;
        try {
            await queue.flush();
            const result = await queue.enqueue(() => runtime.finish());
            if (result.attempt.completion_status !== 'completed') throw new Error('Completion is not confirmed.');
            setState(previous => ({ ...previous, attempt:result.attempt, progress:result.progress ?? previous.progress, session:null, status:'completed',error:null }));
            return result;
        } finally { pending.current = false; }
    },[runtime,queue,state.progress,setState]);
    const exitTraining = useCallback(async (onExit: () => void | Promise<void>, reason = 'learner_exit') => {
        if (pending.current) return;
        pending.current = true;
        try { await queue.flush(); await queue.enqueue(() => runtime.endSession(reason)); await onExit(); }
        finally { pending.current = false; }
    },[runtime,queue]);
    const review = useCallback(() => {
        if (!runtime.readOnly && state.attempt?.completion_status !== 'completed') throw new Error('Training is not completed.');
        setState(previous => ({...previous,status:'review',currentLessonId:sortLessons(previous.course?.lessons ?? [])[0]?.lesson_id ?? null,currentBlockId:null}));
    },[runtime,state.attempt,setState]);
    return {state,runtimeError,startTraining,reconnect,refresh,finishTraining,exitTraining,review,reportError,applySnapshot};
}
