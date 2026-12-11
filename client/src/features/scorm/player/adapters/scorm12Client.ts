import type { Scorm12Api } from '../types/scorm12.types';
import { findScormApi } from './findScormApi';

export class ScormRuntimeError extends Error {
    readonly operation: string;
    readonly errorCode: string;
    readonly diagnostic?: string;
    constructor(operation: string, errorCode: string, message: string, diagnostic?: string) {
        super(message);
        this.name = 'ScormRuntimeError';
        this.operation = operation;
        this.errorCode = errorCode;
        this.diagnostic = diagnostic;
    }
}
export interface Scorm12Client {
    readonly initialized: boolean;
    readonly finished: boolean;
    initialize(): void;
    get(element: string): string;
    set(element: string, value: string): void;
    commit(): void;
    finish(): void;
}
function successful(value: string | boolean) { return String(value).trim().toLowerCase() === 'true'; }
export function createScorm12Client(providedApi?: Scorm12Api): Scorm12Client {
    let api = providedApi ?? null as Scorm12Api | null;
    let initialized = false;
    let finished = false;
    function createError(operation: string) {
        let code = 'UNKNOWN';
        let description = `${operation} failed.`;
        let diagnostic: string | undefined;
        if (api) {
            try {
                code = String(api.LMSGetLastError());
                description = api.LMSGetErrorString(code) || description;
                diagnostic = api.LMSGetDiagnostic(code);
            } catch { /* Diagnostics are best effort. */ }
        }
        return new ScormRuntimeError(operation, code, description, diagnostic);
    }
    function requireActiveApi() {
        if (!api || !initialized || finished) throw new ScormRuntimeError('runtime', 'NOT_INITIALIZED', 'SCORM communication is not active.');
        return api;
    }
    return {
        get initialized() { return initialized; },
        get finished() { return finished; },
        initialize() {
            if (finished) throw new ScormRuntimeError('LMSInitialize', 'ALREADY_FINISHED', 'This SCORM communication session has ended.');
            if (initialized) return;
            api ??= findScormApi();
            if (!api) throw new ScormRuntimeError('LMSInitialize', 'SCORM_API_MISSING', 'The external LMS SCORM API was not found.');
            if (!successful(api.LMSInitialize(''))) throw createError('LMSInitialize');
            initialized = true;
        },
        get(element) {
            const active = requireActiveApi();
            const value = active.LMSGetValue(element);
            if (String(active.LMSGetLastError()) !== '0') throw createError(`LMSGetValue:${element}`);
            return String(value ?? '');
        },
        set(element, value) {
            if (!successful(requireActiveApi().LMSSetValue(element, value))) throw createError(`LMSSetValue:${element}`);
        },
        commit() {
            if (!successful(requireActiveApi().LMSCommit(''))) throw createError('LMSCommit');
        },
        finish() {
            if (finished || !initialized) return;
            if (!successful(requireActiveApi().LMSFinish(''))) throw createError('LMSFinish');
            finished = true;
            initialized = false;
        }
    };
}
