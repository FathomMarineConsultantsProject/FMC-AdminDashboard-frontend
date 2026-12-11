import type { AxiosInstance, AxiosResponse } from "axios";
import { resolveScormBasePath, ScormApiResponseError } from "../../../services/scormRuntimeApi";

// Authoring DTOs: raw backend records, NOT learner-facing runtime content.
import type { BlockType, CreateCoursePayload, UpdateCoursePayload, CourseRecord, CourseListQuery, CourseListResponse, CreateLessonPayload, UpdateLessonPayload, LessonRecord, CreateBlockPayload, UpdateBlockPayload, BlockRecord, BlockDetail, CreateQuestionPayload, UpdateQuestionPayload, QuestionRecord, AssessmentSettings, QuestionListResponse, CourseDetail, ValidationReport, PackageDownload, ScormBuilderApiOptions } from "./builderApi.types";
import api from "../../../../../config/axios";
type Envelope<T> = { success: boolean; message: string; data?: T };
function assertSuccess<T>(response: AxiosResponse<T>): T {
    const data = response.data;
    const body = data && typeof data === "object" ? data as Record<string, unknown> : {};
    if (response.status < 200 || response.status >= 300 || body.success !== true) {
        throw new ScormApiResponseError(response, typeof body.message === "string" ? body.message : "Invalid SCORM response.");
    }
    return data;
}
function unwrap<T>(response: AxiosResponse<Envelope<T>>): T {
    const envelope = assertSuccess(response);
    if (envelope.data == null) throw new ScormApiResponseError(response, "SCORM response is missing data.");
    return envelope.data;
}
function id(value: string): string {
    if (typeof value !== "string" || !value.trim() || value === "." || value === "..") throw new Error("SCORM resource ID is required.");
    return encodeURIComponent(value);
}
// Explicit request allowlists avoid sending database-only fields on PATCH.
function pick<T extends object>(source: T, keys: readonly string[]): Partial<T> {
    return Object.fromEntries(Object.entries(source).filter(([key, value]) => keys.includes(key) && value !== undefined)) as Partial<T>;
}
const courseFields = [
    "title",
    "description",
    "category",
    "learning_objectives",
    "target_audience",
    "ship_types",
    "language",
    "estimated_duration_minutes",
    "cover_asset_id",
    "theme_config",
    "navigation_config",
    "completion_config"
] as const;

const lessonFields = ["title", "description", "lesson_type", "settings", "estimated_duration_minutes", "is_mandatory"] as const;
const blockFields = ["block_type", "block_variant", "content", "settings", "styles", "is_mandatory", "assets"] as const;
const questionFields = ["question_type", "question_text", "options", "correct_answer", "correct_feedback", "incorrect_feedback", "marks", "settings"] as const;
const assessmentFields = ["passing_percentage", "maximum_attempts", "shuffle_questions", "shuffle_options", "show_feedback", "time_limit_minutes"] as const;
function blockBody(payload: CreateBlockPayload | UpdateBlockPayload) {
    return { ...pick(payload, blockFields), ...(payload.assets === undefined ? {} : { assets: payload.assets.map(a => pick(a, ["asset_id", "usage_role", "sort_order"])) }) };
}
function questionBody(payload: CreateQuestionPayload | UpdateQuestionPayload) {
    return { ...pick(payload, questionFields), ...(payload.options === undefined ? {} : { options: payload.options.map(o => pick(o, ["id", "text", "asset_id"])) }), ...(payload.settings === undefined ? {} : { settings: pick(payload.settings, ["image_asset_id", "shuffle_options", "show_feedback"]) }) };
}
function orderedIds(ids: readonly string[]): string[] {
    if (ids.some(value => typeof value !== "string" || !value.trim()) || new Set(ids).size !== ids.length) throw new Error("Reorder IDs must be nonempty and unique.");
    return [...ids];
}

