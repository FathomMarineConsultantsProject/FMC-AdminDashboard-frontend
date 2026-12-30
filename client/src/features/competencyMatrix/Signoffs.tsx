import React, {
    useState,
    useEffect,
    useMemo,
    useCallback
} from 'react';

import {
    getSignoffOverview,
    getSignoffSeafarers,
    getSignoffs,
    createSignoff
} from './api';

import {
    COMPETENCY_CATEGORIES,
    COMPETENCY_LEVEL_OPTIONS,
    VERIFICATION_METHOD_OPTIONS,
    SIGNOFF_REVIEW_INTERVAL_OPTIONS
} from './types';

import type {
    AdminFilters,
    CompetencyAdminFilters,
    CompetencyPagination,
    CompetencyCategory,
    CompetencyLevel,
    SignoffVerificationMethod,
    SignoffReviewInterval,
    SignoffReviewStatus,
    SignoffSeafarer,
    CreateSignoffPayload,
    CompetencySignoffDetails
} from './types';

// ============================================================
// PROPS
// ============================================================

interface SignoffsProps {
    filters: AdminFilters;
}

// ============================================================
// STYLES
// FONT SIZE INCREASED BY 4PX
// ============================================================

const CARD =
    'bg-white border border-slate-200 rounded-xl overflow-hidden';

const INPUT =
    'w-full rounded-md border border-slate-300 bg-[#F8FAFB] px-3 py-2.5 text-[16px]/[20px] text-slate-800 outline-none focus:border-[#2D6B63]';

const BUTTON =
    'rounded-md border border-slate-300 bg-white px-4 py-2.5 text-[16px]/[20px] font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed';

const PRIMARY_BUTTON =
    'rounded-md bg-[#153E46] px-4 py-2.5 text-[16px]/[20px] font-medium text-white hover:bg-[#245E51] disabled:opacity-50 disabled:cursor-not-allowed';

const TH =
    'px-4 py-3 text-left text-[14px]/[24px] font-semibold text-slate-600';

const TD =
    'px-4 py-4 text-[16px]/[20px] text-slate-700 align-top';

// ============================================================
// HELPERS
// ============================================================

const formatNumber = (
    value: number | null | undefined
) => value == null
    ? '—'
    : Number(value).toLocaleString('en-US');

