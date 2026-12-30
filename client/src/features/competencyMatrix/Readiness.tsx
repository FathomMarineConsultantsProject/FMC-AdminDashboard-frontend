import React, { useState, useMemo } from 'react';

import { useSeafarersList } from './api';

import type {
    AdminFilters,
    SeafarerListItem
} from './types';

// ============================================================
// PROPS
// ============================================================

interface ReadinessTabProps {

    filters: AdminFilters;

}

// ============================================================
// STATUS FILTER TYPE
// ============================================================

type ReadinessStatus =
    | ''
    | 'ready'
    | 'conditionally_ready'
    | 'not_ready';

// ============================================================
// NORMALIZE STATUS
// ============================================================

const normalizeStatus = (
    status?: string | null
): string => {

    const normalized = (status || '')

        .trim()

        .toLowerCase()

        .replace(/[_\s-]+/g, '_');

    switch (normalized) {

        case 'ready':
        case 'fully_ready':

            return 'ready';

        case 'conditionally_ready':
        case 'conditional':

            return 'conditionally_ready';

        case 'not_ready':
        case 'hard_stop':
        case 'not_ready_(hard_stop)':

            return 'not_ready';

        default:

            return normalized;

    }

};

// ============================================================
// FORMAT NUMBER
// ============================================================

const formatNumber = (
    value: number
): string => {

    return value.toLocaleString('en-US');

};

// ============================================================
// NORMALIZE COMPLIANCE SCORE
// ============================================================

const getComplianceScore = (
    value: number | string | null | undefined
): number => {

    const score = Number(value ?? 0);

    if (!Number.isFinite(score)) {
        return 0;
    }

    return Math.min(
        100,
        Math.max(0, score)
    );

};

// ============================================================
// COMPLIANCE METER COLOR
// ============================================================

const getComplianceColor = (
    score: number
): string => {

    if (score >= 80) {
        return '#2D6B63';
    }

    if (score >= 50) {
        return '#D6A444';
    }

    return '#BF5E4D';

};

// ============================================================
// CLEARANCE STATUS LABEL
// ============================================================

const getStatusLabel = (
    status?: string | null
): string => {

    switch (normalizeStatus(status)) {

        case 'ready':

            return 'Fully ready';

        case 'conditionally_ready':

            return 'Conditionally ready';

        case 'not_ready':

            return 'Not ready';

        default:

            return status || 'Unknown';

    }

};

// ============================================================
// CSV ESCAPE HELPER
// ============================================================

const escapeCSV = (
    value: string | number | null | undefined
): string => {

    let text = value == null
        ? ''
        : String(value);

    // Prevent spreadsheet formula injection.

    if (
        typeof value === 'string' &&
        /^\s*[=+\-@]/.test(text)
    ) {

        text = `'${text}`;

    }

    return `"${text.replace(/"/g, '""')}"`;

};

// ============================================================
// COMPLIANCE SCORE METER
// ============================================================

interface ComplianceMeterProps {

    score: number | string | null | undefined;

}

