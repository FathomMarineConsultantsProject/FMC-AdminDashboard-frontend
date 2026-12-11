import type { ScormCourse } from '../types/course.types';
import type { ScormProgress } from '../types/runtime.types';

export interface AssessmentProgressEntry { passed: boolean; bestScore: number }
export type AssessmentProgressMap = Readonly<Record<string, AssessmentProgressEntry>>;
export function requiredItems<T extends { is_mandatory: boolean }>(items: readonly T[]): T[] {
    const required = items.filter(item => item.is_mandatory);
    return required.length ? required : [...items];
}
/** Matches calculateScormRuntimeProgress on the backend. Only local modes should use this to score training. */
export function calculateProgress(course: ScormCourse, completedBlockIds: readonly string[], passedKnowledgeCheckIds: readonly string[], assessments: AssessmentProgressMap = {}): ScormProgress {
    const completed = new Set(completedBlockIds), knowledge = new Set(passedKnowledgeCheckIds);
    let total = 0, done = 0, assessmentCount = 0, passedCount = 0, scoreSum = 0;
    const completedLessons: string[] = [];
    const pending: ScormProgress['pending_items'] = [];
    for (const lesson of requiredItems(course.lessons)) {
        const base = { lesson_id: lesson.lesson_id, lesson_title: lesson.title };
        if (lesson.lesson_type === 'assessment') {
            total++; assessmentCount++;
            const record = assessments[lesson.lesson_id];
            scoreSum += record?.bestScore ?? 0;
            if (record?.passed) { done++; passedCount++; completedLessons.push(lesson.lesson_id); }
            else pending.push({ ...base, reason: 'assessment_not_passed' });
            continue;
        }
        const required = requiredItems(lesson.blocks);
        if (!required.length) { total++; pending.push({ ...base, reason: 'lesson_has_no_content' }); continue; }
        let complete = true;
        for (const block of required) {
            total++;
            const isKnowledge = block.block_type === 'knowledge_check';
            if ((isKnowledge ? knowledge : completed).has(block.block_id)) done++;
            else { complete = false; pending.push({ ...base, block_id: block.block_id, reason: isKnowledge ? 'knowledge_check_not_passed' : 'block_not_completed' }); }
        }
        if (complete) completedLessons.push(lesson.lesson_id);
    }
    return { progress_percentage: total ? Number((done / total * 100).toFixed(2)) : 0,
        score_percentage: assessmentCount ? Number((scoreSum / assessmentCount).toFixed(2)) : null,
        total_required_items: total, total_completed_items: done, total_required_assessments: assessmentCount,
        passed_assessments: passedCount, completed_lesson_ids: completedLessons,
        passed_knowledge_check_ids: course.lessons.flatMap(l => l.blocks.filter(b => b.block_type === 'knowledge_check' && knowledge.has(b.block_id)).map(b => b.block_id)),
        pending_items: pending, ready_to_complete: total > 0 && total === done };
}