/** Reuse the application's authenticated Axios instance. Authoring APIs are privileged. */
export function createScormBuilderApi(api: AxiosInstance, options: ScormBuilderApiOptions = {}) {
    const base = resolveScormBasePath(api, options.basePath);
    const url = (path: string) => `${base}${path}`;
    const course = (courseId: string) => `/courses/${id(courseId)}`;
    const lesson = (lessonId: string) => `/lessons/${id(lessonId)}`;
    const block = (blockId: string) => `/blocks/${id(blockId)}`;
    const question = (questionId: string) => `/questions/${id(questionId)}`;
    const get = async <T>(path: string, signal?: AbortSignal) => unwrap(await api.get<Envelope<T>>(url(path), { signal }));
    const post = async <T>(path: string, body: object, timeout?: number) => unwrap(await api.post<Envelope<T>>(url(path), body, timeout === undefined ? undefined : { timeout }));
    const patch = async <T>(path: string, body: object) => unwrap(await api.patch<Envelope<T>>(url(path), body));
    const remove = async <T>(path: string) => unwrap(await api.delete<Envelope<T>>(url(path)));
    return {
        // 1: creates only course metadata, not lessons or blocks.
        async createCourse(payload: CreateCoursePayload): Promise<CourseRecord> {
            const result = await post<{ course: CourseRecord }>("/courses", pick(payload, [...courseFields, "company_id"]));
            return result.course;
        },
        // 2: pagination metadata is outside the data array.
        async getCourses(query: CourseListQuery = {}, signal?: AbortSignal): Promise<CourseListResponse> {
            const response = await api.get<CourseListResponse>(url("/courses"), { params: pick(query, ["page", "limit", "search", "category", "company_id"]), signal });
            const result = assertSuccess(response);
            if (!Array.isArray(result.data) || !Number.isSafeInteger(result.total) || result.total < 0 || !Number.isInteger(result.page) || result.page < 1 || !Number.isInteger(result.limit) || result.limit < 1 || !Number.isInteger(result.total_pages) || result.total_pages < 0) {
                throw new ScormApiResponseError(response, "Invalid SCORM course pagination response.");
            }
            return result;
        },
        // 3: includes answer keys; authoring only. No top-level resolved asset URLs.
        getCourseById: (courseId: string, signal?: AbortSignal) => get<CourseDetail>(course(courseId), signal),
        // 4
        async updateCourse(courseId: string, payload: UpdateCoursePayload): Promise<CourseRecord> {
            const result = await patch<{ course: CourseRecord }>(course(courseId), pick(payload, courseFields));
            return result.course;
        },
        // 5
        duplicateCourse: (courseId: string, title?: string) => post<{ course: CourseRecord; source_course_id: string; duplicated_content: Record<string, number> }>(`${course(courseId)}/duplicate`, title === undefined ? {} : { title }),
        // 6 intentionally omitted: no E-Module deletion in current workflow.
        // 7–11: lesson authoring (content deletion is distinct from course deletion).
        createLesson: (courseId: string, payload: CreateLessonPayload) => post<LessonRecord>(`${course(courseId)}/lessons`, pick(payload, lessonFields)),
        updateLesson: (lessonId: string, payload: UpdateLessonPayload) => patch<LessonRecord>(lesson(lessonId), pick(payload, lessonFields)),
        deleteLesson: (lessonId: string) => remove<{ course_id: string; lesson_id: string; title: string; deleted_content: Record<string, number> }>(lesson(lessonId)),
        duplicateLesson: (lessonId: string, title?: string) => post<{ lesson: LessonRecord; source_lesson_id: string; duplicated_content: Record<string, number> }>(`${lesson(lessonId)}/duplicate`, title === undefined ? {} : { title }),
        reorderLessons: (courseId: string, lessonIds: readonly string[]) => patch<{ course_id: string; total_lessons: number; lessons: Pick<LessonRecord, "lesson_id" | "course_id" | "title" | "lesson_type" | "sort_order" | "is_mandatory">[] }>(`${course(courseId)}/lessons/reorder`, { lesson_ids: orderedIds(lessonIds) }),
        // 12–16: block authoring. Omit assets to retain links, [] to remove links.
        createBlock: (lessonId: string, payload: CreateBlockPayload) => post<BlockDetail>(`${lesson(lessonId)}/blocks`, blockBody(payload)),
        updateBlock: (blockId: string, payload: UpdateBlockPayload) => patch<BlockDetail>(block(blockId), blockBody(payload)),
        deleteBlock: (blockId: string) => remove<{ course_id: string; lesson_id: string; block_id: string; block_type: BlockType; deleted_content: Record<string, number> }>(block(blockId)),
        duplicateBlock: (blockId: string) => post<{ block: BlockDetail; source_block_id: string; duplicated_content: Record<string, number> }>(`${block(blockId)}/duplicate`, {}),
        reorderBlocks: (lessonId: string, blockIds: readonly string[]) => patch<{ lesson_id: string; total_blocks: number; blocks: Pick<BlockRecord, "block_id" | "lesson_id" | "block_type" | "block_variant" | "sort_order" | "is_mandatory">[] }>(`${lesson(lessonId)}/blocks/reorder`, { block_ids: orderedIds(blockIds) }),
        // 23–29: assessment authoring. Send numeric marks; image ID belongs in settings.
        createQuestion: (lessonId: string, payload: CreateQuestionPayload) => post<QuestionRecord>(`${lesson(lessonId)}/questions`, questionBody(payload)),
        getQuestions: (lessonId: string, signal?: AbortSignal) => get<QuestionListResponse>(`${lesson(lessonId)}/questions`, signal),
        getQuestionById: (questionId: string, signal?: AbortSignal) => get<QuestionRecord>(question(questionId), signal),
        updateQuestion: (questionId: string, payload: UpdateQuestionPayload) => patch<QuestionRecord>(question(questionId), questionBody(payload)),
        deleteQuestion: (questionId: string) => remove<{ question_id: string; lesson_id: string; course_id: string }>(question(questionId)),
        reorderQuestions: (lessonId: string, questionIds: readonly string[]) => patch<{ lesson_id: string; total_questions: number; questions: QuestionRecord[] }>(`${lesson(lessonId)}/questions/reorder`, { question_ids: orderedIds(questionIds) }),
        updateAssessmentSettings: (lessonId: string, payload: Partial<AssessmentSettings>) => patch<LessonRecord>(`${lesson(lessonId)}/assessment-settings`, pick(payload, assessmentFields)),
        // 30 not implemented in supplied controller; no preview endpoint assumed.
        // 31: success=true may still contain valid=false; inspect errors and warnings.
        validateCourse: (courseId: string) => post<ValidationReport>(`${course(courseId)}/validate`, {}),
        // 32: synchronous generation. No automatic retries; backend may still be working after a client timeout.
        exportCourse: (courseId: string) => post<PackageDownload>(`${course(courseId)}/export`, { scorm_standard: "1.2" }, options.exportTimeoutMs ?? 120_000),
        // 35: obtains a fresh signed URL, not ZIP bytes.
        downloadPackage: (packageId: string, signal?: AbortSignal) => get<PackageDownload>(`/packages/${id(packageId)}/download`, signal),
    };
}
export type ScormBuilderApi = ReturnType<typeof createScormBuilderApi>;

export const scormBuilderApi = createScormBuilderApi(api);
