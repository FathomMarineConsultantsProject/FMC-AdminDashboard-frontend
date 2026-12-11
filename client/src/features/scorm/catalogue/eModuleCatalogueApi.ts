import type {
    AxiosInstance
} from "axios";

import api from "../../../config/axios";

import {
    courseApi
} from "../builder/shared/api/courseApi";

import {
    scormBuilderApi
} from "../services/scormBuilderApi";

import {
    createScormRuntimeApi,
    resolveScormBasePath,
    ScormApiResponseError
} from "../services/scormRuntimeApi";

import type {
    MyScormAssignment,
    MyScormAssignmentsQuery
} from "../services/scormRuntimeApi";

import {
    canAuthorCourse,
    getStoredScormRole,
    isAuthor
} from "./eModulePermissions";

import type {
    AvailableCourseRecord,
    AvailableCoursesResponse,
    CataloguePage,
    CatalogueQuery,
    EModuleCatalogueItem,
    EnrollmentRequest,
    EnrollmentResponse,
    EnrollmentResult
} from "./eModuleCatalogue.types";


// =====================================================
// HELPER 1 — VALIDATE RESOURCE ID
// =====================================================

function segment(value: string): string {

    const uuidRegex =
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

    if (!uuidRegex.test(value)) {

        throw new Error(
            "A valid SCORM course ID is required."
        );
    }

    return encodeURIComponent(value);
}


// =====================================================
// HELPER 2 — NORMALIZE COURSE RECORD
//
// Converts backend course data into the catalogue
// format required by the frontend.
// =====================================================

function normalizeCourse(
    item: AvailableCourseRecord
): EModuleCatalogueItem {

    const role = getStoredScormRole();

    const canEdit = canAuthorCourse(
        role,
        item
    );

    const validityKnown =
        typeof item.valid === "boolean";

    return {

        ...item,

        // TARGET RANKS

        target_audience:
            Array.isArray(item.target_audience)
                ? [
                    ...new Set(
                        item.target_audience
                            .filter(
                                value =>
                                    typeof value === "string"
                            )
                            .map(value => value.trim())
                            .filter(Boolean)
                    )
                ]
                : [],

        // TARGET SHIP TYPES

        ship_types:
            Array.isArray(item.ship_types)
                ? [
                    ...new Set(
                        item.ship_types
                            .filter(
                                value =>
                                    typeof value === "string"
                            )
                            .map(value => value.trim())
                            .filter(Boolean)
                    )
                ]
                : [],

        cover_asset_id:
            item.cover_asset_id ?? null,

        cover_url:
            item.cover_url ?? null,

        course_scope:
            item.course_scope ??
            (
                item.company_id === null
                    ? "global"
                    : typeof item.company_id === "string"
                        ? "company"
                        : undefined
            ),

        valid:
            item.valid === true,

        validity_known:
            validityKnown,

        can_edit:
            canEdit,

        can_download:
            canEdit &&
            (item.can_download ?? true),

        can_start:
            item.can_start === true
    };
}


// =====================================================
// HELPER 3 — NORMALIZE PAGINATION
// =====================================================

function pagination(params: CatalogueQuery) {

    const page =

        Number.isSafeInteger(params.page) &&

            Number(params.page) > 0

            ? Number(params.page)

            : 1;

    const limit =

        Number.isSafeInteger(params.limit) &&

            Number(params.limit) > 0

            ? Math.min(
                100,
                Number(params.limit)
            )

            : 20;

    return {

        page,

        limit
    };
}


// =====================================================
// HELPER 4 — NORMALIZE CATALOGUE RESPONSE
//
// Current backend:
//
// {
//     success,
//     message,
//     count,
//     data
// }
//
// Future paginated backend:
//
// {
//     success,
//     message,
//     page,
//     limit,
//     total,
//     total_pages,
//     data
// }
// =====================================================

