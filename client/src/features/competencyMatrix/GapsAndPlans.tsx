import React, {
    useState,
    useEffect,
    useMemo,
    useCallback
} from 'react';

import {
    getGapsOverview,
    getGapSeafarers,
    getGapSeafarerDetails,
    getDevelopmentPlans,
    createDevelopmentPlan,
    cancelDevelopmentPlan,
    signoffDevelopmentPlan
} from './api';

import {
    COMPETENCY_CATEGORIES,
    COMPETENCY_LEVEL_OPTIONS,
    VERIFICATION_METHOD_OPTIONS,
    SIGNOFF_REVIEW_INTERVAL_OPTIONS,
    RESPONSIBLE_ROLE_OPTIONS
} from './types';

import type {
    AdminFilters,
    CompetencyAdminFilters,
    CompetencyPagination,
    GapSeafarer,
    GapFilter,
    DevelopmentPlanDetails,
    DevelopmentPlanAction,
    DevelopmentPlanStatusFilter,
    CreateDevelopmentPlanPayload,
    ResponsibleUserOption,
    BigIntId,
    CompetencyCategory,
    CompetencyLevel,
    SignoffVerificationMethod,
    SignoffReviewInterval
} from './types';

// ============================================================
// PROPS
// ============================================================

interface GapsAndPlansProps {
    filters: AdminFilters;
    responsibleUsers?: ResponsibleUserOption[];
}

// ============================================================
// COMMON STYLES
// ============================================================

const CARD =
    'bg-white border border-slate-200 rounded-xl overflow-hidden';

const INPUT =
    'w-full rounded-md border border-slate-300 bg-[#F8FAFB] px-3 py-2.5 text-[16px] text-slate-800 outline-none focus:border-[#2D6B63]';

const BUTTON =
    'rounded-md border border-slate-300 bg-white px-4 py-2.5 text-[16px] font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed';

const PRIMARY_BUTTON =
    'rounded-md bg-[#153E46] px-4 py-2.5 text-[16px] font-medium text-white hover:bg-[#245E51] disabled:opacity-50 disabled:cursor-not-allowed';

const TH =
    'px-4 py-3 text-left text-[14px] font-semibold text-slate-600';

const TD =
    'px-4 py-4 text-[16px] text-slate-700 align-top';
// ============================================================
// HELPERS
// ============================================================

const formatNumber = (
    value: number | null | undefined
) => value == null
    ? '—'
    : Number(value).toLocaleString('en-US');

const formatDate = (value?: string | null) => {

    if (!value) return '—';

    const date = new Date(value);

    return Number.isNaN(date.getTime())
        ? '—'
        : date.toLocaleDateString('en-GB', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
            timeZone: 'UTC'
        });

};

const today = () => {

    const date = new Date();

    return [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, '0'),
        String(date.getDate()).padStart(2, '0')
    ].join('-');

};

const getErrorMessage = (error: unknown): string => {

    const err = error as {
        response?: {
            data?: {
                message?: string;
            };
        };
        message?: string;
    };

    return (
        err?.response?.data?.message ||
        err?.message ||
        'Something went wrong. Please try again.'
    );

};

const getCourseTitle = (
    course: {
        course_id: BigIntId;
        course_title?: string;
        title?: string;
    }
) => course.course_title ||
    course.title ||
    `Course #${course.course_id}`;

const getAssessmentTitle = (
    assessment: {
        assessment_id: string;
        assessment_title?: string;
        title?: string;
    }
) => assessment.assessment_title ||
    assessment.title ||
    assessment.assessment_id;

// ============================================================
// REUSABLE REQUEST HOOK
// ============================================================

function useRequest<T>(
    loader: (signal: AbortSignal) => Promise<T>
) {

    const [state, setState] = useState<{
        loader: typeof loader;
        data: T | null;
        loading: boolean;
        error: string | null;
    } | null>(null);

    useEffect(() => {

        const controller = new AbortController();

        setState({
            loader,
            data: null,
            loading: true,
            error: null
        });

        loader(controller.signal)
            .then(data => {

                if (controller.signal.aborted) return;

                setState({
                    loader,
                    data,
                    loading: false,
                    error: null
                });

            })
            .catch(error => {

                if (controller.signal.aborted) return;

                setState({
                    loader,
                    data: null,
                    loading: false,
                    error: getErrorMessage(error)
                });

            });

        return () => controller.abort();

    }, [loader]);

    if (state?.loader !== loader) {

        return {
            data: null,
            loading: true,
            error: null
        };

    }

    return state;

}

// ============================================================
// KPI CARD
// ============================================================

const KPICard = ({
    label,
    value,
    description,
    color = 'text-[#245E51]'
}: {
    label: string;
    value: number | string;
    description?: string;
    color?: string;
}) => (

    <div className={`${CARD} p-5`}>

        <p className="text-sm font-medium text-slate-600">
            {label}
        </p>

        <p className={`mt-2 text-3xl font-semibold ${color}`}>
            {value}
        </p>

        {description && (

            <p className="mt-1 text-sm text-slate-500">
                {description}
            </p>

        )}

    </div>

);

// ============================================================
// BAR CHART CARD
// ============================================================

const BarChartCard = ({
    title,
    rows
}: {
    title: string;
    rows: {
        key: string;
        label: string;
        value: number;
    }[];
}) => {

    const maxValue = Math.max(
        1,
        ...rows.map(row => row.value)
    );

    return (

        <div className={`${CARD} p-6`}>

            <h2 className="mb-5 text-lg font-semibold text-slate-900">
                {title}
            </h2>

            {rows.length === 0 ? (

                <p className="py-8 text-center text-sm text-slate-500">
                    No data available.
                </p>

            ) : (

                <div className="max-h-[350px] space-y-4 overflow-y-auto pr-1">

                    {rows.map(row => (

                        <div
                            key={row.key}
                            className="grid grid-cols-[minmax(0,1fr)_minmax(80px,1fr)_45px] items-center gap-3"
                        >

                            <span className="text-sm text-slate-700 break-words">
                                {row.label}
                            </span>

                            <div className="h-3 rounded bg-[#F0F0EA]">

                                <div
                                    className="h-full rounded bg-[#2D6B63]"
                                    style={{
                                        width: `${Math.max(
                                            0,
                                            Math.min(
                                                100,
                                                row.value / maxValue * 100
                                            )
                                        )}%`
                                    }}
                                />

                            </div>

                            <span className="text-right text-sm font-semibold text-slate-700">
                                {formatNumber(row.value)}
                            </span>

                        </div>

                    ))}

                </div>

            )}

        </div>

    );

};

