import type { Scorm12Api, ScormWindow } from '../types/scorm12.types';

function isScorm12Api(value: unknown): value is Scorm12Api {
    if (!value || (typeof value !== 'object' && typeof value !== 'function')) return false;
    const api = value as Partial<Scorm12Api>;
    return typeof api.LMSInitialize === 'function' && typeof api.LMSGetValue === 'function' &&
        typeof api.LMSSetValue === 'function' && typeof api.LMSCommit === 'function' &&
        typeof api.LMSFinish === 'function' && typeof api.LMSGetLastError === 'function' &&
        typeof api.LMSGetErrorString === 'function' && typeof api.LMSGetDiagnostic === 'function';
}
function searchWindow(start: Window | null): Scorm12Api | null {
    let current = start;
    const visited = new Set<Window>();
    for (let depth = 0; current && depth < 100; depth++) {
        if (visited.has(current)) break;
        visited.add(current);
        try {
            const candidate = (current as ScormWindow).API;
            if (isScorm12Api(candidate)) return candidate;
        } catch { /* Cross-origin access may be restricted. */ }
        try {
            if (!current.parent || current.parent === current) break;
            current = current.parent;
        } catch { break; }
    }
    return null;
}
export function findScormApi(): Scorm12Api | null {
    if (typeof window === 'undefined') return null;
    const parentApi = searchWindow(window);
    if (parentApi) return parentApi;
    try {
        if (window.opener && !window.opener.closed) return searchWindow(window.opener);
    } catch { /* Opener may be inaccessible. */ }
    return null;
}
