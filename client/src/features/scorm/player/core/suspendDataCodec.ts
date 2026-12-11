import type { InteractionMap, InteractionState } from './interactionEngine';
export const SCORM12_SUSPEND_LIMIT = 4096;
export const ONLINE_SUSPEND_LIMIT = 16000;
export interface CompactAssessmentState { n: number; s: number; p: boolean; t: number | null }
/** Wire format used by the existing LocalRuntimeEngine. */
export interface CompactRuntimeState { v: 1; c: string; b: string; l: number; i: number; a: Record<string,CompactAssessmentState>; f: boolean; d: string | null }
export function encodeSuspendData(value: unknown, limit = SCORM12_SUSPEND_LIMIT): string {
    const serialized = JSON.stringify(value);
    if (typeof serialized !== 'string' || serialized.length > limit) throw new Error('Saved learning state exceeds the suspend-data limit.');
    return serialized;
}
export function encodeBlockBitmap(orderedIds: readonly string[], completedIds: readonly string[]): string {
    const completed = new Set(completedIds);
    return orderedIds.map(id => completed.has(id) ? '1' : '0').join('');
}
export function decodeBlockBitmap(bitmap: string, orderedIds: readonly string[]): string[] {
    if (bitmap.length !== orderedIds.length || !/^[01]*$/.test(bitmap)) throw new Error('Invalid completion bitmap.');
    return orderedIds.filter((_,i) => bitmap[i] === '1');
}
export function decodeRuntimeState(serialized: string, courseId: string, blockCount: number, lessonCount: number): CompactRuntimeState {
    const value: unknown = JSON.parse(serialized);
    if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Invalid saved runtime state.');
    const s = value as CompactRuntimeState;
    if (s.v !== 1 || s.c !== courseId || typeof s.b !== 'string' || s.b.length !== blockCount || !/^[01]*$/.test(s.b) || !Number.isInteger(s.l) || s.l < -1 || s.l >= lessonCount || !Number.isInteger(s.i) || s.i < -1 || s.i >= blockCount || typeof s.f !== 'boolean' || !s.a || typeof s.a !== 'object' || Array.isArray(s.a) || (s.d !== null && typeof s.d !== 'string')) throw new Error('Saved state is incompatible with this course.');
    for (const [key,r] of Object.entries(s.a)) {
        const i = Number(key);
        if (!Number.isInteger(i) || i < 0 || i >= lessonCount || String(i) !== key || !r || !Number.isInteger(r.n) || r.n < 0 || !Number.isFinite(r.s) || r.s < 0 || r.s > 100 || typeof r.p !== 'boolean' || (r.t !== null && (!Number.isFinite(r.t) || r.t <= 0 || r.n === 0 || r.p))) throw new Error('Invalid saved assessment state.');
    }
    return s;
}
export interface PlayerSuspendData { v: 1; interactions: InteractionMap }
/** Player-specific state inside attempt.suspend_data (or local engine's d field). */
export function decodePlayerSuspendData(serialized: string | null | undefined): PlayerSuspendData {
    if (!serialized) return { v: 1, interactions: {} };
    const raw: unknown = JSON.parse(serialized);
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new Error('Invalid player suspend data.');
    const data = raw as Partial<PlayerSuspendData>;
    if (data.v !== 1 || !data.interactions || typeof data.interactions !== 'object' || Array.isArray(data.interactions)) throw new Error('Unsupported player suspend data.');
    const entries: Array<[string,InteractionState]> = [];
    for (const [id,s] of Object.entries(data.interactions)) {
        if (!s || typeof s !== 'object' || Array.isArray(s)) throw new Error('Invalid interaction state.');
        const valid = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n) && n >= 0;
        if (s.reviewed_indexes !== undefined && (!Array.isArray(s.reviewed_indexes) || !s.reviewed_indexes.every(i => valid(i) && Number.isInteger(i)))) throw new Error('Invalid reviewed indexes.');
        if (s.current_index !== undefined && (!valid(s.current_index) || !Number.isInteger(s.current_index))) throw new Error('Invalid interaction index.');
        if (s.position_seconds !== undefined && !valid(s.position_seconds)) throw new Error('Invalid media position.');
        if (s.played_ranges !== undefined && (!Array.isArray(s.played_ranges) || !s.played_ranges.every(r => Array.isArray(r) && r.length === 2 && valid(r[0]) && valid(r[1]) && r[0] < r[1]))) throw new Error('Invalid media ranges.');
        entries.push([id,s]);
    }
    return { v: 1, interactions: Object.fromEntries(entries) };
}