// ============================================================
// CLEARANCE BADGE
// ============================================================

const ClearanceBadge = ({
    value
}: {
    value?: string;
}) => {

    const status = value
        ?.toLowerCase()
        .replace(/[\s-]+/g, '_');

    const config: Record<string, {
        label: string;
        color: string;
    }> = {

        ready: {
            label: 'Fully ready',
            color: 'bg-[#D4E5DB] text-[#245E51]'
        },

        fully_ready: {
            label: 'Fully ready',
            color: 'bg-[#D4E5DB] text-[#245E51]'
        },

        conditionally_ready: {
            label: 'Conditional',
            color: 'bg-[#F8E9C9] text-[#805B13]'
        },

        not_ready: {
            label: 'Not ready',
            color: 'bg-[#F4D8CF] text-[#963E2D]'
        },

        unassessed: {
            label: 'Unassessed',
            color: 'bg-slate-100 text-slate-600'
        }

    };

    const item = config[status || ''] || {
        label: value || '—',
        color: 'bg-slate-100 text-slate-600'
    };

    return (

        <span
            className={`inline-block whitespace-nowrap rounded px-2.5 py-1 text-xs font-medium ${item.color}`}
        >
            {item.label}
        </span>

    );

};

// ============================================================
// DEVELOPMENT PLAN STATUS BADGE
// ============================================================

const PlanStatusBadge = ({
    plan
}: {
    plan: DevelopmentPlanDetails;
}) => {

    const status =
        plan.effective_status || plan.status;

    const colors: Record<string, string> = {

        open:
            'bg-sky-100 text-sky-700',

        in_progress:
            'bg-[#F8E9C9] text-[#805B13]',

        awaiting_verification:
            'bg-purple-100 text-purple-700',

        completed:
            'bg-[#D4E5DB] text-[#245E51]',

        cancelled:
            'bg-slate-100 text-slate-600'

    };

    return (

        <div className="space-y-1">

            <span
                className={`inline-block rounded px-2.5 py-1 text-xs font-medium capitalize ${
                    colors[status] || 'bg-slate-100'
                }`}
            >

                {status.replace(/_/g, ' ')}

            </span>

            {(plan.is_overdue || plan.overdue) &&
                !['completed', 'cancelled'].includes(status) && (

                    <div className="text-xs font-medium text-red-700">
                        Overdue
                    </div>

                )}

        </div>

    );

};

// ============================================================
// PAGINATION
// ============================================================

const Pagination = ({
    pagination,
    page,
    count,
    onChange
}: {
    pagination?: CompetencyPagination;
    page: number;
    count: number;
    onChange: (page: number) => void;
}) => {

    const limit = pagination?.limit || 50;

    const hasMore = pagination?.has_more ??
        (
            pagination?.total_pages != null
                ? page < pagination.total_pages
                : pagination?.total != null
                    ? page * limit < pagination.total
                    : count === limit
        );

    return (

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 px-5 py-4">

            <span className="text-sm text-slate-500">

                Page {page}

                {pagination?.total_pages != null &&
                    pagination.total_pages > 0
                    ? ` of ${pagination.total_pages}`
                    : ''}

                {pagination?.total != null
                    ? ` · ${formatNumber(pagination.total)} records`
                    : ''}

            </span>

            <div className="flex gap-2">

                <button
                    type="button"
                    className={BUTTON}
                    disabled={page <= 1}
                    onClick={() => onChange(page - 1)}
                >
                    Previous
                </button>

                <button
                    type="button"
                    className={BUTTON}
                    disabled={!hasMore}
                    onClick={() => onChange(page + 1)}
                >
                    Next
                </button>

            </div>

        </div>

    );

};

// ============================================================
// COMMON MODAL
// ============================================================

const Modal = ({
    title,
    busy = false,
    onClose,
    children
}: {
    title: string;
    busy?: boolean;
    onClose: () => void;
    children: React.ReactNode;
}) => (

    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">

        <div
            role="dialog"
            aria-modal="true"
            aria-label={title}
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white shadow-xl"
        >

            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">

                <h2 className="text-xl font-semibold text-slate-900">
                    {title}
                </h2>

                <button
                    type="button"
                    aria-label="Close modal"
                    disabled={busy}
                    onClick={onClose}
                    className="text-2xl text-slate-400 hover:text-slate-700"
                >
                    ×
                </button>

            </div>

            <div className="p-6">
                {children}
            </div>

        </div>

    </div>

);

// ============================================================
// DEVELOPMENT PLAN MODAL
// ============================================================

