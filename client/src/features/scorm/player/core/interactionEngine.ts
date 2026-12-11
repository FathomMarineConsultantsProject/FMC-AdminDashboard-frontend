/** Serializable partial UI state. Completion remains a separate runtime operation. */
export interface InteractionState { reviewed_indexes?: number[]; current_index?: number; position_seconds?: number; played_ranges?: Array<[number,number]> }
export type InteractionMap = Record<string, InteractionState>;
export function markReviewed(state: InteractionState, index: number, total: number): InteractionState {
    if (!Number.isInteger(index) || index < 0 || index >= total) return state;
    return { ...state, current_index: index, reviewed_indexes: [...new Set([...(state.reviewed_indexes ?? []).filter(i => Number.isInteger(i) && i >= 0 && i < total), index])].sort((a,b) => a-b) };
}
export function allReviewed(state: InteractionState, total: number): boolean {
    return total > 0 && new Set((state.reviewed_indexes ?? []).filter(i => Number.isInteger(i) && i >= 0 && i < total)).size === total;
}
export function mergePlayedRanges(ranges: readonly (readonly [number,number])[], duration: number): Array<[number,number]> {
    if (!Number.isFinite(duration) || duration <= 0) return [];
    const sorted = ranges.filter(([a,b]) => Number.isFinite(a) && Number.isFinite(b) && a < b).map(([a,b]): [number,number] => [Math.max(0,a),Math.min(duration,b)]).filter(([a,b]) => a < b).sort((a,b) => a[0]-b[0]);
    const result: Array<[number,number]> = [];
    for (const range of sorted) {
        const last = result[result.length-1];
        if (last && range[0] <= last[1]) last[1] = Math.max(last[1],range[1]); else result.push(range);
    }
    return result;
}
export function playbackPercentage(ranges: readonly (readonly [number,number])[], duration: number): number {
    if (!Number.isFinite(duration) || duration <= 0) return 0;
    return Math.min(100, mergePlayedRanges(ranges,duration).reduce((sum,[a,b]) => sum+b-a,0)/duration*100);
}
export function mergeInteraction(map: InteractionMap, blockId: string, patch: Partial<InteractionState>): InteractionMap {
    return { ...map, [blockId]: { ...map[blockId], ...patch } };
}
