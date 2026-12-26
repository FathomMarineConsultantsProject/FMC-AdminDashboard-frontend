import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { useNavigate } from "react-router-dom";

import {
    getMyAssignedCourses,
    getAssignedAssessments,
} from "./api";

// =====================================================
// TYPES
// =====================================================

type Training = {
    course_id: string | number;
    title: string;
    department?: string | null;
    status?: string | null;
    completion_status?: string | null;
    enrolled_at?: string | null;
    completed_at?: string | null;
};

type Assessment = {
    assessment_id: string;
    title: string;
    category?: string | null;
    duration_minutes?: number | null;
    question_count?: number | string | null;
    due_date?: string | null;
    assigned_at?: string | null;
    linked_course_id?: string | number | null;
    can_take?: boolean | null;
    is_completed: boolean;
    attempt_status?: string | null;
    attempt_count?: number | null;
    allow_multiple_attempts?: boolean | null;
    max_attempts?: number | null;
};

type LoadState<T> = {
    loading: boolean;
    items: T[];
    error: string | null;
};

const initialState = <T,>(): LoadState<T> => ({
    loading: true,
    items: [],
    error: null,
});

// =====================================================
// HELPER FUNCTIONS
// =====================================================

const isTrainingCompleted = (item: Training) =>
    item.completion_status === "completed";

const isAssessmentCompleted = (item: Assessment) =>
    item.is_completed === true;

// Display pending assignments first
function sortPendingFirst<T>(
    items: T[],
    isCompleted: (item: T) => boolean
) {
    return [...items].sort(
        (a, b) =>
            Number(isCompleted(a)) -
            Number(isCompleted(b))
    );
}

// Format date
function formatDate(value?: string | null) {
    if (!value) return null;

    const date = new Date(
        /^\d{4}-\d{2}-\d{2}$/.test(value)
            ? `${value}T00:00:00`
            : value
    );

    if (Number.isNaN(date.getTime())) return null;

    return new Intl.DateTimeFormat("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    }).format(date);
}

// Check overdue assessment
function isOverdue(value?: string | null) {
    if (!value) return false;

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return false;

    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        const [year, month, day] = value
            .split("-")
            .map(Number);

        return (
            new Date(year, month - 1, day + 1).getTime() <=
            Date.now()
        );
    }

    return date.getTime() < Date.now();
}

// Check assessment attempt limit
function attemptsExhausted(item: Assessment) {
    const attempts = Number(item.attempt_count ?? 0);
    const maxAttempts = Number(item.max_attempts ?? 0);

    return (
        (
            item.allow_multiple_attempts === false &&
            attempts >= 1
        ) ||
        (
            maxAttempts > 0 &&
            attempts >= maxAttempts
        )
    );
}

// =====================================================
// STATUS BADGE
// =====================================================

function StatusBadge({
    completed,
}: {
    completed: boolean;
}) {
    return (
        <span
            className={`
                inline-flex items-center shrink-0
                rounded-full border px-3 py-1
                text-xs font-semibold
                ${
                    completed
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : "bg-amber-50 text-amber-700 border-amber-200"
                }
            `}
        >
            {completed ? "Completed" : "Pending"}
        </span>
    );
}

// =====================================================
// COMMON BUTTON STYLES
// =====================================================

const primaryButton = `
    inline-flex items-center justify-center
    shrink-0 rounded-lg bg-blue-700
    px-4 py-2 text-xs font-semibold text-white
    hover:bg-blue-800 transition-colors
`;

const secondaryButton = `
    inline-flex items-center justify-center
    shrink-0 rounded-lg border border-slate-200
    bg-white px-4 py-2 text-xs font-semibold
    text-slate-700 hover:bg-slate-50
    transition-colors
`;

// =====================================================
// ASSIGNMENT PANEL
// =====================================================

function AssignmentPanel({
    title,
    loading,
    error,
    count,
    children,
    retry,
    emptyMessage,
}: {
    title: string;
    loading: boolean;
    error: string | null;
    count: number;
    children: ReactNode;
    retry: () => void;
    emptyMessage: string;
}) {
    return (
        <section className="min-w-0 rounded-xl border border-slate-200 bg-white overflow-hidden">

            {/* Header */}
            <div className="px-5 py-4 border-b border-slate-200 bg-slate-50">
                <h3 className="text-base font-bold text-slate-800">
                    {title}
                </h3>
            </div>

            {/* Loading */}
            {loading ? (
                <div
                    role="status"
                    className="p-4 space-y-3"
                >
                    <span className="sr-only">
                        Loading {title.toLowerCase()}
                    </span>

                    {[1, 2, 3].map((item) => (
                        <div
                            key={item}
                            className="animate-pulse p-4 rounded-lg border border-slate-100 space-y-3"
                        >
                            <div className="h-4 w-3/4 bg-slate-200 rounded" />

                            <div className="h-3 w-1/2 bg-slate-100 rounded" />

                            <div className="h-7 w-24 bg-slate-100 rounded" />
                        </div>
                    ))}
                </div>

            ) : error ? (

                /* Error */
                <div
                    role="alert"
                    className="p-8 text-center"
                >
                    <p className="text-sm text-red-600">
                        {error}
                    </p>

                    <button
                        type="button"
                        onClick={retry}
                        className={`${secondaryButton} mt-3`}
                    >
                        Try Again
                    </button>
                </div>

            ) : count === 0 ? (

                /* Empty */
                <div className="min-h-40 flex items-center justify-center p-6">
                    <p className="text-sm text-slate-500 text-center">
                        {emptyMessage}
                    </p>
                </div>

            ) : (

                /* Assignment List */
                <div className="max-h-[420px] overflow-y-auto divide-y divide-slate-100">
                    {children}
                </div>
            )}
        </section>
    );
}