const DevelopmentPlanModal = ({
    seafarer,
    scope,
    onClose,
    onSuccess
}: {
    seafarer: GapSeafarer;
    scope: CompetencyAdminFilters;
    onClose: () => void;
    onSuccess: () => void;
}) => {

    const [selectedGap, setSelectedGap] =
        useState('');

    const [selectedAction, setSelectedAction] =
        useState<DevelopmentPlanAction | null>(null);

    const [selectedCourse, setSelectedCourse] =
        useState('');

    // Responsible designation instead of user ID

    const [responsibleRole, setResponsibleRole] =
        useState<string>('Master');

    const [dueDate, setDueDate] =
        useState('');

    const [note, setNote] =
        useState('');

    const [saving, setSaving] =
        useState(false);

    const [error, setError] =
        useState<string | null>(null);

    // ========================================================
    // LOAD SEAFARER GAPS
    // ========================================================

    const loadDetails = useCallback(

        (signal: AbortSignal) =>
            getGapSeafarerDetails(
                seafarer.user_id,
                scope,
                signal
            ),

        [seafarer.user_id, scope]

    );

    const detailsRequest =
        useRequest(loadDetails);

    const details =
        detailsRequest.data;

    const courses =
        details?.pending_courses || [];

    const assessments =
        details?.failed_assessments || [];

    const gapOptions = [

        ...courses.map(course => ({

            key: `training:${course.course_id}`,

            type: 'training' as const,

            label: getCourseTitle(course),

            id: course.course_id

        })),

        ...assessments.map(assessment => ({

            key: `assessment:${assessment.assessment_id}`,

            type: 'assessment' as const,

            label: getAssessmentTitle(assessment),

            id: assessment.assessment_id

        }))

    ];

    const gap =
        gapOptions.find(item => item.key === selectedGap) ||
        gapOptions[0];

    const action = selectedAction ||
        (
            gap?.type === 'assessment'
                ? 'retake_assessment'
                : 'assign_course'
        );

    // ========================================================
    // CREATE DEVELOPMENT PLAN
    // ========================================================

    const handleSubmit = async (
        event: React.FormEvent
    ) => {

        event.preventDefault();

        if (saving) return;

        setError(null);

        if (!gap) {

            setError('Please select a competency gap.');

            return;

        }

        const responsible =
            responsibleRole.trim();

        if (!responsible) {

            setError(
                'Please select a responsible designation.'
            );

            return;

        }

        if (!dueDate || dueDate < today()) {

            setError('Please select a valid due date.');

            return;

        }

        // Send designation as text, not user ID

        const common = {

            user_id: seafarer.user_id,

            responsible_role: responsible,

            due_date: dueDate,

            note: note.trim() || null

        };

        let payload: CreateDevelopmentPlanPayload;

        // ====================================================
        // ACTION: RETAKE ASSESSMENT
        // ====================================================

        if (action === 'retake_assessment') {

            if (gap.type !== 'assessment') {

                setError(
                    'Retake assessment requires an assessment gap.'
                );

                return;

            }

            payload = {

                ...common,

                gap_type: 'assessment',

                gap_assessment_id: String(gap.id),

                action_type: 'retake_assessment',

                assessment_id: String(gap.id)

            };

        } else {

            // ================================================
            // ACTION: ASSIGN COURSE
            // ================================================

            const courseId =
                gap.type === 'training'
                    ? gap.id
                    : selectedCourse;

            if (!courseId) {

                setError(
                    'Please select a course to assign.'
                );

                return;

            }

            if (gap.type === 'training') {

                payload = {

                    ...common,

                    gap_type: 'training',

                    gap_course_id: gap.id,

                    action_type: 'assign_course',

                    course_id: courseId

                };

            } else {

                payload = {

                    ...common,

                    gap_type: 'assessment',

                    gap_assessment_id: String(gap.id),

                    action_type: 'assign_course',

                    course_id: courseId

                };

            }

        }

        setSaving(true);

        try {

            await createDevelopmentPlan(
                payload,
                scope
            );

            onSuccess();

        } catch (err) {

            setError(getErrorMessage(err));

        } finally {

            setSaving(false);

        }

    };

    // ========================================================
    // DEVELOPMENT PLAN MODAL UI
    // ========================================================

    return (

        <Modal
            title="Start a development plan"
            busy={saving}
            onClose={onClose}
        >

            <p className="mb-5 text-sm text-slate-600">

                {seafarer.full_name}

                {' · '}

                {seafarer.rank || 'No rank'}

                {' · '}

                {seafarer.ship_name || 'No vessel'}

            </p>

            {detailsRequest.loading ? (

                <p className="py-10 text-center text-slate-500">
                    Loading competency gaps...
                </p>

            ) : detailsRequest.error ? (

                <p className="text-sm text-red-600">
                    {detailsRequest.error}
                </p>

            ) : gapOptions.length === 0 ? (

                <p className="py-8 text-center text-slate-500">
                    No unresolved competency gaps found.
                </p>

            ) : (

                <form
                    onSubmit={handleSubmit}
                    className="space-y-5"
                >

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                        {/* Competency gap */}

                        <label className="min-w-0">

                            <span className="mb-2 block text-sm font-medium text-slate-600">
                                To improve
                            </span>

                            <select
                                className={INPUT}
                                value={gap?.key || ''}
                                disabled={saving}
                                onChange={event => {

                                    setSelectedGap(
                                        event.target.value
                                    );

                                    setSelectedAction(null);

                                    setSelectedCourse('');

                                }}
                                required
                            >

                                {gapOptions.map(item => (

                                    <option
                                        key={item.key}
                                        value={item.key}
                                    >
                                        {item.label}
                                    </option>

                                ))}

                            </select>

                        </label>

                        {/* Plan action */}

                        <label>

                            <span className="mb-2 block text-sm font-medium text-slate-600">
                                Action
                            </span>

                            <select
                                className={INPUT}
                                value={action}
                                disabled={saving}
                                onChange={event =>

                                    setSelectedAction(
                                        event.target.value as DevelopmentPlanAction
                                    )

                                }
                            >

                                <option
                                    value="assign_course"
                                    disabled={
                                        gap?.type === 'assessment' &&
                                        courses.length === 0
                                    }
                                >
                                    Assign the course
                                </option>

                                <option
                                    value="retake_assessment"
                                    disabled={gap?.type !== 'assessment'}
                                >
                                    Retake the assessment
                                </option>

                            </select>

                        </label>

                        {/* Course for assessment gap */}

                        {gap?.type === 'assessment' &&
                            action === 'assign_course' && (

                                <label className="sm:col-span-2">

                                    <span className="mb-2 block text-sm font-medium text-slate-600">
                                        Course to assign
                                    </span>

                                    <select
                                        required
                                        className={INPUT}
                                        value={selectedCourse}
                                        disabled={saving}
                                        onChange={event =>
                                            setSelectedCourse(
                                                event.target.value
                                            )
                                        }
                                    >

                                        <option value="">
                                            Select course
                                        </option>

                                        {courses.map(course => (

                                            <option
                                                key={course.course_id}
                                                value={String(course.course_id)}
                                            >
                                                {getCourseTitle(course)}
                                            </option>

                                        ))}

                                    </select>

                                </label>

                            )}

                        {/* Due date */}

                        <label>

                            <span className="mb-2 block text-sm font-medium text-slate-600">
                                Due date
                            </span>

                            <input
                                type="date"
                                className={INPUT}
                                min={today()}
                                value={dueDate}
                                disabled={saving}
                                required
                                onChange={event =>
                                    setDueDate(event.target.value)
                                }
                            />

                        </label>

                        {/* Responsible designation dropdown */}

                        <label>

                            <span className="mb-2 block text-sm font-medium text-slate-600">
                                Responsible
                            </span>

                            <select
                                className={INPUT}
                                value={responsibleRole}
                                disabled={saving}
                                required
                                onChange={event =>
                                    setResponsibleRole(
                                        event.target.value
                                    )
                                }
                            >

                                <option value="">
                                    Select responsible designation
                                </option>

                                {RESPONSIBLE_ROLE_OPTIONS.map(option => (

                                    <option
                                        key={option.value}
                                        value={option.value}
                                    >

                                        {option.label}

                                    </option>

                                ))}

                            </select>

                        </label>

                    </div>

                    {/* Note */}

                    <label className="block">

                        <span className="mb-2 block text-sm font-medium text-slate-600">
                            Note (optional)
                        </span>

                        <textarea
                            className={INPUT}
                            rows={3}
                            value={note}
                            disabled={saving}
                            placeholder="What good looks like"
                            onChange={event =>
                                setNote(event.target.value)
                            }
                        />

                    </label>

                    {error && (

                        <p
                            role="alert"
                            className="rounded-md bg-red-50 p-3 text-sm text-red-700"
                        >
                            {error}
                        </p>

                    )}

                    {/* Footer */}

                    <div className="flex justify-end gap-3">

                        <button
                            type="button"
                            className={BUTTON}
                            disabled={saving}
                            onClick={onClose}
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            className={PRIMARY_BUTTON}
                            disabled={saving}
                        >

                            {saving
                                ? 'Starting plan...'
                                : 'Start plan'}

                        </button>

                    </div>

                </form>

            )}

        </Modal>

    );

};

