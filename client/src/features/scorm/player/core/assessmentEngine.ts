import type { AuthoringQuestion, AuthoringLesson } from '../types/course.types';
import type { AssessmentAnswers, AssessmentResponse, LocalAssessmentEvaluation } from '../types/assessment.types';

export function isCorrectAnswer(selected: readonly string[], expected: readonly string[]): boolean {
    const s = new Set(selected), e = new Set(expected);
    return e.size > 0 && s.size === selected.length && e.size === expected.length && s.size === e.size && [...e].every(id => s.has(id));
}
export function validateSelection(selected: readonly string[], options: readonly { id: string }[], type: string): void {
    if (!Array.isArray(selected) || new Set(selected).size !== selected.length) throw new Error('Invalid or duplicate selected answers.');
    const allowed = new Set(options.map(o => o.id));
    if (selected.some(id => !allowed.has(id))) throw new Error('Unknown answer option.');
    if (type !== 'mcq_multiple' && selected.length > 1) throw new Error('Only one answer is allowed.');
}
export function getAssessmentSettings(lesson: AuthoringLesson) {
    const settings = lesson.settings ?? {};
    const passingPercentage = settings.passing_percentage ?? 80, maximumAttempts = settings.maximum_attempts === undefined ? 3 : settings.maximum_attempts, timeLimitMinutes = settings.time_limit_minutes === undefined ? null : settings.time_limit_minutes;
    if (!Number.isFinite(passingPercentage) || passingPercentage < 0 || passingPercentage > 100 || (maximumAttempts !== null && (!Number.isInteger(maximumAttempts) || maximumAttempts < 1)) || (timeLimitMinutes !== null && (!Number.isFinite(timeLimitMinutes) || timeLimitMinutes <= 0))) throw new Error('Invalid assessment settings.');
    return { passingPercentage, maximumAttempts, timeLimitMinutes, shuffleQuestions: settings.shuffle_questions ?? true, shuffleOptions: settings.shuffle_options ?? true, showFeedback: settings.show_feedback ?? true };
}
export function shuffle<T>(items: readonly T[], seed: string): T[] {
    let state = 2166136261;
    for (let i = 0; i < seed.length; i++) state = Math.imul(state ^ seed.charCodeAt(i), 16777619);
    state >>>= 0;
    const result = [...items];
    for (let i = result.length - 1; i > 0; i--) {
        state = (Math.imul(state,1664525) + 1013904223) >>> 0;
        const j = state % (i + 1); [result[i],result[j]] = [result[j],result[i]];
    }
    return result;
}
/** Local scoring only; the online mode must use API 43. */
export function evaluateAssessment(questions: readonly AuthoringQuestion[], answers: AssessmentAnswers, passingPercentage: number, showFeedback = true): LocalAssessmentEvaluation {
    if (!Number.isFinite(passingPercentage) || passingPercentage < 0 || passingPercentage > 100) throw new Error('Invalid passing percentage.');
    const ids = new Set(questions.map(q => q.question_id));
    if (ids.size !== questions.length || Object.keys(answers).some(id => !ids.has(id))) throw new Error('Invalid question IDs.');
    let total = 0, obtained = 0, correctCount = 0;
    const responses: AssessmentResponse[] = [];
    for (const q of questions) {
        const selected = answers[q.question_id] ?? [];
        validateSelection(selected, q.options, q.question_type);
        validateSelection(q.correct_answer, q.options, q.question_type);
        if (!q.correct_answer.length) throw new Error('Invalid answer key.');
        const marks = Math.round(Number(q.marks) * 100);
        if (!Number.isSafeInteger(marks) || marks <= 0) throw new Error('Invalid assessment marks.');
        const correct = isCorrectAnswer(selected, q.correct_answer);
        total += marks; if (correct) { obtained += marks; correctCount++; }
        responses.push({ question_id: q.question_id, selected_option_ids: [...selected], result: correct ? 'correct' : 'incorrect', marks_obtained: correct ? marks / 100 : 0, feedback: correct ? q.correct_feedback ?? null : q.incorrect_feedback ?? null });
    }
    if (!Number.isSafeInteger(total) || total <= 0) throw new Error('Invalid total assessment marks.');
    const score = Number((obtained / total * 100).toFixed(2));
    return { total_marks: total / 100, marks_obtained: obtained / 100, score_percentage: score, passed: score >= passingPercentage, correct_answers_count: correctCount, total_questions: questions.length, ...(showFeedback ? { responses } : {}) };
}
