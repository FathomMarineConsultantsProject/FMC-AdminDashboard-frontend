import { useCallback, useRef, useState } from 'react';
import { usePlayerContext } from '../context/PlayerContext';
import type { SaveProgressPayload } from '../types/runtime.types';
import { getRuntimeSaveQueue } from '../core/saveQueue';
import { normalizeRuntimeError } from '../core/runtimeErrors';

export function usePlayerProgress() {
    const {runtime,state,setState} = usePlayerContext();
    const queue = getRuntimeSaveQueue(runtime);
    const [error,setError] = useState<string | null>(null);
    const [pendingSaves,setPendingSaves] = useState(0);
    const knowledge = useRef(new Set<string>());
    const scope = useRef<string | null>(null);
    const attemptId = state.attempt?.attempt_id ?? null;
    if (scope.current !== attemptId) { scope.current = attemptId; knowledge.current.clear(); }
    // Older online API responses omit passed knowledge IDs. Required passed checks can be inferred from pending_items.
    const passedKnowledgeCheckIds = [...new Set([
        ...knowledge.current, ...(state.progress?.passed_knowledge_check_ids ?? []),
        ...(state.course?.lessons.flatMap(l => {
            if (!state.progress || l.lesson_type !== 'learning') return [];
            const requiredLessons = state.course!.lessons.filter(x => x.is_mandatory);
            if (requiredLessons.length && !l.is_mandatory) return [];
            const mandatory = l.blocks.filter(b => b.is_mandatory);
            return (mandatory.length ? mandatory : l.blocks).filter(b => b.block_type === 'knowledge_check' && !state.progress!.pending_items.some(p => p.block_id === b.block_id)).map(b => b.block_id);
        }) ?? [])
    ])];
    const completedBlockIds = state.attempt?.progress_data?.completed_block_ids ?? [];
    const persist = useCallback(async (payload: SaveProgressPayload) => {
        if (runtime.readOnly) throw new Error('Training is read-only.');
        const data = {...payload, ...(payload.completed_block_ids ? {completed_block_ids:[...payload.completed_block_ids]} : {})};
        setPendingSaves(n => n+1); setError(null); setState(p => ({...p,saving:true}));
        try {
            return await queue.enqueue(async () => {
                const result = await runtime.saveProgress(data);
                setState(p => ({...p,attempt:result.attempt,progress:result.progress})); return result;
            },true);
        } catch (err) { setError(normalizeRuntimeError(err).message); throw err; }
        finally { setPendingSaves(n => Math.max(0,n-1)); setState(p => ({...p,saving:queue.pendingCount>0})); }
    },[runtime,queue,setState]);
    const completeBlock = useCallback(async (lessonId: string,blockId: string) => {
        const lesson = state.course?.lessons.find(l => l.lesson_id === lessonId);
        const block = lesson?.blocks.find(b => b.block_id === blockId);
        if (!block || block.block_type === 'knowledge_check') throw new Error('Invalid ordinary learning block.');
        await persist({last_lesson_id:lessonId,last_block_id:blockId,completed_block_ids:[blockId],lesson_location:`${lessonId}:${blockId}`});
    },[state.course,persist]);
    const saveBookmark = useCallback(async (lessonId: string,blockId: string | null = null) => {
        await persist({last_lesson_id:lessonId,last_block_id:blockId,lesson_location:blockId ? `${lessonId}:${blockId}` : lessonId});
    },[persist]);
    const submitKnowledgeCheck = useCallback(async (blockId: string,selectedOptions: string[]) => {
        if (runtime.readOnly) throw new Error('Training is read-only.');
        return queue.enqueue(async () => {
            const result = await runtime.submitKnowledgeCheck(blockId,selectedOptions);
            if (result.correct) knowledge.current.add(blockId);
            setState(p => ({...p,progress:result.progress})); return result;
        });
    },[runtime,queue,setState]);
    const retryFailed = useCallback(async () => { await queue.retryFailed(); setError(null); },[queue]);
    return { completedBlockIds,passedKnowledgeCheckIds,persist,completeBlock,saveBookmark,submitKnowledgeCheck,flush:queue.flush,retryFailed,pendingSaves,error,hasPendingSaves:queue.hasUnsavedProgress };
}