// ============================================================
// DEVELOPMENT PLAN SIGN-OFF MODAL
// ============================================================

const PlanSignoffModal = ({
    plan,
    scope,
    onClose,
    onSuccess
}: {
    plan: DevelopmentPlanDetails;
    scope: CompetencyAdminFilters;
    onClose: () => void;
    onSuccess: () => void;
}) => {

    const [competency, setCompetency] =
        useState<CompetencyCategory | ''>('');

    const [level, setLevel] =
        useState<CompetencyLevel>(3);

    const [assessor, setAssessor] =
        useState('');

    const [method, setMethod] =
        useState<SignoffVerificationMethod>(
            plan.action_type === 'retake_assessment'
                ? 'assessment_review'
                : 'training_review'
        );

    const [date, setDate] =
        useState(today());

    const [interval, setInterval] =
        useState<SignoffReviewInterval>(12);

    const [saving, setSaving] =
        useState(false);

    const [error, setError] =
        useState<string | null>(null);

    // ========================================================
    // SUBMIT SIGN-OFF
    // ========================================================

    const handleSubmit = async (
        event: React.FormEvent
    ) => {

        event.preventDefault();

        if (saving) return;

        setError(null);

        if (!competency || !assessor.trim()) {

            setError(
                'Competency and assessor name are required.'
            );

            return;

        }

        setSaving(true);

        try {

            await signoffDevelopmentPlan(

                plan.plan_id,

                {
                    competency,

                    competency_level: level,

                    assessor_name: assessor.trim(),

                    verification_method: method,

                    signoff_date: date,

                    review_interval_months: interval
                },

                scope

            );

            onSuccess();

        } catch (err) {

            setError(getErrorMessage(err));

        } finally {

            setSaving(false);

        }

    };

    // ========================================================
    // SIGN-OFF MODAL UI
    // ========================================================

    return (

        <Modal
            title="Verify development plan"
            busy={saving}
            onClose={onClose}
        >

            <p className="mb-5 text-sm text-slate-600">

                {plan.full_name || `User #${plan.user_id}`}

                {' · '}

                {plan.gap_title ||
                    plan.gap_course_title ||
                    plan.gap_assessment_title ||
                    `Plan #${plan.plan_id}`}

            </p>

            <form
                onSubmit={handleSubmit}
                className="space-y-5"
            >

                <fieldset
                    disabled={saving}
                    className="grid grid-cols-1 gap-4 sm:grid-cols-2"
                >

                    {/* Competency */}

                    <label>

                        <span className="mb-2 block text-sm font-medium text-slate-600">
                            Competency
                        </span>

                        <select
                            required
                            className={INPUT}
                            value={competency}
                            onChange={event =>
                                setCompetency(
                                    event.target.value as CompetencyCategory
                                )
                            }
                        >

                            <option value="">
                                Select competency
                            </option>

                            {COMPETENCY_CATEGORIES.map(item => (

                                <option
                                    key={item.value}
                                    value={item.value}
                                >
                                    {item.label}
                                </option>

                            ))}

                        </select>

                    </label>

                    {/* Level */}

                    <label>

                        <span className="mb-2 block text-sm font-medium text-slate-600">
                            Level
                        </span>

                        <select
                            className={INPUT}
                            value={level}
                            onChange={event =>
                                setLevel(
                                    Number(event.target.value) as CompetencyLevel
                                )
                            }
                        >

                            {COMPETENCY_LEVEL_OPTIONS.map(item => (

                                <option
                                    key={item.value}
                                    value={item.value}
                                >
                                    {item.label}
                                </option>

                            ))}

                        </select>

                    </label>

                    {/* Assessor */}

                    <label>

                        <span className="mb-2 block text-sm font-medium text-slate-600">
                            Assessor
                        </span>

                        <input
                            required
                            className={INPUT}
                            placeholder="Full name"
                            value={assessor}
                            onChange={event =>
                                setAssessor(event.target.value)
                            }
                        />

                    </label>

                    {/* Verification method */}

                    <label>

                        <span className="mb-2 block text-sm font-medium text-slate-600">
                            How it was checked
                        </span>

                        <select
                            className={INPUT}
                            value={method}
                            onChange={event =>
                                setMethod(
                                    event.target.value as SignoffVerificationMethod
                                )
                            }
                        >

                            {VERIFICATION_METHOD_OPTIONS.map(item => (

                                <option
                                    key={item.value}
                                    value={item.value}
                                >
                                    {item.label}
                                </option>

                            ))}

                        </select>

                    </label>

                    {/* Sign-off date */}

                    <label>

                        <span className="mb-2 block text-sm font-medium text-slate-600">
                            Date
                        </span>

                        <input
                            type="date"
                            className={INPUT}
                            value={date}
                            max={today()}
                            required
                            onChange={event =>
                                setDate(event.target.value)
                            }
                        />

                    </label>

                    {/* Review interval */}

                    <label>

                        <span className="mb-2 block text-sm font-medium text-slate-600">
                            Check again after
                        </span>

                        <select
                            className={INPUT}
                            value={interval}
                            onChange={event =>
                                setInterval(
                                    Number(event.target.value) as SignoffReviewInterval
                                )
                            }
                        >

                            {SIGNOFF_REVIEW_INTERVAL_OPTIONS.map(item => (

                                <option
                                    key={item.value}
                                    value={item.value}
                                >
                                    {item.label}
                                </option>

                            ))}

                        </select>

                    </label>

                </fieldset>

                {error && (

                    <p
                        role="alert"
                        className="rounded bg-red-50 p-3 text-sm text-red-700"
                    >
                        {error}
                    </p>

                )}

                <div className="flex justify-end gap-3">

                    <button
                        type="button"
                        className={BUTTON}
                        disabled={saving}
                        onClick={onClose}
                    >
                        Cancel
                    </button>

                    <button
                        type="submit"
                        className={PRIMARY_BUTTON}
                        disabled={saving}
                    >

                        {saving
                            ? 'Saving...'
                            : 'Sign off and complete'}

                    </button>

                </div>

            </form>

        </Modal>

    );

};