const formatDate = (
    value?: string | null
) => {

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

const getErrorMessage = (
    error: unknown
): string => {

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

const getCompetencyLabel = (
    competency: CompetencyCategory
) => {

    return COMPETENCY_CATEGORIES
        .find(item => item.value === competency)
        ?.label || competency;

};

const getMethodLabel = (
    method: SignoffVerificationMethod
) => {

    return VERIFICATION_METHOD_OPTIONS
        .find(item => item.value === method)
        ?.label || method;

};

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

        const controller =
            new AbortController();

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

        <p className="text-[18px]/[24px] font-medium text-slate-600">

            {label}

        </p>

        <p className={`mt-2 text-[34px]/[40px] font-semibold ${color}`}>

            {value}

        </p>

        {description && (

            <p className="mt-1 text-[18px]/[24px] text-slate-500">

                {description}

            </p>

        )}

    </div>

);

// ============================================================
// COMPETENCY LEVEL BADGE
// ============================================================

const LevelBadge = ({
    level
}: {
    level: CompetencyLevel;
}) => {

    const colors: Record<CompetencyLevel, string> = {

        1: 'bg-[#F4D8CF] text-[#963E2D]',

        2: 'bg-[#F8E9C9] text-[#805B13]',

        3: 'bg-[#D4E5DB] text-[#245E51]',

        4: 'bg-[#ACD0C2] text-[#174D40]'

    };

    const label =
        COMPETENCY_LEVEL_OPTIONS
            .find(item => item.value === level)
            ?.label || String(level);

    return (

        <span
            className={`inline-block whitespace-nowrap rounded px-2.5 py-1 text-[16px]/[20px] font-medium ${
                colors[level] ||
                'bg-slate-100 text-slate-600'
            }`}
        >

            {label}

        </span>

    );

};

// ============================================================
// REVIEW STATUS BADGE
// ============================================================

const ReviewStatusBadge = ({
    status
}: {
    status: SignoffReviewStatus;
}) => {

    const config: Record<
        SignoffReviewStatus,
        {
            label: string;
            color: string;
        }
    > = {

        valid: {
            label: 'Valid',
            color: 'bg-[#D4E5DB] text-[#245E51]'
        },

        review_due: {
            label: 'Review due',
            color: 'bg-[#F8E9C9] text-[#805B13]'
        },

        overdue: {
            label: 'Overdue',
            color: 'bg-[#F4D8CF] text-[#963E2D]'
        }

    };

    const item = config[status] || {

        label: status || '—',

        color: 'bg-slate-100 text-slate-600'

    };

    return (

        <span
            className={`inline-block whitespace-nowrap rounded px-2.5 py-1 text-[16px]/[20px] font-medium ${item.color}`}
        >

            {item.label}

        </span>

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

    const limit =
        pagination?.limit || 50;

    const hasMore =
        pagination?.has_more ??
        (
            pagination?.total_pages != null

                ? page < pagination.total_pages

                : pagination?.total != null

                    ? page * limit < pagination.total

                    : count === limit
        );

    return (

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 px-5 py-4">

            <span className="text-[18px]/[24px] text-slate-500">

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
// RECORD SIGN-OFF MODAL
// ============================================================

const RecordSignoffModal = ({
    scope,
    onClose,
    onSuccess
}: {
    scope: CompetencyAdminFilters;
    onClose: () => void;
    onSuccess: () => void;
}) => {

    // ========================================================
    // SEAFARER SEARCH STATE
    // ========================================================

    const [seafarerSearch, setSeafarerSearch] =
        useState('');

    const [debouncedSearch, setDebouncedSearch] =
        useState('');

    const [searchPage, setSearchPage] =
        useState(1);

    const [selectedSeafarer, setSelectedSeafarer] =
        useState<SignoffSeafarer | null>(null);

    const [showOptions, setShowOptions] =
        useState(true);

    // ========================================================
    // SIGN-OFF FORM STATE
    // ========================================================

    const [competency, setCompetency] =
        useState<CompetencyCategory>('navigation');

    const [level, setLevel] =
        useState<CompetencyLevel>(3);

    const [assessorName, setAssessorName] =
        useState('');

    const [verificationMethod, setVerificationMethod] =
        useState<SignoffVerificationMethod>(
            'observed_on_job'
        );

    const [signoffDate, setSignoffDate] =
        useState(today());

    const [reviewInterval, setReviewInterval] =
        useState<SignoffReviewInterval>(12);

    const [saving, setSaving] =
        useState(false);

    const [error, setError] =
        useState<string | null>(null);

    // ========================================================
    // DEBOUNCED SEAFARER SEARCH
    // ========================================================

    useEffect(() => {

        const timer = window.setTimeout(() => {

            setDebouncedSearch(
                seafarerSearch.trim()
            );

            setSearchPage(1);

        }, 350);

        return () =>
            window.clearTimeout(timer);

    }, [seafarerSearch]);

    // ========================================================
    // FETCH SEAFARER OPTIONS
    // ========================================================

    const loadSeafarers = useCallback(

        (signal: AbortSignal) =>

            getSignoffSeafarers(

                {
                    ...scope,

                    page: searchPage,

                    limit: 20,

                    search:
                        debouncedSearch || undefined
                },

                signal

            ),

        [
            scope,
            searchPage,
            debouncedSearch
        ]

    );

    const seafarersRequest =
        useRequest(loadSeafarers);

    const seafarers =
        seafarersRequest.data?.data || [];

    // ========================================================
    // SELECT SEAFARER
    // ========================================================

    const handleSelectSeafarer = (
        seafarer: SignoffSeafarer
    ) => {

        setSelectedSeafarer(seafarer);

        setSeafarerSearch(
            seafarer.full_name
        );

        setShowOptions(false);

    };

    // ========================================================
    // CREATE SIGN-OFF
    // ========================================================

    const handleSubmit = async (
        event: React.FormEvent
    ) => {

        event.preventDefault();

        if (saving) return;

        setError(null);

        if (!selectedSeafarer) {

            setError(
                'Please select a seafarer.'
            );

            return;

        }

        if (!assessorName.trim()) {

            setError(
                'Please enter the assessor name.'
            );

            return;

        }

        if (
            !signoffDate ||
            signoffDate > today()
        ) {

            setError(
                'Please enter a valid sign-off date.'
            );

            return;

        }

        const payload: CreateSignoffPayload = {

            user_id:
                selectedSeafarer.user_id,

            competency,

            competency_level: level,

            assessor_name:
                assessorName.trim(),

            verification_method:
                verificationMethod,

            signoff_date: signoffDate,

            review_interval_months:
                reviewInterval

        };

        setSaving(true);

        try {

            await createSignoff(

                payload,

                scope

            );

            onSuccess();

        } catch (err) {

            setError(
                getErrorMessage(err)
            );

        } finally {

            setSaving(false);

        }

    };

    // ========================================================
    // RECORD SIGN-OFF MODAL UI
    // ========================================================

    return (

        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">

            <div
                role="dialog"
                aria-modal="true"
                aria-label="Record a sign-off"
                className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white shadow-xl"
            >

                {/* ============================================
                    HEADER
                ============================================ */}

                <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">

                    <h2 className="text-[24px]/[32px] font-semibold text-slate-900">

                        Record a sign-off

                    </h2>

                    <button
                        type="button"
                        aria-label="Close modal"
                        disabled={saving}
                        onClick={onClose}
                        className="text-[28px]/[36px] text-slate-400 hover:text-slate-700"
                    >

                        ×

                    </button>

                </div>

                <form
                    onSubmit={handleSubmit}
                    className="space-y-5 p-6"
                >

                    {/* ========================================
                        SEAFARER SEARCH
                    ======================================== */}

                    <div className="relative">

                        <label
                            htmlFor="signoff-seafarer-search"
                            className="mb-2 block text-[18px]/[24px] font-medium text-slate-600"
                        >

                            Seafarer

                        </label>

                        <input
                            id="signoff-seafarer-search"
                            type="text"
                            className={INPUT}
                            placeholder="Type a name or ship"
                            value={seafarerSearch}
                            disabled={saving}
                            autoComplete="off"
                            onFocus={() => {

                                if (!selectedSeafarer) {

                                    setShowOptions(true);

                                }

                            }}
                            onChange={event => {

                                setSeafarerSearch(
                                    event.target.value
                                );

                                setSelectedSeafarer(null);

                                setShowOptions(true);

                            }}
                        />

                        {showOptions &&
                            !selectedSeafarer && (

                                <div className="mt-1 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">

                                    <div className="max-h-[210px] overflow-y-auto">

                                        {seafarersRequest.loading ? (

                                            <p className="p-4 text-[18px]/[24px] text-slate-500">

                                                Searching seafarers...

                                            </p>

                                        ) : seafarersRequest.error ? (

                                            <p className="p-4 text-[18px]/[24px] text-red-600">

                                                {seafarersRequest.error}

                                            </p>

                                        ) : seafarers.length === 0 ? (

                                            <p className="p-4 text-[18px]/[24px] text-slate-500">

                                                No seafarers found.

                                            </p>

                                        ) : seafarers.map(seafarer => (

                                            <button
                                                key={seafarer.user_id}
                                                type="button"
                                                className="block w-full border-b border-slate-100 px-4 py-3 text-left hover:bg-[#F4FAFC]"
                                                onClick={() =>
                                                    handleSelectSeafarer(
                                                        seafarer
                                                    )
                                                }
                                            >

                                                <p className="text-[18px]/[24px] font-medium text-slate-900">

                                                    {seafarer.full_name}

                                                </p>

                                                <p className="mt-1 text-[16px]/[20px] text-slate-500">

                                                    {seafarer.rank || 'No rank'}

                                                    {' · '}

                                                    {seafarer.ship_name || 'No vessel'}

                                                </p>

                                            </button>

                                        ))}

                                    </div>

                                    {!seafarersRequest.loading &&
                                        !seafarersRequest.error && (

                                            <Pagination

                                                pagination={
                                                    seafarersRequest.data
                                                        ?.pagination
                                                }

                                                page={searchPage}

                                                count={seafarers.length}

                                                onChange={setSearchPage}

                                            />

                                        )}

                                </div>

                            )}

                        {/* Selected seafarer information */}

                        {selectedSeafarer && (

                            <div className="mt-2 flex items-center justify-between gap-3 rounded-md bg-[#F4FAFC] p-3">

                                <p className="text-[16px]/[20px] text-slate-600">

                                    {selectedSeafarer.rank || 'No rank'}

                                    {' · '}

                                    {selectedSeafarer.ship_name || 'No vessel'}

                                </p>

                                <button
                                    type="button"
                                    disabled={saving}
                                    className="text-[16px]/[20px] font-medium text-[#245E51]"
                                    onClick={() => {

                                        setSelectedSeafarer(null);

                                        setSeafarerSearch('');

                                        setShowOptions(true);

                                    }}
                                >

                                    Change

                                </button>

                            </div>

                        )}

                    </div>

                    {/* ========================================
                        SIGN-OFF FORM
                    ======================================== */}

                    <fieldset
                        disabled={saving}
                        className="grid grid-cols-1 gap-4 sm:grid-cols-2"
                    >

                        {/* Competency */}

                        <label>

                            <span className="mb-2 block text-[18px]/[24px] font-medium text-slate-600">

                                Competency

                            </span>

                            <select
                                className={INPUT}
                                value={competency}
                                onChange={event =>

                                    setCompetency(
                                        event.target.value as CompetencyCategory
                                    )

                                }
                            >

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

                            <span className="mb-2 block text-[18px]/[24px] font-medium text-slate-600">

                                Level

                            </span>

                            <select
                                className={INPUT}
                                value={level}
                                onChange={event =>

                                    setLevel(
                                        Number(
                                            event.target.value
                                        ) as CompetencyLevel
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

                            <span className="mb-2 block text-[18px]/[24px] font-medium text-slate-600">

                                Assessor

                            </span>

                            <input
                                type="text"
                                className={INPUT}
                                placeholder="Full name"
                                value={assessorName}
                                required
                                onChange={event =>

                                    setAssessorName(
                                        event.target.value
                                    )

                                }
                            />

                        </label>

                        {/* Verification method */}

                        <label>

                            <span className="mb-2 block text-[18px]/[24px] font-medium text-slate-600">

                                How it was checked

                            </span>

                            <select
                                className={INPUT}
                                value={verificationMethod}
                                onChange={event =>

                                    setVerificationMethod(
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

                            <span className="mb-2 block text-[18px]/[24px] font-medium text-slate-600">

                                Date

                            </span>

                            <input
                                type="date"
                                className={INPUT}
                                value={signoffDate}
                                max={today()}
                                required
                                onChange={event =>

                                    setSignoffDate(
                                        event.target.value
                                    )

                                }
                            />

                        </label>

                        {/* Review interval */}

                        <label>

                            <span className="mb-2 block text-[18px]/[24px] font-medium text-slate-600">

                                Check again after

                            </span>

                            <select
                                className={INPUT}
                                value={reviewInterval}
                                onChange={event =>

                                    setReviewInterval(
                                        Number(
                                            event.target.value
                                        ) as SignoffReviewInterval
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

                    {/* Error message */}

                    {error && (

                        <div
                            role="alert"
                            className="rounded-md bg-red-50 p-3 text-[18px]/[24px] text-red-700"
                        >

                            {error}

                        </div>

                    )}

                    {/* ========================================
                        MODAL FOOTER
                    ======================================== */}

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
                            disabled={
                                saving ||
                                !selectedSeafarer
                            }
                        >

                            {saving
                                ? 'Saving sign-off...'
                                : 'Save sign-off'}

                        </button>

                    </div>

                </form>

            </div>

        </div>

    );

};

// ============================================================
// SIGN-OFF TABLE ROW
// ============================================================

const SignoffRow = ({
    record
}: {
    record: CompetencySignoffDetails;
}) => (

    <tr className="border-b border-slate-100 bg-white">

        {/* Seafarer */}

        <td className={`${TD} min-w-[210px]`}>

            <p className="font-medium text-slate-900">

                {record.full_name}

            </p>

            <p className="mt-1 text-[16px]/[20px] text-slate-500">

                {record.rank || '—'}

                {' · '}

                {record.ship_name || 'No current vessel'}

            </p>

            {record.seafarer_id != null && (

                <p className="mt-1 text-[16px]/[20px] text-slate-400">

                    {record.seafarer_id}

                </p>

            )}

        </td>

        {/* Competency */}

        <td className={TD}>

            {getCompetencyLabel(
                record.competency
            )}

        </td>

        {/* Level */}

        <td className={TD}>

            <LevelBadge

                level={
                    record.competency_level
                }

            />

        </td>

        {/* Assessor */}

        <td className={`${TD} min-w-[150px]`}>

            {record.assessor_name}

        </td>

        {/* Verification method */}

        <td className={`${TD} min-w-[160px]`}>

            {getMethodLabel(
                record.verification_method
            )}

        </td>

        {/* Sign-off date */}

        <td className={`${TD} whitespace-nowrap`}>

            {formatDate(
                record.signoff_date
            )}

        </td>

        {/* Review date */}

        <td className={`${TD} whitespace-nowrap`}>

            <p>

                {formatDate(
                    record.next_review_date
                )}

            </p>

            <p className="mt-1 text-[16px]/[20px] text-slate-500">

                {record.review_interval_months}

                {' months'}

            </p>

        </td>

        {/* Review status */}

        <td className={TD}>

            <ReviewStatusBadge

                status={
                    record.review_status
                }

            />

        </td>

        {/* Sign-off source */}

        <td className={TD}>

            {record.plan_id != null ? (

                <span className="inline-block whitespace-nowrap rounded bg-[#D4E5DB] px-2 py-1 text-[16px]/[20px] font-medium text-[#245E51]">

                    Development plan

                </span>

            ) : (

                <span className="inline-block whitespace-nowrap rounded bg-slate-100 px-2 py-1 text-[16px]/[20px] text-slate-600">

                    Manual

                </span>

            )}

        </td>

    </tr>

);

// ============================================================
// SIGN-OFFS MAIN CONTENT
// ============================================================

const SignoffsContent: React.FC<SignoffsProps> = ({
    filters
}) => {

    // ========================================================
    // COMPANY AND VESSEL SCOPE
    // ========================================================

    const scope = useMemo<CompetencyAdminFilters>(() => ({

        company_id:
            filters.company_id === 'All Companies'
                ? undefined
                : filters.company_id,

        ship_id: filters.ship_id,

        excludeTest: true

    }), [
        filters.company_id,
        filters.ship_id
    ]);

    // ========================================================
    // STATE
    // ========================================================

    const [isModalOpen, setIsModalOpen] =
        useState(false);

    const [search, setSearch] =
        useState('');

    const [debouncedSearch, setDebouncedSearch] =
        useState('');

    const [competency, setCompetency] =
        useState<CompetencyCategory | ''>('');

    const [level, setLevel] =
        useState<CompetencyLevel | ''>('');

    const [reviewStatus, setReviewStatus] =
        useState<SignoffReviewStatus | ''>('');

    const [latestOnly, setLatestOnly] =
        useState(true);

    const [page, setPage] =
        useState(1);

    const [revision, setRevision] =
        useState(0);

    const [message, setMessage] =
        useState<string | null>(null);

    // ========================================================
    // DEBOUNCED SEARCH
    // ========================================================

    useEffect(() => {

        const timer = window.setTimeout(() => {

            setDebouncedSearch(search.trim());

            setPage(1);

        }, 350);

        return () =>
            window.clearTimeout(timer);

    }, [search]);

    // ========================================================
    // FETCH SIGN-OFF OVERVIEW
    // ========================================================

    const loadOverview = useCallback(

        (signal: AbortSignal) =>

            getSignoffOverview(
                scope,
                signal
            ),

        [scope, revision]

    );

    const overviewRequest =
        useRequest(loadOverview);

    // ========================================================
    // FETCH SIGN-OFF RECORDS
    // ========================================================

    const loadRecords = useCallback(

        (signal: AbortSignal) =>

            getSignoffs(

                {
                    ...scope,

                    page,

                    limit: 50,

                    search:
                        debouncedSearch || undefined,

                    competency:
                        competency || undefined,

                    competency_level:
                        level || undefined,

                    review_status:
                        reviewStatus || undefined,

                    latest_only:
                        latestOnly
                },

                signal

            ),

        [
            scope,
            page,
            debouncedSearch,
            competency,
            level,
            reviewStatus,
            latestOnly,
            revision
        ]

    );

    const recordsRequest =
        useRequest(loadRecords);

    const overview =
        overviewRequest.data;

    const records =
        recordsRequest.data?.data || [];

    // ========================================================
    // REFRESH AFTER SAVE
    // ========================================================

    const handleSignoffSuccess = () => {

        setIsModalOpen(false);

        setMessage(
            'Competency sign-off recorded successfully.'
        );

        setPage(1);

        setRevision(
            previous => previous + 1
        );

    };

    // ========================================================
    // RESET FILTERS
    // ========================================================

    const resetFilters = () => {

        setSearch('');

        setDebouncedSearch('');

        setCompetency('');

        setLevel('');

        setReviewStatus('');

        setLatestOnly(true);

        setPage(1);

    };

    // ========================================================
    // MAIN UI
    // ========================================================

    return (

        <div className="space-y-6">

            {/* ================================================
                SUCCESS MESSAGE
            ================================================ */}

            {message && (

                <div
                    role="status"
                    className="flex items-center justify-between rounded-lg bg-green-50 p-4 text-[18px]/[24px] text-green-700"
                >

                    <span>

                        {message}

                    </span>

                    <button
                        type="button"
                        aria-label="Dismiss message"
                        onClick={() =>
                            setMessage(null)
                        }
                    >

                        ×

                    </button>

                </div>

            )}

            {/* ================================================
                OVERVIEW ERROR
            ================================================ */}

            {overviewRequest.error && (

                <div className="flex items-center justify-between gap-3 rounded-md bg-red-50 p-4 text-[18px]/[24px] text-red-700">

                    {overviewRequest.error}

                    <button
                        type="button"
                        className={BUTTON}
                        onClick={() =>
                            setRevision(
                                previous => previous + 1
                            )
                        }
                    >

                        Retry

                    </button>

                </div>

            )}

            {/* ================================================
                1. KPI CARDS
            ================================================ */}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

                <KPICard

                    label="Sign-offs recorded"

                    value={
                        overviewRequest.loading
                            ? '...'
                            : formatNumber(
                                overview?.signoffs_recorded
                            )
                    }

                    description="By an assessor"

                    color="text-[#245E51]"

                />

                <KPICard

                    label="People signed off"

                    value={
                        overviewRequest.loading
                            ? '...'
                            : formatNumber(
                                overview?.people_signed_off
                            )
                    }

                    description={
                        `of ${formatNumber(
                            overview?.total_crew
                        )} crew`
                    }

                    color="text-[#205B64]"

                />

                <KPICard

                    label="Proficient or expert"

                    value={
                        overviewRequest.loading
                            ? '...'
                            : formatNumber(
                                overview?.proficient_or_expert
                            )
                    }

                    description="Level 3 or 4"

                    color="text-[#805B13]"

                />

                <KPICard

                    label="To check again"

                    value={
                        overviewRequest.loading
                            ? '...'
                            : formatNumber(
                                overview?.to_check_again
                            )
                    }

                    description={
                        overview

                            ? `Within 60 days or overdue · ${formatNumber(
                                overview.overdue
                            )} overdue`

                            : undefined
                    }

                    color="text-[#963E2D]"

                />

            </div>

            {/* ================================================
                2. ASSESSOR SIGN-OFFS SECTION
            ================================================ */}

            <div className={CARD}>

                {/* Header */}

                <div className="px-6 py-5">

                    <div className="flex flex-wrap items-center justify-between gap-4">

                        <div>

                            <h2 className="text-[22px]/[32px] font-semibold text-slate-900">

                                Assessor sign-offs

                            </h2>

                            <p className="mt-1 text-[18px]/[24px] text-slate-500">

                                Review recorded competency levels.

                            </p>

                        </div>

                        <button
                            type="button"
                            className={PRIMARY_BUTTON}
                            onClick={() =>
                                setIsModalOpen(true)
                            }
                        >

                            Record a sign-off

                        </button>

                    </div>

                    <p className="mt-4 max-w-4xl text-[18px] leading-relaxed text-slate-600">

                        An assessor confirms that someone can do the
                        work at a level from 1 to 4. Signing off a
                        development plan also adds a record here.

                    </p>

                </div>

                {/* ============================================
                    3. FILTERS
                ============================================ */}

                <div className="space-y-4 border-y border-slate-200 px-6 py-5">

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

                        {/* Search */}

                        <label>

                            <span className="mb-2 block text-[16px]/[20px] font-medium text-slate-600">

                                Search

                            </span>

                            <input
                                className={INPUT}
                                placeholder="Name, rank or ship"
                                value={search}
                                onChange={event =>

                                    setSearch(
                                        event.target.value
                                    )

                                }
                            />

                        </label>

                        {/* Competency filter */}

                        <label>

                            <span className="mb-2 block text-[16px]/[20px] font-medium text-slate-600">

                                Competency

                            </span>

                            <select
                                className={INPUT}
                                value={competency}
                                onChange={event => {

                                    setCompetency(
                                        event.target.value as CompetencyCategory | ''
                                    );

                                    setPage(1);

                                }}
                            >

                                <option value="">

                                    All competencies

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

                        {/* Level filter */}

                        <label>

                            <span className="mb-2 block text-[16px]/[20px] font-medium text-slate-600">

                                Level

                            </span>

                            <select
                                className={INPUT}
                                value={level}
                                onChange={event => {

                                    setLevel(
                                        event.target.value

                                            ? Number(
                                                event.target.value
                                            ) as CompetencyLevel

                                            : ''
                                    );

                                    setPage(1);

                                }}
                            >

                                <option value="">

                                    All levels

                                </option>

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

                        {/* Review status filter */}

                        <label>

                            <span className="mb-2 block text-[16px]/[20px] font-medium text-slate-600">

                                Review status

                            </span>

                            <select
                                className={INPUT}
                                value={reviewStatus}
                                onChange={event => {

                                    setReviewStatus(
                                        event.target.value as SignoffReviewStatus | ''
                                    );

                                    setPage(1);

                                }}
                            >

                                <option value="">

                                    All statuses

                                </option>

                                <option value="valid">

                                    Valid

                                </option>

                                <option value="review_due">

                                    Review due

                                </option>

                                <option value="overdue">

                                    Overdue

                                </option>

                            </select>

                        </label>

                    </div>

                    {/* ========================================
                        FILTER ACTIONS
                    ======================================== */}

                    <div className="flex flex-wrap items-center justify-between gap-3">

                        <label className="flex cursor-pointer items-center gap-2 text-[18px]/[24px] text-slate-600">

                            <input
                                type="checkbox"
                                className="h-4 w-4 accent-[#2D6B63]"
                                checked={latestOnly}
                                onChange={event => {

                                    setLatestOnly(
                                        event.target.checked
                                    );

                                    setPage(1);

                                }}
                            />

                            Latest sign-off per competency

                        </label>

                        <button
                            type="button"
                            className={BUTTON}
                            onClick={resetFilters}
                        >

                            Clear filters

                        </button>

                    </div>

                </div>

                {/* ============================================
                    4. SIGN-OFF TABLE
                ============================================ */}

                {recordsRequest.loading ? (

                    <div
                        role="status"
                        className="flex min-h-[200px] flex-col items-center justify-center gap-3"
                    >

                        <div className="h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-[#2D6B63]" />

                        <p className="text-[18px]/[24px] text-slate-500">

                            Loading sign-offs...

                        </p>

                    </div>

                ) : recordsRequest.error ? (

                    <div className="flex flex-col items-center justify-center gap-4 py-12">

                        <p
                            role="alert"
                            className="text-[18px]/[24px] text-red-600"
                        >

                            {recordsRequest.error}

                        </p>

                        <button
                            type="button"
                            className={BUTTON}
                            onClick={() =>
                                setRevision(
                                    previous => previous + 1
                                )
                            }
                        >

                            Try again

                        </button>

                    </div>

                ) : records.length === 0 ? (

                    <div className="flex min-h-[200px] flex-col items-center justify-center gap-2 px-6 text-center">

                        <h3 className="text-[20px]/[28px] font-medium text-slate-700">

                            No sign-offs found

                        </h3>

                        <p className="max-w-md text-[18px]/[24px] text-slate-500">

                            {overview?.signoffs_recorded === 0

                                ? 'No assessor sign-offs have been recorded yet.'

                                : 'No sign-off records match your selected filters.'}

                        </p>

                    </div>

                ) : (

                    <div className="overflow-x-auto">

                        <table className="w-full min-w-[1300px]">

                            <thead className="border-b border-slate-200 bg-[#F4FAFC]">

                                <tr>

                                    <th className={TH}>

                                        Seafarer

                                    </th>

                                    <th className={TH}>

                                        Competency

                                    </th>

                                    <th className={TH}>

                                        Level

                                    </th>

                                    <th className={TH}>

                                        Assessor

                                    </th>

                                    <th className={TH}>

                                        Verification

                                    </th>

                                    <th className={TH}>

                                        Signed off

                                    </th>

                                    <th className={TH}>

                                        Next review

                                    </th>

                                    <th className={TH}>

                                        Status

                                    </th>

                                    <th className={TH}>

                                        Source

                                    </th>

                                </tr>

                            </thead>

                            <tbody>

                                {records.map(record => (

                                    <SignoffRow

                                        key={
                                            record.signoff_id
                                        }

                                        record={record}

                                    />

                                ))}

                            </tbody>

                        </table>

                    </div>

                )}

                {/* ============================================
                    5. PAGINATION
                ============================================ */}

                {!recordsRequest.loading &&
                    !recordsRequest.error && (

                        <Pagination

                            pagination={
                                recordsRequest.data?.pagination
                            }

                            page={page}

                            count={records.length}

                            onChange={setPage}

                        />

                    )}

            </div>

            {/* ================================================
                6. COMPETENCY LEVEL LEGEND
            ================================================ */}

            <div className={`${CARD} px-6 py-5`}>

                <h3 className="mb-4 text-[18px]/[24px] font-semibold text-slate-800">

                    Competency levels

                </h3>

                <div className="flex flex-wrap gap-3">

                    {COMPETENCY_LEVEL_OPTIONS.map(item => (

                        <LevelBadge

                            key={item.value}

                            level={item.value}

                        />

                    ))}

                </div>

            </div>

            {/* ================================================
                7. RECORD SIGN-OFF MODAL
            ================================================ */}

            {isModalOpen && (

                <RecordSignoffModal

                    scope={scope}

                    onClose={() =>
                        setIsModalOpen(false)
                    }

                    onSuccess={
                        handleSignoffSuccess
                    }

                />

            )}

        </div>

    );

};

// ============================================================
// RESET TAB WHEN COMPANY OR VESSEL CHANGES
// ============================================================

const Signoffs: React.FC<SignoffsProps> = props => (

    <SignoffsContent

        key={JSON.stringify([
            props.filters.company_id,
            props.filters.ship_id
        ])}

        {...props}

    />

);

export default Signoffs;