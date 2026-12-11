import type { ScormBlock, ScormCourse, ScormLesson } from '../types/course.types';
import { requiredItems } from './progressEngine';

export const sortLessons = (lessons: readonly ScormLesson[]) => [...lessons].sort((a,b) => a.sort_order - b.sort_order || a.lesson_id.localeCompare(b.lesson_id));
export const sortBlocks = (blocks: readonly ScormBlock[]) => [...blocks].sort((a,b) => a.sort_order - b.sort_order || a.block_id.localeCompare(b.block_id));
export function getNextLesson(lessons: readonly ScormLesson[], currentLessonId: string) {
    const ordered = sortLessons(lessons), index = ordered.findIndex(l => l.lesson_id === currentLessonId);
    return index < 0 ? null : ordered[index + 1] ?? null;
}
export function getPreviousLesson(lessons: readonly ScormLesson[], currentLessonId: string) {
    const ordered = sortLessons(lessons), index = ordered.findIndex(l => l.lesson_id === currentLessonId);
    return index > 0 ? ordered[index - 1] : null;
}
export function getVisibleBlocks(blocks: readonly ScormBlock[], completedBlockIds: readonly string[], gatingEnabled = true): ScormBlock[] {
    const ordered = sortBlocks(blocks);
    if (!gatingEnabled) return ordered;
    const done = new Set(completedBlockIds);
    const boundary = ordered.findIndex(b => b.block_type === 'divider' && b.block_variant === 'continue' && !done.has(b.block_id));
    return boundary < 0 ? ordered : ordered.slice(0, boundary + 1);
}
export function canCompleteDivider(blocks: readonly ScormBlock[], dividerId: string, completedBlockIds: readonly string[]): boolean {
    const ordered = sortBlocks(blocks), index = ordered.findIndex(b => b.block_id === dividerId && b.block_type === 'divider' && b.block_variant === 'continue');
    const required = new Set(requiredItems(ordered).map(b => b.block_id)), done = new Set(completedBlockIds);
    return index >= 0 && ordered.slice(0, index).filter(b => required.has(b.block_id)).every(b => done.has(b.block_id));
}
export interface NavigationState { currentLessonId: string | null; completedLessonIds: readonly string[]; completedBlockIds: readonly string[]; readOnly?: boolean; assessmentActive?: boolean }
/** A single policy for sidebar, search and footer. UI policy, not an authorization boundary. */
export function createNavigationPolicy(course: ScormCourse, state: NavigationState) {
    const lessons = sortLessons(course.lessons), done = new Set(state.completedLessonIds);
    const mode = course.navigation_config?.mode ?? 'sequential';
    const gating = !state.readOnly && course.navigation_config?.continue_gating_enabled !== false;
    const required = new Set(requiredItems(lessons).map(l => l.lesson_id));
    const currentIndex = lessons.findIndex(l => l.lesson_id === state.currentLessonId);
    function canNavigate(lesson: ScormLesson): boolean {
        const i = lessons.findIndex(l => l.lesson_id === lesson.lesson_id);
        if (i < 0) return false;
        if (state.readOnly) return true;
        if (state.assessmentActive && lesson.lesson_id !== state.currentLessonId) return false;
        if (i < currentIndex && course.navigation_config?.previous_navigation_enabled === false) return false;
        if (mode === 'free' || i === currentIndex || done.has(lesson.lesson_id)) return true;
        return lessons.slice(0,i).filter(l => required.has(l.lesson_id)).every(l => done.has(l.lesson_id));
    }
    function canOpenBlock(lesson: ScormLesson, block: ScormBlock): boolean {
        return canNavigate(lesson) && getVisibleBlocks(lesson.blocks, state.completedBlockIds, gating).some(b => b.block_id === block.block_id);
    }
    const next = state.currentLessonId ? getNextLesson(lessons, state.currentLessonId) : null;
    return { lessons, gatingEnabled: gating, canNavigate, canOpenBlock,
        canAdvance: next !== null && canNavigate(next), searchEnabled: course.navigation_config?.search_enabled !== false };
}