// ============================================================
// GAPS AND PLANS CONTENT
// ============================================================

const GapsAndPlansContent: React.FC<GapsAndPlansProps> = ({
    filters
}) => {

    // ========================================================
    // COMPANY AND SHIP SCOPE
    // ========================================================

    const scope = useMemo<CompetencyAdminFilters>(() => ({

        company_id:
            filters.company_id === 'All Companies'
                ? undefined
                : filters.company_id,

        ship_id: filters.ship_id,

        excludeTest: false

    }), [
        filters.company_id,
        filters.ship_id
    ]);

    // ========================================================
    // STATE
    // ========================================================

    const [search, setSearch] =
        useState('');

    const [debouncedSearch, setDebouncedSearch] =
        useState('');

    const [rank, setRank] =
        useState('');

    const [gapFilter, setGapFilter] =
        useState<GapFilter>('everyone');

    const [gapPage, setGapPage] =
        useState(1);

    const [planPage, setPlanPage] =
        useState(1);

    const [planStatus, setPlanStatus] =
        useState<DevelopmentPlanStatusFilter | ''>('');

    const [revision, setRevision] =
        useState(0);

    const [selectedSeafarer, setSelectedSeafarer] =
        useState<GapSeafarer | null>(null);

    const [selectedPlan, setSelectedPlan] =
        useState<DevelopmentPlanDetails | null>(null);

    const [cancellingId, setCancellingId] =
        useState<BigIntId | null>(null);

    const [message, setMessage] =
        useState<string | null>(null);

    const [actionError, setActionError] =
        useState<string | null>(null);

    // ========================================================
    // SEARCH DEBOUNCE
    // ========================================================

    useEffect(() => {

        const timer = window.setTimeout(() => {

            setDebouncedSearch(search.trim());

            setGapPage(1);

        }, 350);

        return () => window.clearTimeout(timer);

    }, [search]);

    // ========================================================
    // FETCH OVERVIEW
    // ========================================================

    const loadOverview = useCallback(

        (signal: AbortSignal) =>
            getGapsOverview(
                scope,
                signal
            ),

        [scope, revision]

    );

    // ========================================================
    // FETCH SEAFARERS WITH GAPS
    // ========================================================

    const loadSeafarers = useCallback(

        (signal: AbortSignal) =>

            getGapSeafarers(

                {
                    ...scope,

                    search: debouncedSearch || undefined,

                    rank: rank.trim() || undefined,

                    filter: gapFilter,

                    page: gapPage,

                    limit: 50
                },

                signal

            ),

        [
            scope,
            debouncedSearch,
            rank,
            gapFilter,
            gapPage,
            revision
        ]

    );

    // ========================================================
    // FETCH DEVELOPMENT PLANS
    // ========================================================

    const loadPlans = useCallback(

        (signal: AbortSignal) =>

            getDevelopmentPlans(

                {
                    ...scope,

                    status: planStatus || undefined,

                    page: planPage,

                    limit: 50
                },

                signal

            ),

        [
            scope,
            planStatus,
            planPage,
            revision
        ]

    );

    const overviewRequest =
        useRequest(loadOverview);

    const gapsRequest =
        useRequest(loadSeafarers);

    const plansRequest =
        useRequest(loadPlans);

    const summary =
        overviewRequest.data?.summary;

    const seafarers =
        gapsRequest.data?.data || [];

    const plans =
        plansRequest.data?.data || [];

    // ========================================================
    // REFRESH DATA
    // ========================================================

    const refresh = (successMessage?: string) => {

        setSelectedSeafarer(null);

        setSelectedPlan(null);

        setMessage(successMessage || null);

        setActionError(null);

        setRevision(previous => previous + 1);

    };

    // ========================================================
    // CANCEL DEVELOPMENT PLAN
    // ========================================================

    const handleCancelPlan = async (
        plan: DevelopmentPlanDetails
    ) => {

        if (cancellingId != null) return;

        if (!window.confirm(
            'Cancel this development plan? Existing course and assessment assignments may remain assigned.'
        )) {

            return;

        }

        setCancellingId(plan.plan_id);

        setActionError(null);

        try {

            await cancelDevelopmentPlan(
                plan.plan_id,
                scope
            );

            refresh(
                'Development plan cancelled.'
            );

        } catch (error) {

            setActionError(
                getErrorMessage(error)
            );

        } finally {

            setCancellingId(null);

        }

    };

    // ========================================================
    // PENDING COURSE SUMMARY
    // ========================================================

    const getPendingCourseSummary = (
        seafarer: GapSeafarer
    ) => {

        const courses =
            seafarer.pending_courses || [];

        if (!courses.length) {

            return seafarer.pending_course_count

                ? `${seafarer.pending_course_count} pending`

                : 'None';

        }

        const groups: Record<string, number> = {};

        courses.forEach(course => {

            const department =
                course.department || 'Other courses';

            groups[department] =
                (groups[department] || 0) + 1;

        });

        return Object.entries(groups)

            .map(([department, count]) =>
                `${department} ${count}`
            )

            .join(', ');

    };

    // ========================================================
    // EXPORT CSV
    // ========================================================

    const exportCSV = () => {

        const escape = (value: unknown) => {

            let text = String(value ?? '');

            // Prevent spreadsheet formula injection

            if (/^\s*[=+\-@]/.test(text)) {

                text = `'${text}`;

            }

            return `"${text.replace(/"/g, '""')}"`;

        };

        const rows = [

            [
                'Seafarer',

                'Rank',

                'Vessel',

                'Pending courses',

                'Failed assessments',

                'Clearance'
            ],

            ...seafarers.map(user => [

                user.full_name,

                user.rank,

                user.ship_name,

                getPendingCourseSummary(user),

                (user.failed_assessments || [])
                    .map(getAssessmentTitle)
                    .join('; '),

                user.clearance_status ||
                    user.readiness_status

            ])

        ];

        const csv = rows

            .map(row => row.map(escape).join(','))

            .join('\r\n');

        const url = URL.createObjectURL(

            new Blob(
                ['\uFEFF', csv],
                { type: 'text/csv;charset=utf-8;' }
            )

        );

        const link = document.createElement('a');

        link.href = url;

        link.download =
            `competency-gaps-page-${gapPage}.csv`;

        document.body.appendChild(link);

        link.click();

        link.remove();

        window.setTimeout(
            () => URL.revokeObjectURL(url),
            1000
        );

    };

    // ========================================================
    // QUICK FILTERS
    // ========================================================

    const gapFilters: {
        value: GapFilter;
        label: string;
        count?: number;
    }[] = [

        {
            value: 'everyone',

            label: 'Everyone',

            count: summary?.people_with_gaps
        },

        {
            value: 'failed_assessment',

            label: 'Failed a test',

            count: summary?.people_with_failed_assessments
        },

        {
            value: 'no_plan',

            label: 'No plan yet',

            count: summary?.people_without_plans
        }

    ];

    // ========================================================
    // MAIN PAGE UI
    // ========================================================

    return (

        <div className="space-y-6">

            {/* Success message */}

            {message && (

                <div
                    role="status"
                    className="rounded-lg bg-green-50 p-4 text-sm text-green-700"
                >
                    {message}
                </div>

            )}

            {/* Error message */}

            {actionError && (

                <div
                    role="alert"
                    className="rounded-lg bg-red-50 p-4 text-sm text-red-700"
                >
                    {actionError}
                </div>

            )}

            {/* ================================================
                1. OVERVIEW KPIS
            ================================================ */}

            {overviewRequest.error && (

                <div className="flex items-center justify-between rounded bg-red-50 p-4 text-sm text-red-700">

                    {overviewRequest.error}

                    <button
                        type="button"
                        className={BUTTON}
                        onClick={() => refresh()}
                    >
                        Retry
                    </button>

                </div>

            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

                <KPICard

                    label="People with a gap"

                    value={
                        overviewRequest.loading
                            ? '...'
                            : formatNumber(summary?.people_with_gaps)
                    }

                    description={
                        `of ${formatNumber(summary?.total_crew)} crew`
                    }

                    color="text-[#963E2D]"

                />

                <KPICard

                    label="Courses to finish"

                    value={
                        overviewRequest.loading
                            ? '...'
                            : formatNumber(summary?.courses_to_finish)
                    }

                    description="Assigned, not complete"

                    color="text-[#805B13]"

                />

                <KPICard

                    label="People who failed a test"

                    value={
                        overviewRequest.loading
                            ? '...'
                            : formatNumber(
                                summary?.people_with_failed_assessments
                            )
                    }

                    description="And have not passed it since"

                    color="text-[#963E2D]"

                />

                <KPICard

                    label="Development plans open"

                    value={
                        overviewRequest.loading
                            ? '...'
                            : formatNumber(
                                summary?.development_plans_open
                            )
                    }

                    description={
                        summary
                            ? `${formatNumber(summary.overdue_plans)} overdue`
                            : undefined
                    }

                />

            </div>

            {/* ================================================
                2. GAP ANALYSIS CHARTS
            ================================================ */}

            {overviewRequest.data && (

                <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">

                    <BarChartCard

                        title="People with courses to finish"

                        rows={
                            (
                                overviewRequest.data
                                    .pending_courses_by_department || []
                            ).map((item, index) => ({

                                key: `${item.department}-${index}`,

                                label:
                                    item.department ||
                                    'Other courses',

                                value: item.people

                            }))
                        }

                    />

                    <BarChartCard

                        title="People who have not passed a test"

                        rows={
                            (
                                overviewRequest.data
                                    .unresolved_assessments || []
                            ).map(item => ({

                                key: item.assessment_id,

                                label: item.assessment_title,

                                value: item.people

                            }))
                        }

                    />

                </div>

            )}

            {/* ================================================
                3. SEARCH FILTERS
            ================================================ */}

            <div className={`${CARD} p-5`}>

                <div className="grid grid-cols-1 items-end gap-4 md:grid-cols-[2fr_1fr_auto]">

                    {/* Search */}

                    <label>

                        <span className="mb-2 block text-sm font-medium text-slate-600">
                            Search
                        </span>

                        <input
                            className={INPUT}
                            placeholder="Name, rank or ship"
                            value={search}
                            onChange={event =>
                                setSearch(event.target.value)
                            }
                        />

                    </label>

                    {/* Rank */}

                    <label>

                        <span className="mb-2 block text-sm font-medium text-slate-600">
                            Rank
                        </span>

                        <input
                            className={INPUT}
                            placeholder="All ranks"
                            value={rank}
                            onChange={event => {

                                setRank(event.target.value);

                                setGapPage(1);

                            }}
                        />

                    </label>

                    {/* Export */}

                    <button
                        type="button"
                        className={BUTTON}
                        disabled={
                            gapsRequest.loading ||
                            seafarers.length === 0
                        }
                        onClick={exportCSV}
                    >
                        Export page
                    </button>

                </div>

            </div>

            {/* ================================================
                4. QUICK FILTERS
            ================================================ */}

            <div className="flex flex-wrap gap-2">

                {gapFilters.map(item => (

                    <button
                        key={item.value}
                        type="button"
                        aria-pressed={gapFilter === item.value}
                        onClick={() => {

                            setGapFilter(item.value);

                            setGapPage(1);

                        }}
                        className={`rounded-md border px-4 py-2.5 text-sm font-medium ${
                            gapFilter === item.value
                                ? 'border-[#ACD0C2] bg-[#D4E5DB] text-[#245E51]'
                                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                        }`}
                    >

                        {item.label}

                        {item.count != null
                            ? ` · ${formatNumber(item.count)}`
                            : ''}

                    </button>

                ))}

            </div>

            {/* ================================================
                5. SEAFARERS WITH GAPS
            ================================================ */}

            <div className={CARD}>

                <div className="px-6 py-5">

                    <h2 className="text-lg font-semibold text-slate-900">

                        {gapsRequest.data?.pagination?.total != null
                            ? `${formatNumber(
                                gapsRequest.data.pagination.total
                            )} people with a gap`
                            : 'People with competency gaps'}

                    </h2>

                </div>

                <div className="overflow-x-auto">

                    <table className="w-full min-w-[950px]">

                        <thead className="border-y border-slate-200 bg-[#F4FAFC]">

                            <tr>

                                <th className={TH}>
                                    Seafarer
                                </th>

                                <th className={TH}>
                                    Courses to finish
                                </th>

                                <th className={TH}>
                                    Tests not passed
                                </th>

                                <th className={TH}>
                                    Clearance
                                </th>

                                <th className={TH}>
                                    Plan
                                </th>

                            </tr>

                        </thead>

                        <tbody>

                            {gapsRequest.loading ? (

                                <tr>

                                    <td
                                        colSpan={5}
                                        className="py-12 text-center text-sm text-slate-500"
                                    >
                                        Loading seafarers...
                                    </td>

                                </tr>

                            ) : gapsRequest.error ? (

                                <tr>

                                    <td
                                        colSpan={5}
                                        className="py-10 text-center text-sm text-red-600"
                                    >
                                        {gapsRequest.error}
                                    </td>

                                </tr>

                            ) : seafarers.length === 0 ? (

                                <tr>

                                    <td
                                        colSpan={5}
                                        className="py-12 text-center text-sm text-slate-500"
                                    >
                                        No seafarers match your filters.
                                    </td>

                                </tr>

                            ) : seafarers.map(user => (

                                <tr
                                    key={user.user_id}
                                    className="border-b border-slate-100 bg-white"
                                >

                                    {/* Seafarer */}

                                    <td className={`${TD} min-w-[220px]`}>

                                        <p className="font-medium text-slate-900">

                                            {user.full_name}

                                        </p>

                                        <p className="mt-1 text-xs text-slate-500">

                                            {user.rank || '—'}

                                            {' · '}

                                            {user.ship_name || 'No vessel'}

                                        </p>

                                    </td>

                                    {/* Pending courses */}

                                    <td className={`${TD} min-w-[180px]`}>

                                        {getPendingCourseSummary(user)}

                                    </td>

                                    {/* Failed assessments */}

                                    <td className={`${TD} min-w-[230px]`}>

                                        {(user.failed_assessments || [])
                                            .length > 0 ? (

                                                <ul className="space-y-1">

                                                    {(user.failed_assessments || [])
                                                        .map(item => (

                                                            <li key={item.assessment_id}>

                                                                {getAssessmentTitle(item)}

                                                            </li>

                                                        ))}

                                                </ul>

                                            ) : (

                                                user.failed_assessment_count

                                                    ? `${user.failed_assessment_count} failed`

                                                    : 'None'

                                            )}

                                    </td>

                                    {/* Clearance */}

                                    <td className={TD}>

                                        <ClearanceBadge

                                            value={
                                                user.clearance_status ||
                                                user.readiness_status
                                            }

                                        />

                                    </td>

                                    {/* Start plan */}

                                    <td className={`${TD} whitespace-nowrap`}>

                                        <button
                                            type="button"
                                            className={BUTTON}
                                            onClick={() =>
                                                setSelectedSeafarer(user)
                                            }
                                        >
                                            Start plan
                                        </button>

                                        {(
                                            user.active_plan_count ||
                                            user.open_plan_count ||
                                            0
                                        ) > 0 && (

                                            <p className="mt-2 text-xs font-medium text-[#245E51]">

                                                {user.active_plan_count ||
                                                    user.open_plan_count}

                                                {' active plan(s)'}

                                            </p>

                                        )}

                                    </td>

                                </tr>

                            ))}

                        </tbody>

                    </table>

                </div>

                {!gapsRequest.loading &&
                    !gapsRequest.error && (

                        <Pagination

                            pagination={gapsRequest.data?.pagination}

                            page={gapPage}

                            count={seafarers.length}

                            onChange={setGapPage}

                        />

                    )}

            </div>

            {/* ================================================
                6. DEVELOPMENT PLANS
            ================================================ */}

            <div className={CARD}>

                <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-5">

                    <div>

                        <h2 className="text-lg font-semibold text-slate-900">
                            Development plans
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                            Track assigned actions and assessor verification.
                        </p>

                    </div>

                    {/* Plan status filter */}

                    <select
                        aria-label="Development plan status"
                        className={`${INPUT} !w-auto`}
                        value={planStatus}
                        onChange={event => {

                            setPlanStatus(
                                event.target.value as DevelopmentPlanStatusFilter | ''
                            );

                            setPlanPage(1);

                        }}
                    >

                        <option value="">
                            All statuses
                        </option>

                        <option value="open">
                            Open
                        </option>

                        <option value="in_progress">
                            In progress
                        </option>

                        <option value="awaiting_verification">
                            Awaiting verification
                        </option>

                        <option value="completed">
                            Completed
                        </option>

                        <option value="cancelled">
                            Cancelled
                        </option>

                        <option value="overdue">
                            Overdue
                        </option>

                    </select>

                </div>

                <div className="overflow-x-auto">

                    <table className="w-full min-w-[1050px]">

                        <thead className="border-y border-slate-200 bg-[#F4FAFC]">

                            <tr>

                                <th className={TH}>
                                    Seafarer
                                </th>

                                <th className={TH}>
                                    To improve
                                </th>

                                <th className={TH}>
                                    Action
                                </th>

                                <th className={TH}>
                                    Responsible
                                </th>

                                <th className={TH}>
                                    Due date
                                </th>

                                <th className={TH}>
                                    Status
                                </th>

                                <th className={TH}>
                                    Actions
                                </th>

                            </tr>

                        </thead>

                        <tbody>

                            {plansRequest.loading ? (

                                <tr>

                                    <td
                                        colSpan={7}
                                        className="py-12 text-center text-sm text-slate-500"
                                    >
                                        Loading development plans...
                                    </td>

                                </tr>

                            ) : plansRequest.error ? (

                                <tr>

                                    <td
                                        colSpan={7}
                                        className="py-10 text-center text-sm text-red-600"
                                    >
                                        {plansRequest.error}
                                    </td>

                                </tr>

                            ) : plans.length === 0 ? (

                                <tr>

                                    <td
                                        colSpan={7}
                                        className="py-12 text-center text-sm text-slate-500"
                                    >
                                        No development plans found.
                                    </td>

                                </tr>

                            ) : plans.map(plan => {

                                const status =
                                    plan.effective_status ||
                                    plan.status;

                                const active =
                                    !['completed', 'cancelled']
                                        .includes(status);

                                const canVerify =
                                    active &&
                                    (
                                        status === 'awaiting_verification' ||
                                        plan.action_completed === true
                                    );

                                return (

                                    <tr
                                        key={plan.plan_id}
                                        className="border-b border-slate-100 bg-white"
                                    >

                                        {/* Seafarer */}

                                        <td className={`${TD} min-w-[180px]`}>

                                            <p className="font-medium text-slate-900">

                                                {plan.full_name ||
                                                    `User #${plan.user_id}`}

                                            </p>

                                            <p className="mt-1 text-xs text-slate-500">

                                                {plan.rank || '—'}

                                                {' · '}

                                                {plan.ship_name || '—'}

                                            </p>

                                        </td>

                                        {/* Competency gap */}

                                        <td className={`${TD} min-w-[180px]`}>

                                            {plan.gap_title ||
                                                plan.gap_course_title ||
                                                plan.gap_assessment_title ||
                                                plan.gap_type}

                                            {plan.note && (

                                                <p className="mt-2 text-xs text-slate-500 break-words">

                                                    {plan.note}

                                                </p>

                                            )}

                                        </td>

                                        {/* Corrective action */}

                                        <td className={`${TD} min-w-[170px]`}>

                                            <p className="font-medium">

                                                {plan.action_type === 'assign_course'

                                                    ? 'Assign course'

                                                    : 'Retake assessment'}

                                            </p>

                                            <p className="mt-1 text-xs text-slate-500">

                                                {plan.action_course_title ||

                                                    plan.action_assessment_title ||

                                                    (
                                                        plan.action_type === 'assign_course'

                                                            ? plan.course_title

                                                            : plan.assessment_title
                                                    ) ||

                                                    '—'}

                                            </p>

                                        </td>

                                        {/* Responsible designation */}

                                        <td className={TD}>

                                            {
                                                plan.responsible_role ||

                                                plan.responsible_name ||

                                                plan.responsible_user_name ||

                                                (
                                                    plan.responsible_user_id != null

                                                        ? `User #${plan.responsible_user_id}`

                                                        : '—'
                                                )
                                            }

                                        </td>

                                        {/* Due date */}

                                        <td className={`${TD} whitespace-nowrap`}>

                                            {formatDate(plan.due_date)}

                                        </td>

                                        {/* Status */}

                                        <td className={TD}>

                                            <PlanStatusBadge
                                                plan={plan}
                                            />

                                        </td>

                                        {/* Available actions */}

                                        <td className={TD}>

                                            <div className="flex flex-wrap gap-2">

                                                {canVerify && (

                                                    <button
                                                        type="button"
                                                        className={PRIMARY_BUTTON}
                                                        onClick={() =>
                                                            setSelectedPlan(plan)
                                                        }
                                                    >
                                                        Verify
                                                    </button>

                                                )}

                                                {active && (

                                                    <button
                                                        type="button"
                                                        className={`${BUTTON} !text-red-600`}
                                                        disabled={
                                                            cancellingId != null
                                                        }
                                                        onClick={() =>
                                                            handleCancelPlan(plan)
                                                        }
                                                    >

                                                        {cancellingId === plan.plan_id

                                                            ? 'Cancelling...'

                                                            : 'Cancel'}

                                                    </button>

                                                )}

                                                {!active && (

                                                    <span className="text-xs text-slate-400">

                                                        No actions

                                                    </span>

                                                )}

                                            </div>

                                        </td>

                                    </tr>

                                );

                            })}

                        </tbody>

                    </table>

                </div>

                {!plansRequest.loading &&
                    !plansRequest.error && (

                        <Pagination

                            pagination={plansRequest.data?.pagination}

                            page={planPage}

                            count={plans.length}

                            onChange={setPlanPage}

                        />

                    )}

            </div>

            {/* ================================================
                7. DEVELOPMENT PLAN MODAL
            ================================================ */}

            {selectedSeafarer && (

                <DevelopmentPlanModal

                    seafarer={selectedSeafarer}

                    scope={scope}

                    onClose={() =>
                        setSelectedSeafarer(null)
                    }

                    onSuccess={() =>
                        refresh(
                            'Development plan created successfully.'
                        )
                    }

                />

            )}

            {/* ================================================
                8. SIGN-OFF MODAL
            ================================================ */}

            {selectedPlan && (

                <PlanSignoffModal

                    plan={selectedPlan}

                    scope={scope}

                    onClose={() =>
                        setSelectedPlan(null)
                    }

                    onSuccess={() =>
                        refresh(
                            'Development plan signed off successfully.'
                        )
                    }

                />

            )}

        </div>

    );

};

// ============================================================
// MAIN EXPORT
// Reset component when company or vessel changes
// ============================================================

const GapsAndPlans: React.FC<GapsAndPlansProps> = props => (

    <GapsAndPlansContent

        key={JSON.stringify([
            props.filters.company_id,
            props.filters.ship_id
        ])}

        {...props}

    />

);

export default GapsAndPlans;