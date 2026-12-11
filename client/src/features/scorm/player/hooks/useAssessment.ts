import { useCallback, useRef, useState } from 'react';
import { usePlayerContext } from '../context/PlayerContext';
import type { AssessmentAttempt, AssessmentAnswers, AssessmentResult, AssessmentResponse } from '../types/assessment.types';
import { validateSelection } from '../core/assessmentEngine';
import { getRuntimeSaveQueue } from '../core/saveQueue';
import { normalizeRuntimeError } from '../core/runtimeErrors';

/** Mount once above lifecycle screens. Unsubmitted answers remain in memory until exit/refresh. */
export function useAssessment() {
    const {runtime,setState} = usePlayerContext();
    const queue = getRuntimeSaveQueue(runtime);
    const [assessment,setAssessment] = useState<AssessmentAttempt | null>(null);
    const [answers,setAnswers] = useState<AssessmentAnswers>({});
    const [result,setResult] = useState<AssessmentResult | null>(null);
    const [starting,setStarting] = useState(false);
    const [submitting,setSubmitting] = useState(false);
    const [error,setError] = useState<string | null>(null);
    const [refreshError,setRefreshError] = useState<string | null>(null);
    const pending = useRef(false);
    const active = useRef<AssessmentAttempt | null>(null);
    const selected = useRef<AssessmentAnswers>({});
    const submitted = useRef<AssessmentResult | null>(null);
    const start = useCallback(async (lessonId: string) => {
        if (runtime.readOnly || pending.current) throw new Error('Assessment action unavailable.');
        pending.current=true; setStarting(true); setError(null); setRefreshError(null);
        try {
            const next = await queue.enqueue(() => runtime.startAssessment(lessonId));
            const reused = active.current?.assessment_attempt_id === next.assessment_attempt_id;
            if (!reused || next.submitted_answers) { selected.current=Object.fromEntries((next.submitted_answers??[]).map(r=>[r.question_id,r.selected_option_ids])); setAnswers(selected.current); }
            active.current=next; setAssessment(next); submitted.current=null; setResult(null);
            return next;
        } catch (err) { setError(normalizeRuntimeError(err).message); throw err; }
        finally { pending.current=false; setStarting(false); }
    },[runtime,queue]);
    const selectAnswer = useCallback((questionId: string, optionIds: string[]) => {
        const current = active.current;
        if (runtime.readOnly || !current || pending.current || submitted.current || (current.deadline_at!==null && Date.now() >= Date.parse(current.deadline_at))) return;
        const q=current.questions.find(item=>item.question_id===questionId);
        if (!q) throw new Error('Unknown assessment question.');
        if(current.submitted_answers?.some(r=>r.question_id===questionId))return;
        validateSelection(optionIds,q.options,q.question_type);
        selected.current={...selected.current,[questionId]:[...optionIds]}; setAnswers(selected.current);
    },[runtime]);
    const recordAnswer=useCallback((response:AssessmentResponse)=>{const current=active.current;if(!current)return;const next={...current,submitted_answers:[...(current.submitted_answers??[]).filter(r=>r.question_id!==response.question_id),response]};active.current=next;setAssessment(next);selected.current={...selected.current,[response.question_id]:response.selected_option_ids};setAnswers(selected.current);},[]);
    const submit = useCallback(async () => {
        if (submitted.current) return submitted.current;
        const current = active.current;
        if (runtime.readOnly || !current || pending.current) throw new Error('Assessment is not available for submission.');
        if (current.deadline_at!==null && (!Number.isFinite(Date.parse(current.deadline_at)) || Date.now() >= Date.parse(current.deadline_at))) throw new Error('Assessment deadline has expired.');
        pending.current=true; setSubmitting(true); setError(null); setRefreshError(null);
        const payload = {assessment_attempt_id:current.assessment_attempt_id,answers:current.questions.map(q=>({question_id:q.question_id,selected_option_ids:[...(selected.current[q.question_id]??[])]}))};
        try {
            return await queue.enqueue(async () => {
                if ((current.deadline_at!==null && Date.now() >= Date.parse(current.deadline_at))) throw new Error('Assessment deadline has expired.');
                const response=await runtime.submitAssessment(payload);
                // A confirmed submission must stay successful even if the following resume request fails.
                submitted.current=response; setResult(response);
                if (response.progress) setState(p=>({...p,progress:response.progress??p.progress}));
                try {
                    const refreshed=await runtime.resume();
                    setState(p=>({...p,attempt:refreshed.attempt,progress:refreshed.progress,session:refreshed.session,course:refreshed.course}));
                } catch (err) { setRefreshError(normalizeRuntimeError(err).message); }
                return response;
            });
        } catch (err) { setError(normalizeRuntimeError(err).message); throw err; }
        finally { pending.current=false; setSubmitting(false); }
    },[runtime,queue,setState]);
    const reset = useCallback(() => {
        if (pending.current) throw new Error('An assessment request is in progress.');
        active.current=null; selected.current={}; submitted.current=null; setAssessment(null); setAnswers({}); setResult(null); setError(null); setRefreshError(null);
    },[]);
    return {assessment,answers,result,starting,submitting,error,refreshError,start,selectAnswer,recordAnswer,submit,reset};
}
