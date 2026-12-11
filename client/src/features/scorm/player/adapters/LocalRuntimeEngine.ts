import type { AuthoringCourse, AuthoringLesson, AuthoringQuestion, ScormCourse, ScormQuestion } from '../types/course.types';
import type { AssessmentAttempt, AssessmentResult, AssessmentResponse, SubmitAssessmentPayload } from '../types/assessment.types';
import type { ScormAttempt, ScormAssignment, ScormSession, ScormProgress, SaveProgressPayload, ResumeAttemptResponse } from '../types/runtime.types';
import type { RuntimeAdapter } from '../types/adapter.types';

interface LocalAssessmentState { n: number; s: number; p: boolean; t: number | null; r?: Record<string, number[]> }
interface LocalState {
    v: 1; c: string; b: string; l: number; i: number;
    a: Record<string, LocalAssessmentState>; f: boolean; d: string | null;
}
interface LocalRuntimeOptions {
    readOnly?: boolean; completed?: boolean; passed?: boolean;
    previousTimeSeconds?: number; previousScore?: number | null;
}
export interface LocalRuntimeEngine extends RuntimeAdapter {
    serialize(): string;
    restore(serialized: string): void;
    getSessionTime(): number;
}
const nowISO = () => new Date().toISOString();
const round2 = (value: number) => Number(value.toFixed(2));
function requiredItems<T extends { is_mandatory: boolean }>(items: T[]): T[] {
    const mandatory = items.filter(item => item.is_mandatory);
    return mandatory.length ? mandatory : items;
}
function asStringArray(value: unknown): string[] {
    if (!Array.isArray(value) || !value.every(item => typeof item === 'string')) throw new Error('Invalid answer configuration.');
    return value;
}
export function isCorrectAnswer(selected: string[], expected: string[]): boolean {
    const s = new Set(selected), e = new Set(expected);
    return s.size === selected.length && e.size === expected.length && s.size === e.size && [...e].every(id => s.has(id));
}
function validateSelection(selected: string[], options: Array<{ id: string }>, type: string) {
    if (!Array.isArray(selected) || new Set(selected).size !== selected.length) throw new Error('Invalid or duplicate selected answers.');
    const allowed = new Set(options.map(o => o.id));
    if (selected.some(id => !allowed.has(id))) throw new Error('Unknown answer option.');
    if (type !== 'mcq_multiple' && selected.length > 1) throw new Error('Only one answer is allowed.');
}
function hashSeed(value: string) {
    let hash = 2166136261;
    for (let i = 0; i < value.length; i++) hash = Math.imul(hash ^ value.charCodeAt(i), 16777619);
    return hash >>> 0;
}
function shuffle<T>(items: T[], seed: string): T[] {
    const result = [...items];
    let state = hashSeed(seed);
    for (let i = result.length - 1; i > 0; i--) {
        state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
        const j = state % (i + 1);
        [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
}
function getAssessmentSettings(lesson: AuthoringLesson) {
    const settings = lesson.settings ?? {};
    const passingPercentage = settings.passing_percentage ?? 80;
    const maximumAttempts = settings.maximum_attempts === undefined ? 3 : settings.maximum_attempts;
    const timeLimitMinutes = settings.time_limit_minutes === undefined ? null : settings.time_limit_minutes;
    if (!Number.isFinite(passingPercentage) || passingPercentage < 0 || passingPercentage > 100 ||
        (maximumAttempts !== null && (!Number.isInteger(maximumAttempts) || maximumAttempts < 1)) ||
        (timeLimitMinutes !== null && (!Number.isFinite(timeLimitMinutes) || timeLimitMinutes <= 0))) throw new Error('Invalid assessment settings.');
    return { passingPercentage, maximumAttempts, timeLimitMinutes,
        shuffleQuestions: settings.shuffle_questions ?? true,
        shuffleOptions: settings.shuffle_options ?? true, showFeedback: settings.show_feedback ?? true };
}

/** Local state is indexed against a stable, immutable packaged course. */
export function createLocalRuntimeEngine(source: AuthoringCourse, mode: 'preview' | 'scorm12', options: LocalRuntimeOptions = {}): LocalRuntimeEngine {
    const lessons = [...source.lessons].sort((a,b) => a.sort_order - b.sort_order || a.lesson_id.localeCompare(b.lesson_id))
        .map(lesson => ({ ...lesson,
            blocks: [...lesson.blocks].sort((a,b) => a.sort_order - b.sort_order || a.block_id.localeCompare(b.block_id)),
            questions: [...(lesson.questions ?? [])].sort((a,b) => (a.sort_order ?? 0) - (b.sort_order ?? 0) || a.question_id.localeCompare(b.question_id)) }));
    const blocks = lessons.flatMap(lesson => lesson.blocks);
    const blockIndexes = new Map(blocks.map((block,i) => [block.block_id,i]));
    const lessonIndexes = new Map(lessons.map((lesson,i) => [lesson.lesson_id,i]));
    const attemptId = `local:${source.course_id}`;
    const assignmentId = `local-assignment:${source.course_id}`;
    let session: ScormSession | null = null;
    let sessionStartedAt: number | null = null;
    let sessionEndedAt: number | null = null;
    let accumulatedSeconds = 0;
    let sessionSequence = 0;
    let completedAt: string | null = options.completed ? nowISO() : null;
    let everStarted = false;
    const submittedResults = new Map<string, AssessmentResult>();
    let state: LocalState = { v: 1, c: source.course_id, b: '0'.repeat(blocks.length), l: lessons.length ? 0 : -1, i: -1, a: {}, f: options.completed ?? false, d: null };

    // Do not expose assessment answer keys to the shared presentation components.
    const course: ScormCourse = { ...source, lessons: lessons.map(lesson => {
        const { questions, ...data } = lesson;
        return { ...data, total_questions: questions.length, blocks: lesson.blocks.map(block => {
            if (block.block_type !== 'knowledge_check') return block;
            const raw = Array.isArray(block.content.options) ? block.content.options : [];
            return { ...block, content: { question: block.content.question, options: raw.map(option => ({ id: option.id, text: option.text, asset_id: option.asset_id })) } };
        }) };
    }) };
    function isReadOnly() { return Boolean(options.readOnly || options.completed || state.f); }
    function requireActive() {
        if (isReadOnly()) throw new Error('Training is in read-only mode.');
        if (!session) throw new Error('Learning session is unavailable.');
    }
    function isBlockComplete(id: string) { const i = blockIndexes.get(id); return i !== undefined && state.b[i] === '1'; }
    function completeBlock(id: string) {
        const i = blockIndexes.get(id);
        if (i === undefined) throw new Error('Unknown learning block.');
        state.b = state.b.slice(0,i) + '1' + state.b.slice(i+1);
    }
    // Match the backend: mandatory lessons and blocks, falling back to all if none are marked mandatory.
    function calculateProgress(): ScormProgress {
        let total = 0, done = 0, assessments = 0, passed = 0, scoreSum = 0;
        const completedLessonIds: string[] = [];
        const pending: ScormProgress['pending_items'] = [];
        for (const lesson of requiredItems(lessons)) {
            const base = { lesson_id: lesson.lesson_id, lesson_title: lesson.title };
            if (lesson.lesson_type === 'assessment') {
                total++; assessments++;
                const record = state.a[String(lessonIndexes.get(lesson.lesson_id))];
                scoreSum += record?.s ?? 0;
                if (record?.p) { done++; passed++; completedLessonIds.push(lesson.lesson_id); }
                else pending.push({ ...base, reason: 'assessment_not_passed' });
                continue;
            }
            const required = requiredItems(lesson.blocks);
            if (!required.length) { total++; pending.push({ ...base, reason: 'lesson_has_no_content' }); continue; }
            let lessonComplete = true;
            for (const block of required) {
                total++;
                if (isBlockComplete(block.block_id)) done++;
                else { lessonComplete = false; pending.push({ ...base, block_id: block.block_id, reason: block.block_type === 'knowledge_check' ? 'knowledge_check_not_passed' : 'block_not_completed' }); }
            }
            if (lessonComplete) completedLessonIds.push(lesson.lesson_id);
        }
        return { progress_percentage: total ? round2(done / total * 100) : 0,
            score_percentage: assessments ? round2(scoreSum / assessments) : null,
            total_required_items: total, total_completed_items: done, total_required_assessments: assessments,
            passed_assessments: passed, completed_lesson_ids: completedLessonIds,
            passed_knowledge_check_ids: blocks.filter(b => b.block_type === 'knowledge_check' && isBlockComplete(b.block_id)).map(b => b.block_id),
            pending_items: pending, ready_to_complete: total > 0 && done === total };
    }
    function getSessionTime() {
        return sessionStartedAt === null ? 0 : Math.max(0, Math.floor(((sessionEndedAt ?? Date.now()) - sessionStartedAt) / 1000));
    }
    function closeSession() {
        if (!session) return;
        sessionEndedAt = Date.now(); accumulatedSeconds += getSessionTime(); session = null;
    }
    function getAttempt(): ScormAttempt {
        const progress = calculateProgress();
        return { attempt_id: attemptId, assignment_id: assignmentId, course_id: source.course_id, user_id: 0, attempt_number: 1,
            completion_status: state.f ? 'completed' : everStarted ? 'incomplete' : 'not_started',
            success_status: state.f && (options.completed ? options.passed : progress.total_required_assessments > 0) ? 'passed' : 'unknown',
            progress_percentage: state.f ? 100 : progress.progress_percentage,
            score_percentage: options.completed && options.previousScore != null ? options.previousScore : progress.score_percentage,
            last_lesson_id: lessons[state.l]?.lesson_id ?? null, last_block_id: blocks[state.i]?.block_id ?? null,
            lesson_location: `${state.l}:${state.i}`,
            progress_data: { completed_block_ids: blocks.filter(b => b.block_type !== 'knowledge_check' && isBlockComplete(b.block_id)).map(b => b.block_id),
                completed_lesson_ids: progress.completed_lesson_ids, total_required_items: progress.total_required_items, total_completed_items: progress.total_completed_items },
            suspend_data: state.d, total_time_seconds: (options.previousTimeSeconds ?? 0) + accumulatedSeconds + (session ? getSessionTime() : 0) };
    }
    function getAssignment(): ScormAssignment {
        return { assignment_id: assignmentId, course_id: source.course_id, user_id: 0, company_id: null, ship_id: null,
            assignment_type: 'individual', status: state.f ? 'completed' : 'active', due_date: null, completed_at: completedAt };
    }
    function getSnapshot(): ResumeAttemptResponse {
        const progress = calculateProgress();
        return { course, assignment: getAssignment(), attempt: getAttempt(), session: session ? { ...session } : null,
            progress: { ...progress, progress_percentage: state.f ? 100 : progress.progress_percentage },
            requires_new_session: !session && !isReadOnly(), heartbeat_interval_seconds: 30 };
    }
    async function initialize() {
        if (!session && !isReadOnly()) {
            sessionStartedAt = Date.now(); sessionEndedAt = null; everStarted = true; sessionSequence++;
            session = { session_id: `${attemptId}:session:${sessionSequence}`, attempt_id: attemptId, status: 'active', started_at: nowISO(), last_heartbeat_at: nowISO(), ended_at: null, duration_seconds: 0, exit_reason: null };
        }
        return getSnapshot();
    }
    async function saveProgress(payload: SaveProgressPayload) {
        requireActive();
        let l = state.l, i = state.i;
        if (payload.last_lesson_id !== undefined) {
            const index = lessonIndexes.get(payload.last_lesson_id);
            if (index === undefined) throw new Error('Invalid lesson bookmark.');
            if (index !== l) i = -1;
            l = index;
        }
        if (payload.last_block_id !== undefined) {
            if (payload.last_block_id === null) i = -1;
            else {
                const index = blockIndexes.get(payload.last_block_id);
                if (index === undefined || !lessons[l]?.blocks.some(b => b.block_id === payload.last_block_id)) throw new Error('Invalid block bookmark.');
                i = index;
            }
        }
        const ids = payload.completed_block_ids ?? [];
        for (const id of ids) {
            const index = blockIndexes.get(id);
            if (index === undefined) throw new Error('Unknown completed block.');
            if (blocks[index].block_type === 'knowledge_check') throw new Error('Knowledge checks must be evaluated separately.');
        }
        for (const id of ids) completeBlock(id);
        state.l = l; state.i = i;
        if (payload.suspend_data !== undefined) state.d = payload.suspend_data;
        return { attempt: getAttempt(), progress: calculateProgress() };
    }
    function buildAssessmentAttempt(index: number, record: LocalAssessmentState, reused: boolean): AssessmentAttempt {
        const lesson = lessons[index];
        const settings = getAssessmentSettings(lesson);
        if (record.t === null) throw new Error('Assessment is not active.');
        const id = `${attemptId}:${index}:${record.n}`;
        const ordered = settings.shuffleQuestions ? shuffle(lesson.questions,id) : [...lesson.questions];
        const questions: ScormQuestion[] = ordered.map(q => ({ question_id: q.question_id, question_type: q.question_type,
            question_text: q.question_text, marks: Number(q.marks), image_asset_id: q.image_asset_id ?? q.settings?.image_asset_id ?? null,
            options: (settings.shuffleOptions && q.settings?.shuffle_options !== false ? shuffle(q.options,`${id}:${q.question_id}`) : [...q.options]).map(o => ({ id: o.id, text: o.text, asset_id: o.asset_id })) }));
        const deadline = settings.timeLimitMinutes === null ? null : record.t + settings.timeLimitMinutes * 60_000;
        return { assessment_attempt_id: id, attempt_id: attemptId, lesson_id: lesson.lesson_id, assessment_title: lesson.title,
            attempt_number: record.n, maximum_attempts: settings.maximumAttempts, passing_percentage: settings.passingPercentage,
            total_marks: round2(questions.reduce((sum,q) => sum + Number(q.marks),0)), total_questions: questions.length,
            started_at: new Date(record.t).toISOString(), deadline_at: deadline === null ? null : new Date(deadline).toISOString(), time_limit_minutes: settings.timeLimitMinutes,
            remaining_seconds: deadline === null ? null : Math.max(0,Math.floor((deadline-Date.now())/1000)), show_feedback: settings.showFeedback, reused_attempt: reused, questions, submitted_answers: Object.entries(record.r??{}).map(([idx,selected])=>{const q=lesson.questions[Number(idx)];return answerFeedback(q,selected.map(i=>q.options[i].id));}) };
    }
    async function startAssessment(lessonId: string) {
        requireActive();
        const index = lessonIndexes.get(lessonId);
        if (index === undefined) throw new Error('Assessment lesson not found.');
        const lesson = lessons[index];
        if (lesson.lesson_type !== 'assessment' || !lesson.questions.length) throw new Error('Assessment questions are unavailable.');
        const settings = getAssessmentSettings(lesson);
        const record = state.a[String(index)] ?? { n: 0, s: 0, p: false, t: null };
        if (record.p) throw new Error('Assessment has already been passed.');
        if (record.t !== null && (settings.timeLimitMinutes === null || Date.now() < record.t + settings.timeLimitMinutes * 60_000)) {
            state.l = index; state.i = -1; return buildAssessmentAttempt(index,record,true);
        }
        if (settings.maximumAttempts !== null && record.n >= settings.maximumAttempts) throw new Error('Maximum assessment attempts exceeded.');
        record.n++; record.t = Date.now(); record.r={}; state.a[String(index)] = record; state.l = index; state.i = -1;
        return buildAssessmentAttempt(index,record,false);
    }
    function answerFeedback(q:AuthoringQuestion,optionIds:string[]):AssessmentResponse {const correct=isCorrectAnswer(optionIds,q.correct_answer);return {question_id:q.question_id,selected_option_ids:[...optionIds],result:correct?'correct':'incorrect',marks_obtained:correct?Number(q.marks):0,correct_option_ids:q.correct_answer,feedback:correct?'Correct answer.':`Correct answer: ${q.options.filter(o=>q.correct_answer.includes(o.id)).map(o=>o.text).join(', ')}`};}
    async function submitAssessmentAnswer(assessmentId:string,questionId:string,optionIds:string[]):Promise<AssessmentResponse>{
        requireActive();const entry=Object.entries(state.a).find(([key,r])=>r.t!==null&&`${attemptId}:${key}:${r.n}`===assessmentId);
        if(!entry)throw new Error('Assessment attempt is not active.');const [key,r]=entry;const lesson=lessons[Number(key)], active=buildAssessmentAttempt(Number(key),r,true);
        if(active.deadline_at&&Date.now()>=Date.parse(active.deadline_at))throw new Error('Assessment deadline has expired.');
        const q=lesson.questions.find(q=>q.question_id===questionId);if(!q||optionIds.length!==1)throw new Error('Select one valid option.');validateSelection(optionIds,q.options,q.question_type);
        r.r??={};const qIndex=String(lesson.questions.indexOf(q));const existing=r.r[qIndex];if(existing){const selected=existing.map(i=>q.options[i].id);if(!isCorrectAnswer(selected,optionIds))throw new Error("Answer already locked.");return answerFeedback(q,selected);}
        r.r[qIndex]=optionIds.map(id=>q.options.findIndex(o=>o.id===id));return answerFeedback(q,optionIds);
    }
    async function submitAssessment(payload: SubmitAssessmentPayload): Promise<AssessmentResult> {
        const previous = submittedResults.get(payload.assessment_attempt_id);
        if (previous) return { ...previous, already_submitted: true };
        requireActive();
        const entry = Object.entries(state.a).find(([key,r]) => r.t !== null && `${attemptId}:${key}:${r.n}` === payload.assessment_attempt_id);
        if (!entry) throw new Error('Assessment attempt is not active.');
        const [key, record] = entry;
        const index = Number(key), lesson = lessons[index], settings = getAssessmentSettings(lesson);
        const active = buildAssessmentAttempt(index,record,true);
        if (active.deadline_at && Date.now() >= Date.parse(active.deadline_at)) throw new Error('Assessment deadline has expired.');
        const questionMap = new Map<string, AuthoringQuestion>(lesson.questions.map(q => [q.question_id,q]));
        const answers = new Map<string,string[]>();
        for (const answer of payload.answers) {
            const q = questionMap.get(answer.question_id);
            if (!q || answers.has(answer.question_id)) throw new Error('Invalid or duplicate question response.');
            validateSelection(answer.selected_option_ids,q.options,q.question_type);
            answers.set(answer.question_id, [...answer.selected_option_ids]);
        }
        let totalCents = 0, obtainedCents = 0, correctCount = 0;
        const responses: AssessmentResponse[] = [];
        for (const runtimeQuestion of active.questions) {
            const q = questionMap.get(runtimeQuestion.question_id)!;
            const locked=record.r?.[String(lesson.questions.indexOf(q))];if(!locked)throw new Error("Submit every answer first.");const selected=locked.map(i=>q.options[i].id);if(!isCorrectAnswer(selected,answers.get(q.question_id)??[]))throw new Error("Submitted answer cannot be changed.");
            const expected = asStringArray(q.correct_answer);
            if (!expected.length) throw new Error('Invalid answer key.');
            validateSelection(expected,q.options,q.question_type);
            const correct = isCorrectAnswer(selected,expected);
            const marks = Math.round(Number(q.marks)*100);
            if (!Number.isSafeInteger(marks) || marks <= 0) throw new Error('Invalid assessment marks.');
            totalCents += marks;
            const awarded = correct ? marks : 0;
            obtainedCents += awarded; if (correct) correctCount++;
            responses.push({ question_id: q.question_id, selected_option_ids: selected, result: correct ? 'correct' : 'incorrect', marks_obtained: awarded/100,
                feedback: correct ? q.correct_feedback ?? null : q.incorrect_feedback ?? null });
        }
        if (!Number.isSafeInteger(totalCents) || totalCents <= 0) throw new Error('Invalid total assessment marks.');
        const score = round2(obtainedCents/totalCents*100), passed = score >= settings.passingPercentage;
        const startedAt = record.t!;
        record.s = Math.max(record.s,score); record.p = passed; record.t = null; delete record.r;
        const result: AssessmentResult = { assessment: { assessment_attempt_id: active.assessment_attempt_id, attempt_id: attemptId, course_id: source.course_id,
            lesson_id: lesson.lesson_id, attempt_number: record.n, total_marks: totalCents/100, marks_obtained: obtainedCents/100, score_percentage: score,
            passing_percentage: settings.passingPercentage, status: passed ? 'passed' : 'failed', started_at: new Date(startedAt).toISOString(), submitted_at: nowISO(),
            duration_seconds: Math.max(0,Math.floor((Date.now()-startedAt)/1000)) }, passed, correct_answers_count: correctCount, total_questions: lesson.questions.length,
            attempts_remaining: settings.maximumAttempts === null ? null : Math.max(0,settings.maximumAttempts-record.n), progress: calculateProgress(), ...(settings.showFeedback ? { responses } : {}) };
        submittedResults.set(payload.assessment_attempt_id,result);
        return result;
    }
    async function submitKnowledgeCheck(blockId: string, selected: string[]) {
        requireActive();
        const index = blockIndexes.get(blockId);
        if (index === undefined || blocks[index].block_type !== 'knowledge_check') throw new Error('Invalid knowledge check block.');
        const block = blocks[index], content = block.content;
        if (!Array.isArray(content.options)) throw new Error('Invalid knowledge check options.');
        const choices = content.options.map(option => {
            if (!option || typeof option !== 'object' || typeof option.id !== 'string') throw new Error('Invalid answer option.');
            return { id: option.id };
        });
        validateSelection(selected,choices,block.block_variant);
        if (!selected.length) throw new Error('Select at least one answer.');
        const expected = asStringArray(content.correct_answer);
        if (!expected.length) throw new Error('Invalid answer key.');
        validateSelection(expected,choices,block.block_variant);
        const correct = isCorrectAnswer(selected,expected);
        if (correct) completeBlock(blockId);
        const feedback = correct ? content.correct_feedback : content.incorrect_feedback;
        return { correct, feedback: correct ? (typeof feedback==='string'?feedback:'Correct answer.') : `Correct answer: ${Array.isArray(content.options)?content.options.filter(o=>expected.includes(o.id)).map(o=>o.text).join(', '):''}`, progress: calculateProgress() };
    }
    async function heartbeat() {
        if (isReadOnly()) return;
        requireActive();
        if (session) { session.last_heartbeat_at = nowISO(); session.duration_seconds = getSessionTime(); }
    }
    async function finish() {
        if (state.f) return { attempt: getAttempt(), progress: getSnapshot().progress };
        requireActive();
        const progress = calculateProgress();
        if (!progress.ready_to_complete) throw new Error('Training completion requirements are incomplete.');
        state.f = true; completedAt = nowISO();
        for (const record of Object.values(state.a)) record.t = null;
        closeSession(); return { attempt: getAttempt(), progress };
    }
    function serialize() { return JSON.stringify(state); }
    function restore(serialized: string) {
        if (!serialized) return;
        let parsed: LocalState;
        try { parsed = JSON.parse(serialized); } catch { throw new Error('Invalid saved SCORM state.'); }
        if (!parsed || parsed.v !== 1 || parsed.c !== source.course_id || typeof parsed.b !== 'string' || parsed.b.length !== blocks.length || !/^[01]*$/.test(parsed.b) ||
            !Number.isInteger(parsed.l) || parsed.l < -1 || parsed.l >= lessons.length || !Number.isInteger(parsed.i) || parsed.i < -1 || parsed.i >= blocks.length ||
            (parsed.i >= 0 && !lessons[parsed.l]?.blocks.some(b => b.block_id === blocks[parsed.i].block_id)) ||
            typeof parsed.f !== 'boolean' || !parsed.a || typeof parsed.a !== 'object' || Array.isArray(parsed.a) || (parsed.d !== null && typeof parsed.d !== 'string')) throw new Error('Saved state is incompatible with this course.');
        for (const [key, record] of Object.entries(parsed.a)) {
            const index = Number(key);
            if (!Number.isInteger(index) || String(index) !== key || lessons[index]?.lesson_type !== 'assessment' || !record ||
                !Number.isInteger(record.n) || record.n < 0 || (getAssessmentSettings(lessons[index]).maximumAttempts !== null && record.n > (getAssessmentSettings(lessons[index]).maximumAttempts ?? Infinity)) || !Number.isFinite(record.s) || record.s < 0 || record.s > 100 ||
                typeof record.p !== 'boolean' || (record.t !== null && (!Number.isFinite(record.t) || record.t <= 0 || record.n === 0 || record.p))) throw new Error('Invalid saved assessment state.');
        }
        for(const [key,record] of Object.entries(parsed.a)){for(const [qi,selected] of Object.entries(record.r??{})){const q=lessons[Number(key)].questions[Number(qi)];if(!q||!Array.isArray(selected)||selected.length!==1||!selected.every(i=>Number.isInteger(i)&&i>=0&&i<q.options.length))throw new Error('Invalid saved question response.');}}
        state = { ...parsed, f: parsed.f || Boolean(options.completed) };
        everStarted = true;
        if (state.f) completedAt ??= nowISO();
    }
    return { mode, get readOnly() { return isReadOnly(); }, initialize, async resume() { return getSnapshot(); }, reconnect: initialize,
        saveProgress, startAssessment, submitAssessmentAnswer, submitAssessment, submitKnowledgeCheck, heartbeat, finish, async endSession() { closeSession(); }, serialize, restore, getSessionTime };
}