export function normalizeCataloguePage(

    response: AvailableCoursesResponse,

    params: CatalogueQuery = {}

): CataloguePage {

    const {

        page,

        limit

    } = pagination(params);


    // =============================================
    // VALIDATE RESPONSE
    // =============================================

    if (

        response.success !== true ||

        !Array.isArray(response.data)

    ) {

        throw new Error(

            response.message ||

            "Unable to load E-Modules."
        );
    }


    // =============================================
    // SERVER-SIDE PAGINATION
    //
    // Supports a future paginated catalogue API.
    // =============================================

    if (

        typeof response.page === "number" &&

        Number.isInteger(response.page) &&

        response.page > 0 &&


        typeof response.limit === "number" &&

        Number.isInteger(response.limit) &&

        response.limit > 0 &&


        typeof response.total === "number" &&

        Number.isInteger(response.total) &&

        response.total >= 0 &&


        typeof response.total_pages === "number" &&

        Number.isInteger(response.total_pages) &&

        response.total_pages >= 0

    ) {

        return {

            success: true,

            message: response.message,

            data:
                response.data.map(normalizeCourse),

            count: response.data.length,

            page: response.page,

            limit: response.limit,

            total: response.total,

            total_pages: response.total_pages
        };
    }


    // =============================================
    // CLIENT-SIDE SEARCH AND CATEGORY FILTERING
    //
    // Current backend returns the complete
    // authorized course list.
    // =============================================

    const search =

        params.search?.trim().toLowerCase() ?? "";

    const category =

        params.category?.trim() ?? "";

    const filtered = response.data.filter(item => {


        // SEARCH BY TITLE, DESCRIPTION AND CATEGORY

        const matchesSearch =

            !search ||

            [

                item.title,

                item.description,

                item.category

            ].some(value =>

                value?.toLowerCase().includes(search)
            );


        // CATEGORY FILTER

        const matchesCategory =

            !category ||

            category.toLowerCase() === "all" ||

            item.category === category;

        return (

            matchesSearch &&

            matchesCategory
        );
    });


    // =============================================
    // CLIENT-SIDE PAGINATION
    // =============================================

    const start =
        (page - 1) * limit;

    const end =
        start + limit;

    const data =

        filtered
            .slice(start, end)
            .map(normalizeCourse);


    // =============================================
    // RETURN NORMALIZED PAGINATED RESPONSE
    // =============================================

    return {

        success: true,

        message: response.message,

        data,

        count: data.length,

        page,

        limit,

        total: filtered.length,

        total_pages: Math.ceil(

            filtered.length / limit
        )
    };
}


// =====================================================
// E-MODULE CATALOGUE API
// =====================================================

