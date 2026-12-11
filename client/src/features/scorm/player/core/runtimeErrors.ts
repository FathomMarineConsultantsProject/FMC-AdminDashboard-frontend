export type RuntimeErrorKind = 'network' | 'unauthorized' | 'forbidden' | 'not_found' | 'assignment_expired' | 'assignment_cancelled' | 'content_invalid' | 'scorm_api_missing' | 'runtime_error' | 'unknown' | 'session_expired' | 'assessment_expired' | 'assessment_exhausted' | 'conflict';
export interface NormalizedRuntimeError { type: RuntimeErrorKind; message: string; retryable: boolean; status?: number; code?: string }
const obj = (v: unknown): Record<string, unknown> => v !== null && typeof v === 'object' ? v as Record<string, unknown> : {};
const str = (v: unknown) => typeof v === 'string' ? v : '';
/** Axios-compatible structural inspection without importing Axios into the exported player. */
export function normalizeRuntimeError(error: unknown): NormalizedRuntimeError {
    const e = obj(error), response = obj(e.response), body = obj(response.data), data = obj(body.data);
    const status = typeof response.status === 'number' ? response.status : undefined;
    const code = str(e.errorCode) || str(body.code) || str(e.code) || undefined;
    const message = (str(body.message) || str(e.message)).toLowerCase();
    const make = (type: RuntimeErrorKind, message: string, retryable = false): NormalizedRuntimeError => ({ type, message, retryable, status, code });
    if (status === 401) return make('unauthorized','Sign in again to access this training.');
    if (status === 403) return make('forbidden','You do not have permission to access this training.');
    if (status === 404) return make('not_found','Training or assignment was not found.');
    if (/assignment.*(expired|deadline)/.test(message)) return make('assignment_expired','The training assignment has expired.');
    if (/assignment.*cancel/.test(message)) return make('assignment_cancelled','The training assignment was cancelled.');
    if (/assessment.*(deadline|time limit|expired)/.test(message)) return make('assessment_expired','The assessment deadline has expired.');
    if (/maximum assessment attempts|assessment.*attempts.*(exceed|exhaust)/.test(message)) return make('assessment_exhausted','Maximum assessment attempts exhausted.');
    if (data.requires_new_session === true || /learning session.*(expir|timed out|no longer active)|active learning session is required/.test(message)) return make('session_expired','Your learning session has expired. Resume training to continue.',true);
    if (code === 'SCORM_API_MISSING') return make('scorm_api_missing','Launch this training from a compatible LMS.');
    if (status === 422) return make('content_invalid','The training contains missing or invalid content.');
    if (status === 409) return make('conflict','The requested operation conflicts with the current training state.');
    if (status === 429 || (status !== undefined && status >= 500)) return make('network','The learning server is temporarily unavailable.',true);
    if (!status && (e.isAxiosError === true || code === 'ERR_NETWORK' || code === 'ECONNABORTED' || /network error|failed to fetch|connection lost/.test(message))) return make('network','Connection interrupted. Reconnect to continue.',true);
    if (e.name === 'ScormRuntimeError') return make('runtime_error','The external LMS could not confirm the learning operation.',code !== 'ALREADY_FINISHED' && code !== 'SUSPEND_DATA_LIMIT');
    return make('runtime_error','The learning operation could not be completed.');
}