const ComplianceMeter: React.FC<ComplianceMeterProps> = ({
    score
}) => {

    const percentage =
        getComplianceScore(score);

    const color =
        getComplianceColor(percentage);

    return (

        <div className="
            flex
            items-center
            gap-3
            min-w-[160px]
            max-w-[220px]
        ">

            {/* Progress bar */}

            <div

                className="
                    flex-1
                    h-2
                    bg-[#F0F0EA]
                    rounded-full
                    overflow-hidden
                "

                role="progressbar"

                aria-label="Compliance score"

                aria-valuemin={0}

                aria-valuemax={100}

                aria-valuenow={percentage}

            >

                <div

                    className="
                        h-full
                        rounded-full
                        transition-all
                        duration-300
                    "

                    style={{

                        width: `${percentage}%`,

                        backgroundColor: color

                    }}

                />

            </div>

            {/* Percentage value */}

            <span className="
                min-w-[48px]
                text-right
                text-[14px]
                font-semibold
                text-slate-800
                tabular-nums
            ">

                {percentage.toFixed(0)}%

            </span>

        </div>

    );

};

// ============================================================
// CLEARANCE STATUS BADGE
// ============================================================

interface ClearanceBadgeProps {

    status: string;

}

const ClearanceBadge: React.FC<ClearanceBadgeProps> = ({
    status
}) => {

    const normalized =
        normalizeStatus(status);

    const baseClasses = `
        inline-flex
        items-center
        justify-center
        px-3
        py-1
        rounded
        text-[13px]
        font-medium
        whitespace-nowrap
    `;

    switch (normalized) {

        case 'ready':

            return (

                <span className={`
                    ${baseClasses}
                    bg-[#D4E5DB]
                    text-[#245E51]
                `}>

                    Fully ready

                </span>

            );

        case 'conditionally_ready':

            return (

                <span className={`
                    ${baseClasses}
                    bg-[#F8E9C9]
                    text-[#805B13]
                `}>

                    Conditionally ready

                </span>

            );

        case 'not_ready':

            return (

                <span className={`
                    ${baseClasses}
                    bg-[#F4D8CF]
                    text-[#963E2D]
                `}>

                    Not ready

                </span>

            );

        default:

            return (

                <span className={`
                    ${baseClasses}
                    bg-slate-100
                    text-slate-600
                `}>

                    {status || 'Unknown'}

                </span>

            );

    }

};

// ============================================================
// STATUS FILTER BUTTON
// ============================================================

interface StatusButtonProps {

    label: string;

    count: number;

    active: boolean;

    loading: boolean;

    onClick: () => void;

}

const StatusButton: React.FC<StatusButtonProps> = ({

    label,

    count,

    active,

    loading,

    onClick

}) => (

    <button

        type="button"

        onClick={onClick}

        aria-pressed={active}

        className={`
            inline-flex
            items-center
            justify-center
            gap-1.5
            px-4
            py-2.5
            rounded-md
            border
            text-[14px]
            font-medium
            whitespace-nowrap
            transition-colors
            cursor-pointer

            ${active

                ? 'bg-[#E2EEEA] border-[#ACD0C2] text-[#245E51]'

                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
            }
        `}

    >

        {label}

        <span className="tabular-nums">

            · {loading ? '—' : formatNumber(count)}

        </span>

    </button>

);

// ============================================================
// READINESS COMPONENT
// ============================================================

const Readiness: React.FC<ReadinessTabProps> = ({
    filters
}) => {

    // ========================================================
    // 1. LOCAL FILTER STATE
    // ========================================================

    const [statusFilter, setStatusFilter] =
        useState<ReadinessStatus>('');

    const [search, setSearch] =
        useState('');

    // ========================================================
    // 2. FETCH ALL SEAFARERS WITHIN CURRENT SCOPE
    //
    // Fetch all statuses so counts can be calculated
    // from the same API response.
    //
    // Company and vessel filters remain applied.
    // ========================================================

    const {

        data: seafarers,

        loading

    } = useSeafarersList({

        ...filters,

        status: ''

    });

    // ========================================================
    // 3. CALCULATE STATUS COUNTS
    // ========================================================

    const statusCounts = useMemo(() => {

        const counts = {

            everyone: 0,

            ready: 0,

            conditionally_ready: 0,

            not_ready: 0

        };

        const records = seafarers || [];

        counts.everyone = records.length;

        records.forEach(user => {

            const status =
                normalizeStatus(
                    user.calculated_status
                );

            switch (status) {

                case 'ready':

                    counts.ready++;

                    break;

                case 'conditionally_ready':

                    counts.conditionally_ready++;

                    break;

                case 'not_ready':

                    counts.not_ready++;

                    break;

            }

        });

        return counts;

    }, [seafarers]);

    // ========================================================
    // 4. FILTER SEAFARERS BY STATUS AND SEARCH
    // ========================================================

    const filteredSeafarers = useMemo(() => {

        const searchWords = search

            .trim()

            .toLowerCase()

            .split(/\s+/)

            .filter(Boolean);

        return (seafarers || [])

            .filter(user => {

                // ============================================
                // STATUS FILTER
                // ============================================

                const normalizedStatus =
                    normalizeStatus(
                        user.calculated_status
                    );

                if (
                    statusFilter &&
                    normalizedStatus !== statusFilter
                ) {

                    return false;

                }

                // ============================================
                // SEARCH FILTER
                // ============================================

                const searchableText = [

                    user.name || '',

                    user.rank || ''

                ]

                    .join(' ')

                    .toLowerCase();

                return searchWords.every(word =>

                    searchableText.includes(word)

                );

            })

            // ================================================
            // SORT HIGHEST COMPLIANCE SCORE FIRST
            // ================================================

            .sort((a, b) => {

                const scoreA =
                    getComplianceScore(
                        a.compliance_score
                    );

                const scoreB =
                    getComplianceScore(
                        b.compliance_score
                    );

                if (scoreA !== scoreB) {

                    return scoreB - scoreA;

                }

                return (a.name || '').localeCompare(
                    b.name || ''
                );

            });

    }, [

        seafarers,

        statusFilter,

        search

    ]);

    // ========================================================
    // 5. EXPORT FILTERED SEAFARERS
    // ========================================================

    const handleExport = () => {

        if (
            loading ||
            filteredSeafarers.length === 0
        ) {

            return;

        }

        const headers = [

            'Seafarer Name',

            'Rank',

            'Vessel',

            'Compliance Score (%)',

            'Clearance Status'

        ];

        const rows = filteredSeafarers.map(user => [

            user.name,

            user.rank || 'N/A',

            user.vessel || 'Unassigned',

            getComplianceScore(
                user.compliance_score
            ).toFixed(0),

            getStatusLabel(
                user.calculated_status
            )

        ]);

        const csvContent = [

            headers,

            ...rows

        ]

            .map(row =>

                row.map(escapeCSV).join(',')

            )

            .join('\r\n');

        const blob = new Blob(

            ['\uFEFF', csvContent],

            {

                type: 'text/csv;charset=utf-8;'

            }

        );

        const url =
            URL.createObjectURL(blob);

        const link =
            document.createElement('a');

        const date = new Date()

            .toISOString()

            .split('T')[0];

        const statusName =
            statusFilter || 'all-seafarers';

        link.href = url;

        link.download =
            `user-readiness-${statusName}-${date}.csv`;

        document.body.appendChild(link);

        link.click();

        link.remove();

        window.setTimeout(

            () => URL.revokeObjectURL(url),

            1000

        );

    };

    // ========================================================
    // 6. RENDER SEAFARER ROW
    // ========================================================

    const renderSeafarerRow = (
        user: SeafarerListItem
    ) => (

        <tr

            key={user.user_id}

            className="
                bg-white
                border-b
                border-slate-200
                last:border-b-0
                hover:bg-slate-50
                transition-colors
            "

        >

            {/* ================================================
                SEAFARER NAME
            ================================================ */}

            <td className="
                px-5
                py-4
                text-[14px]
                font-medium
                text-slate-900
                min-w-[240px]
            ">

                {user.name}

            </td>

            {/* ================================================
                RANK
            ================================================ */}

            <td className="
                px-5
                py-4
                text-[14px]
                text-slate-700
                whitespace-nowrap
            ">

                {user.rank || 'N/A'}

            </td>

            {/* ================================================
                VESSEL
            ================================================ */}

            <td className="
                px-5
                py-4
                text-[14px]
                text-slate-700
                min-w-[170px]
            ">

                {user.vessel || 'Unassigned'}

            </td>

            {/* ================================================
                COMPLIANCE SCORE
            ================================================ */}

            <td className="
                px-5
                py-4
                min-w-[230px]
            ">

                <ComplianceMeter

                    score={user.compliance_score}

                />

            </td>

            {/* ================================================
                CLEARANCE STATUS
            ================================================ */}

            <td className="
                px-5
                py-4
                text-center
                min-w-[170px]
            ">

                <ClearanceBadge

                    status={user.calculated_status}

                />

            </td>

        </tr>

    );

    // ========================================================
    // 7. MAIN UI
    // ========================================================

    return (

        <div className="space-y-4 animate-fade-in">

            {/* ================================================
                STATUS FILTER BUTTONS
            ================================================ */}

            <div className="flex flex-wrap items-center gap-2">

                <StatusButton

                    label="Everyone"

                    count={statusCounts.everyone}

                    active={statusFilter === ''}

                    loading={loading}

                    onClick={() =>
                        setStatusFilter('')
                    }

                />

                <StatusButton

                    label="Ready"

                    count={statusCounts.ready}

                    active={statusFilter === 'ready'}

                    loading={loading}

                    onClick={() =>
                        setStatusFilter('ready')
                    }

                />

                <StatusButton

                    label="Conditionally ready"

                    count={
                        statusCounts.conditionally_ready
                    }

                    active={
                        statusFilter === 'conditionally_ready'
                    }

                    loading={loading}

                    onClick={() =>
                        setStatusFilter('conditionally_ready')
                    }

                />

                <StatusButton

                    label="Not ready (hard stop)"

                    count={statusCounts.not_ready}

                    active={statusFilter === 'not_ready'}

                    loading={loading}

                    onClick={() =>
                        setStatusFilter('not_ready')
                    }

                />

            </div>

            {/* ================================================
                SEARCH AND EXPORT
            ================================================ */}

            <div className="
                flex
                flex-wrap
                items-center
                gap-3
            ">

                {/* SEARCH */}

                <input

                    type="search"

                    aria-label="Search seafarers by name or rank"

                    placeholder="Name or rank"

                    value={search}

                    onChange={event =>
                        setSearch(event.target.value)
                    }

                    className="
                        w-full
                        sm:w-[320px]
                        h-11
                        px-4
                        border
                        border-slate-300
                        rounded-md
                        bg-[#F4F2EA]
                        text-[14px]
                        text-slate-800
                        placeholder:text-slate-500
                        outline-none
                        focus:border-[#2D6B63]
                        focus:ring-1
                        focus:ring-[#2D6B63]
                    "

                />

                {/* EXPORT */}

                <button

                    type="button"

                    onClick={handleExport}

                    disabled={
                        loading ||
                        filteredSeafarers.length === 0
                    }

                    className="
                        h-11
                        px-5
                        border
                        border-slate-300
                        rounded-md
                        bg-white
                        text-[14px]
                        font-medium
                        text-slate-800
                        hover:bg-[#F4FAFC]
                        transition-colors
                        cursor-pointer
                        disabled:opacity-50
                        disabled:cursor-not-allowed
                    "

                >

                    Export

                </button>

            </div>

            {/* ================================================
                SEAFARERS TABLE
            ================================================ */}

            <div className="
                bg-white
                rounded-lg
                border
                border-slate-200
                overflow-hidden
            ">

                {/* ============================================
                    LOADING STATE
                ============================================ */}

                {loading ? (

                    <div

                        role="status"

                        className="
                            flex
                            flex-col
                            items-center
                            justify-center
                            py-20
                            text-slate-500
                        "

                    >

                        <div className="
                            animate-spin
                            rounded-full
                            h-8
                            w-8
                            border-b-2
                            border-[#2D6B63]
                            mb-4
                        " />

                        <p className="text-[14px]">

                            Loading seafarer readiness data...

                        </p>

                    </div>

                ) : (

                    <div className="overflow-x-auto">

                        <table className="
                            w-full
                            min-w-[950px]
                            border-collapse
                        ">

                            {/* ================================
                                TABLE HEADER
                            ================================ */}

                            <thead className="
                                bg-[#F4FAFC]
                                border-b
                                border-slate-200
                            ">

                                <tr className="
                                    text-left
                                    text-[13px]
                                    font-medium
                                    text-slate-600
                                ">

                                    <th className="px-5 py-3.5">

                                        Seafarer

                                    </th>

                                    <th className="px-5 py-3.5">

                                        Rank

                                    </th>

                                    <th className="px-5 py-3.5">

                                        Ship

                                    </th>

                                    <th className="px-5 py-3.5">

                                        Compliance score

                                    </th>

                                    <th className="px-5 py-3.5 text-center">

                                        Clearance

                                    </th>

                                </tr>

                            </thead>

                            {/* ================================
                                TABLE BODY
                            ================================ */}

                            <tbody className="bg-white">

                                {filteredSeafarers.map(
                                    renderSeafarerRow
                                )}

                                {/* ============================
                                    EMPTY STATE
                                ============================ */}

                                {filteredSeafarers.length === 0 && (

                                    <tr>

                                        <td

                                            colSpan={5}

                                            className="
                                                px-6
                                                py-20
                                                text-center
                                                text-[14px]
                                                text-slate-500
                                            "

                                        >

                                            {search.trim()

                                                ? 'No seafarers found matching your search.'

                                                : 'No seafarers found for this filter combination.'}

                                        </td>

                                    </tr>

                                )}

                            </tbody>

                        </table>

                    </div>

                )}

            </div>

        </div>

    );

};

export default Readiness;