export const eModuleCatalogueApi = {


    // =============================================
    // 1. GET ALL AVAILABLE E-MODULES
    //
    // NEW
    //
    // GET /courses/available
    //
    // Used by EModuleCataloguePanel.tsx
    // =============================================

    async listAllAvailable(

        signal?: AbortSignal

    ): Promise<EModuleCatalogueItem[]> {


        // RESOLVE API PREFIX

        const base =
            resolveScormBasePath(api);


        // FETCH AUTHORIZED COURSES

        const response =

            await api.get<AvailableCoursesResponse>(

                `${base}/courses/available`,

                {
                    signal
                }
            );


        // VALIDATE RESPONSE

        if (

            response.status < 200 ||

            response.status >= 300 ||

            response.data.success !== true ||

            !Array.isArray(response.data.data)

        ) {

            throw new ScormApiResponseError(

                response,

                response.data.message ||

                "Unable to load E-modules."
            );
        }


        // NORMALIZE COVER URLs AND PERMISSIONS

        return response.data.data.map(
            normalizeCourse
        );
    },


    // =============================================
    // 2. GET INDIVIDUAL AVAILABLE COURSE
    //
    // NEW
    //
    // Used by EModuleCoursePage.tsx
    //
    // Retrieves learner-authorized information.
    // Does not use the authoring course-details API.
    // =============================================

    async getAvailableCourse(

        courseId: string,

        signal?: AbortSignal,

        client: AxiosInstance = api

    ): Promise<EModuleCatalogueItem | null> {


        // VALIDATE COURSE ID

        segment(courseId);


        // RESOLVE API PREFIX

        const base =
            resolveScormBasePath(client);


        // FETCH LEARNER CATALOGUE

        const response =

            await client.get<AvailableCoursesResponse>(

                `${base}/courses/available`,

                {
                    signal
                }
            );


        // VALIDATE RESPONSE

        if (

            response.status < 200 ||

            response.status >= 300 ||

            response.data.success !== true ||

            !Array.isArray(response.data.data)

        ) {

            throw new ScormApiResponseError(

                response,

                response.data.message ||

                "Unable to load training."
            );
        }


        // FIND REQUESTED COURSE

        const item =
            response.data.data.find(

                course =>
                    course.course_id === courseId
            );


        // RETURN NORMALIZED COURSE

        return item

            ? normalizeCourse(item)

            : null;
    },


    // =============================================
    // 3. GET AVAILABLE TRAINING — PAGINATED
    //
    // EXISTING METHOD RETAINED
    //
    // GET /courses/available
    // =============================================

    async list(

        params: CatalogueQuery = {},

        signal?: AbortSignal

    ): Promise<CataloguePage> {

        try {


            // RESOLVE API PREFIX

            const base =
                resolveScormBasePath(api);


            // FETCH AVAILABLE COURSES

            const response =

                await api.get<AvailableCoursesResponse>(

                    `${base}/courses/available`,

                    {
                        params,
                        signal
                    }
                );


            // VALIDATE RESPONSE

            if (

                response.status < 200 ||

                response.status >= 300 ||

                response.data.success !== true

            ) {

                throw new ScormApiResponseError(

                    response,

                    response.data.message ||

                    "Unable to load E-Modules."
                );
            }


            // NORMALIZE PAGINATION

            return normalizeCataloguePage(

                response.data,

                params
            );

        } catch (error) {


            // =====================================
            // LEGACY AUTHORING FALLBACK
            //
            // Retained for backward compatibility.
            // =====================================

            const e = error as {

                response?: {

                    status?: number;

                    data?: {

                        message?: string;
                    };
                };
            };


            // CHECK IF CATALOGUE API IS UNAVAILABLE

            const unavailable =

                e.response?.status === 404 ||

                e.response?.status === 405 ||

                (

                    e.response?.status === 400 &&

                    /course.*id/i.test(

                        e.response?.data?.message ?? ""
                    )
                );


            // FALLBACK IS RESTRICTED TO AUTHORS

            if (

                signal?.aborted ||

                !unavailable ||

                !isAuthor(getStoredScormRole())

            ) {

                throw error;
            }


            // RETRIEVE AUTHOR'S COURSES

            const page =
                await courseApi.list(

                    params,

                    signal
                );


            // VALIDATE AUTHOR'S COURSES

            const data = await Promise.all(

                page.data.map(async course => {

                    let valid = false;

                    try {

                        const report =

                            await scormBuilderApi.validateCourse(

                                course.course_id
                            );

                        valid =

                            report.valid &&

                            Number(
                                course.total_assessments
                            ) === 1 &&

                            Number(
                                course.total_questions
                            ) > 0;

                    } catch {

                        // Fail closed if validation fails.
                    }


                    // NORMALIZE AUTHORING RECORD

                    return normalizeCourse({

                        course_id:
                            course.course_id,

                        company_id:
                            course.company_id,

                        title:
                            course.title,

                        description:
                            course.description,

                        category:
                            course.category,

                        learning_objectives:
                            course.learning_objectives ?? [],

                        target_audience:
                            course.target_audience ?? [],

                        ship_types:
                            course.ship_types ?? [],

                        language:
                            course.language,

                        estimated_duration_minutes:
                            course.estimated_duration_minutes,

                        cover_asset_id:
                            course.cover_asset_id,

                        cover_url: null,

                        valid,

                        can_edit: true,

                        can_download: valid,

                        can_start: false
                    });
                })
            );


            return {

                ...page,

                data
            };
        }
    },


    // =============================================
    // 4. SELF-ENROLLMENT AND RETAKE
    //
    // POST /courses/:courseId/enroll
    //
    // Normal enrollment:
    // {}
    //
    // Retake:
    // { retake: true }
    // =============================================

    async enroll(

        courseId: string,

        retake = false,

        client: AxiosInstance = api

    ): Promise<EnrollmentResult> {


        // RESOLVE API PREFIX

        const base =
            resolveScormBasePath(client);


        // BUILD REQUEST BODY

        const payload: EnrollmentRequest =

            retake

                ? {
                    retake: true
                }

                : {};


        // SEND ENROLLMENT REQUEST

        const response =

            await client.post<EnrollmentResponse>(

                `${base}/courses/${segment(courseId)}/enroll`,

                payload
            );


        // EXTRACT BACKEND RESPONSE
        //
        // Backend returns:
        // data.assignment.assignment_id

        const result =
            response.data.data;


        // VALIDATE ENROLLMENT RESPONSE

        if (

            response.status < 200 ||

            response.status >= 300 ||

            response.data.success !== true ||

            !result ||

            !result.assignment?.assignment_id ||

            result.assignment.status !== "active"

        ) {

            throw new ScormApiResponseError(

                response,

                response.data.message ||

                "Unable to start training."
            );
        }


        // NORMALIZE ENROLLMENT RESPONSE

        return {

            assignment_id:

                result.assignment.assignment_id,

            assignment:

                result.assignment,

            reused_assignment:

                result.reused_assignment === true,

            is_retake:

                result.is_retake === true,

            previous_assignment_id:

                result.previous_assignment_id ?? null,

            attempt_id:

                result.attempt_id,

            completion_status:

                result.completion_status
        };
    },


    // =============================================
    // 5. GET COURSE TRAINING STATE
    //
    // GET /assignments/my
    //
    // Priority:
    //
    // 1. Existing active assignment
    // 2. Latest historical assignment
    // 3. No assignment
    // =============================================

    async getCourseTrainingState(

        courseId: string,

        signal?: AbortSignal,

        client: AxiosInstance = api

    ): Promise<MyScormAssignment | null> {


        // VALIDATE COURSE ID

        segment(courseId);


        // INITIALIZE RUNTIME API

        const runtime =
            createScormRuntimeApi(client);


        // BUILD QUERY

        const query:

            MyScormAssignmentsQuery &

            {
                course_id: string;
            }

            = {

            course_id: courseId,

            page: 1,

            limit: 1,

            status: "active"
        };


        // =========================================
        // STEP 1 — FIND ACTIVE ASSIGNMENT
        // =========================================

        const active =

            await runtime.getMyAssignments(

                query,

                signal
            );

        if (active.data[0]) {

            return active.data[0];
        }


        // =========================================
        // STEP 2 — FIND LATEST HISTORICAL ASSIGNMENT
        // =========================================

        const latest =

            await runtime.getMyAssignments(

                {
                    ...query,

                    status: "all"
                },

                signal
            );


        // =========================================
        // STEP 3 — RETURN CURRENT TRAINING STATE
        // =========================================

        return latest.data[0] ?? null;
    },

    async delete(courseId: string): Promise<void> {

        const base = resolveScormBasePath(api);

        const response = await api.delete<{
            success: boolean;
            message: string;
        }>(
            `${base}/courses/${segment(courseId)}`
        );

        if (
            response.status < 200 ||
            response.status >= 300 ||
            response.data.success !== true
        ) {
            throw new ScormApiResponseError(
                response,
                response.data.message ||
                "Unable to delete E-module."
            );
        }
    }
};



    