// =====================================================
// MAIN COMPONENT
// =====================================================

const MyAssignments = () => {
    const navigate = useNavigate();

    const [training, setTraining] =
        useState<LoadState<Training>>(
            initialState<Training>()
        );

    const [assessments, setAssessments] =
        useState<LoadState<Assessment>>(
            initialState<Assessment>()
        );

    const [trainingRequest, setTrainingRequest] =
        useState(0);

    const [assessmentRequest, setAssessmentRequest] =
        useState(0);

    // =================================================
    // FETCH ASSIGNED TRAINING
    // =================================================

    useEffect(() => {
        const controller = new AbortController();

        const fetchTraining = async () => {
            setTraining(initialState<Training>());

            try {
                const response = await getMyAssignedCourses(
                    controller.signal
                );

                if (
                    !Array.isArray(response?.assigned_courses)
                ) {
                    throw new Error(
                        "Invalid training response"
                    );
                }

                if (controller.signal.aborted) return;

                setTraining({
                    loading: false,
                    items: response.assigned_courses,
                    error: null,
                });

            } catch (error) {
                if (controller.signal.aborted) return;

                console.error(
                    "Failed to fetch assigned training:",
                    error
                );

                setTraining({
                    loading: false,
                    items: [],
                    error: "Unable to load assigned training.",
                });
            }
        };

        fetchTraining();

        return () => controller.abort();

    }, [trainingRequest]);

    // =================================================
    // FETCH ASSIGNED ASSESSMENTS
    // =================================================

    useEffect(() => {
        const controller = new AbortController();

        const fetchAssessments = async () => {
            setAssessments(initialState<Assessment>());

            try {
                const response = await getAssignedAssessments(
                    controller.signal
                );

                if (
                    response?.success !== true ||
                    !Array.isArray(response.data)
                ) {
                    throw new Error(
                        "Invalid assessment response"
                    );
                }

                // Avoid duplicate assessment records
                const uniqueAssessments =
                    new Map<string, Assessment>();

                for (const item of response.data as Assessment[]) {
                    const existing = uniqueAssessments.get(
                        item.assessment_id
                    );

                    if (
                        !existing ||
                        (
                            item.can_take === true &&
                            existing.can_take !== true
                        )
                    ) {
                        uniqueAssessments.set(
                            item.assessment_id,
                            item
                        );
                    }
                }

                if (controller.signal.aborted) return;

                setAssessments({
                    loading: false,
                    items: Array.from(
                        uniqueAssessments.values()
                    ),
                    error: null,
                });

            } catch (error) {
                if (controller.signal.aborted) return;

                console.error(
                    "Failed to fetch assigned assessments:",
                    error
                );

                setAssessments({
                    loading: false,
                    items: [],
                    error: "Unable to load assigned assessments.",
                });
            }
        };

        fetchAssessments();

        return () => controller.abort();

    }, [assessmentRequest]);

    // =================================================
    // SORT ASSIGNMENTS
    // =================================================

    const assignedTraining = sortPendingFirst(
        training.items,
        isTrainingCompleted
    );

    const assignedAssessments = sortPendingFirst(
        assessments.items,
        isAssessmentCompleted
    );

    // =================================================
    // UI
    // =================================================

    return (
        <div className="w-full bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-5">

            <h2 className="text-lg font-bold text-slate-900">
                My Assignments
            </h2>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">

                {/* =====================================
                    ASSIGNED TRAINING
                ====================================== */}

                <AssignmentPanel
                    title="Assigned Training"
                    loading={training.loading}
                    error={training.error}
                    count={assignedTraining.length}
                    retry={() =>
                        setTrainingRequest((prev) => prev + 1)
                    }
                    emptyMessage="No training assigned to you."
                >
                    {assignedTraining.map((item) => {
                        const completed =
                            isTrainingCompleted(item);

                        const enrolledDate =
                            formatDate(item.enrolled_at);

                        const completedDate =
                            formatDate(item.completed_at);

                        return (
                            <div
                                key={item.course_id}
                                className="p-4 space-y-3 hover:bg-slate-50 transition-colors"
                            >

                                {/* Title and Status */}
                                <div className="flex items-start justify-between gap-3">

                                    <h4 className="text-sm font-semibold text-slate-900 min-w-0 break-words">
                                        {item.title}
                                    </h4>

                                    <StatusBadge
                                        completed={completed}
                                    />

                                </div>

                                {/* Details and Action */}
                                <div className="flex flex-wrap items-end justify-between gap-3">

                                    <div className="space-y-1">

                                        {item.department && (
                                            <p className="text-xs text-slate-500">
                                                {item.department}
                                            </p>
                                        )}

                                        {enrolledDate && (
                                            <p className="text-xs text-slate-500">
                                                Enrolled: {enrolledDate}
                                            </p>
                                        )}

                                        {completed && completedDate && (
                                            <p className="text-xs text-slate-500">
                                                Completed: {completedDate}
                                            </p>
                                        )}

                                    </div>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            navigate(
                                                `/training/view/${encodeURIComponent(
                                                    String(item.course_id)
                                                )}`
                                            )
                                        }
                                        className={
                                            completed
                                                ? secondaryButton
                                                : primaryButton
                                        }
                                    >
                                        {completed
                                            ? "View Training"
                                            : "Start Training"}
                                    </button>

                                </div>

                            </div>
                        );
                    })}
                </AssignmentPanel>

                {/* =====================================
                    ASSIGNED ASSESSMENTS
                ====================================== */}

                <AssignmentPanel
                    title="Assigned Assessments"
                    loading={assessments.loading}
                    error={assessments.error}
                    count={assignedAssessments.length}
                    retry={() =>
                        setAssessmentRequest(
                            (prev) => prev + 1
                        )
                    }
                    emptyMessage="No assessments assigned to you."
                >
                    {assignedAssessments.map((item) => {
                        const completed =
                            isAssessmentCompleted(item);

                        const dueDate =
                            formatDate(item.due_date);

                        const assignedDate =
                            formatDate(item.assigned_at);

                        const overdue =
                            !completed &&
                            isOverdue(item.due_date);

                        // Check linked training eligibility
                        const trainingRequired =
                            item.can_take === false ||
                            (
                                item.linked_course_id != null &&
                                item.can_take !== true
                            );

                        // Check if assessment can be opened
                        const canTakeAssessment =
                            !completed &&
                            !trainingRequired &&
                            item.attempt_status !== "submitted" &&
                            (
                                item.attempt_status === "in_progress" ||
                                !attemptsExhausted(item)
                            );

                        return (
                            <div
                                key={item.assessment_id}
                                className="p-4 space-y-3 hover:bg-slate-50 transition-colors"
                            >

                                {/* Title and Status */}
                                <div className="flex items-start justify-between gap-3">

                                    <h4 className="text-sm font-semibold text-slate-900 min-w-0 break-words">
                                        {item.title}
                                    </h4>

                                    <StatusBadge
                                        completed={completed}
                                    />

                                </div>

                                {/* Details and Action */}
                                <div className="flex flex-wrap items-end justify-between gap-3">

                                    <div className="space-y-1">

                                        {item.category && (
                                            <p className="text-xs text-slate-500">
                                                {item.category}
                                            </p>
                                        )}

                                        <div className="flex flex-wrap gap-2 text-xs text-slate-500">

                                            {item.question_count != null && (
                                                <span>
                                                    {item.question_count} Questions
                                                </span>
                                            )}

                                            {item.duration_minutes != null && (
                                                <span>
                                                    {item.duration_minutes} Minutes
                                                </span>
                                            )}

                                        </div>

                                        {dueDate && (
                                            <p
                                                className={`text-xs ${
                                                    overdue
                                                        ? "text-red-600 font-semibold"
                                                        : "text-slate-500"
                                                }`}
                                            >
                                                {overdue
                                                    ? "Overdue: "
                                                    : "Due: "}

                                                {dueDate}
                                            </p>
                                        )}

                                        {!dueDate && assignedDate && (
                                            <p className="text-xs text-slate-500">
                                                Assigned: {assignedDate}
                                            </p>
                                        )}

                                    </div>

                                    {/* Start assessment */}
                                    {canTakeAssessment && (
                                        <button
                                            type="button"
                                            onClick={() =>
                                                navigate(
                                                    `/assessments/${encodeURIComponent(
                                                        item.assessment_id
                                                    )}/take`
                                                )
                                            }
                                            className={primaryButton}
                                        >
                                            Take Assessment
                                        </button>
                                    )}

                                    {/* Open required training */}
                                    {!completed &&
                                        trainingRequired &&
                                        item.linked_course_id != null && (
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    navigate(
                                                        `/training/view/${encodeURIComponent(
                                                            String(item.linked_course_id)
                                                        )}`
                                                    )
                                                }
                                                className={secondaryButton}
                                            >
                                                Open Required Training
                                            </button>
                                        )}

                                    {/* Awaiting evaluation or attempt limit */}
                                    {!completed &&
                                        !trainingRequired &&
                                        !canTakeAssessment && (
                                            <p className="text-xs text-slate-500">
                                                {item.attempt_status === "submitted"
                                                    ? "Awaiting evaluation"
                                                    : "No attempts remaining"}
                                            </p>
                                        )}

                                </div>

                            </div>
                        );
                    })}
                </AssignmentPanel>

            </div>

        </div>
    );
};

export default MyAssignments;