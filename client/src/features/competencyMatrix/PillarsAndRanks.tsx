import React, { useEffect, useState } from 'react';

import { getPillarsAndRanks } from './api';

import type {
    AdminFilters,
    PillarsAndRanksData,
    CompetencyPillar,
    CompetencyRankRow,
    CompetencyLevel,
    RankDisplayMode,
    RankStatus,
    PillarKey
} from './types';

// ============================================================
// PROPS
// ============================================================

interface PillarsAndRanksProps {
    filters: AdminFilters;
    includeTestData?: boolean;
}

// ============================================================
// RANK PRIORITY
// ============================================================

export const RANK_PRIORITY: Record<string, number> = {

    // Top Management
    MASTER: 1,
    MSTR: 1,

    'CHIEF ENGINEER': 2,
    CENG: 2,
    CHENG: 2,

    // Deck Department
    'CHIEF OFFICER': 3,
    COFF: 3,

    'SECOND OFFICER': 4,
    '2OFF': 4,
    '2/OFF': 4,

    'THIRD OFFICER': 5,
    '3OFF': 5,
    '3/OFF': 5,
    A3OFF: 5,

    'DECK CADET': 6,
    TDCK: 6,

    // Engine Department
    'SECOND ENGINEER': 7,
    '2ENG': 7,

    'THIRD ENGINEER': 8,
    '3ENG': 8,

    'FOURTH ENGINEER': 9,
    '4ENG': 9,
    A4ENG: 9,

    'ENGINE CADET': 10,
    GENG: 10,
    GRES: 10,

    // Technical / Electrical
    'ELECTRICAL ENGINEER': 11,
    EE: 11,
    ELEC: 11,
    ELECTRICIAN: 11,
    'J/EE': 11,
    JELE: 11,

    'ASSISTANT ELECTRICIAN': 12,

    // Deck Ratings
    BOSUN: 13,
    BOSN: 13,

    AB: 14,
    ABLE: 14,

    OS: 15,

    'TRAINEE OS': 16,

    // Engine Ratings
    FITTER: 17,
    FITER: 17,
    FTR: 17,
    FTTR: 17,

    OILER: 18,
    WIPER: 19,
    REASS: 20,
    ORSE: 21,

    // Catering / Other
    CHCK: 22,
    CCOK: 22,
    COOK: 22,

    '2COK': 23,
    '2/COK': 23,

    MESS: 24,
    STEWARD: 24,

    SUPY: 25

};

// ============================================================
// RANK ALIASES
// ============================================================

const RANK_ALIASES: Record<string, string> = {

    '2ND OFFICER': 'SECOND OFFICER',

    '3RD OFFICER': 'THIRD OFFICER',

    '2ND ENGINEER': 'SECOND ENGINEER',

    '3RD ENGINEER': 'THIRD ENGINEER',

    '4TH ENGINEER': 'FOURTH ENGINEER',

    'CHIEF COOK': 'COOK',

    'SECOND COOK': '2COK',

    '2ND COOK': '2COK',

    'ABLE SEAMAN': 'AB',

    'ABLE SEAFARER': 'AB',

    'ORDINARY SEAMAN': 'OS',

    'ORDINARY SEAFARER': 'OS',

    'SUPERNUMERARY': 'SUPY'

};

// ============================================================
// NORMALIZE RANK
// ============================================================

const normalizeRank = (
    rank?: string | null
): string => {

    if (!rank) return '';

    const normalized = rank
        .trim()
        .toUpperCase()
        .replace(/\s+/g, ' ')
        .replace(/\s*\/\s*/g, '/');

    return RANK_ALIASES[normalized] || normalized;

};

// ============================================================
// GET RANK PRIORITY
// ============================================================

const getRankPriority = (
    row: CompetencyRankRow
): number => {

    const candidates = [

        row.name,

        row.rank,

        ...(row.rank_variants || [])

    ];

    for (const candidate of candidates) {

        const normalized = normalizeRank(candidate);

        const priority = RANK_PRIORITY[normalized];

        if (typeof priority === 'number') {

            return priority;

        }

    }

    // Unrecognized ranks will appear at the bottom.

    return 999;

};

// ============================================================
// SORT RANKS
// ============================================================

const sortRankRows = (
    rows: CompetencyRankRow[]
): CompetencyRankRow[] => {

    return [...rows].sort((a, b) => {

        const priorityA = getRankPriority(a);

        const priorityB = getRankPriority(b);

        if (priorityA !== priorityB) {

            return priorityA - priorityB;

        }

        return a.name.localeCompare(b.name);

    });

};

// ============================================================
// COLOR CONFIGURATION
// ============================================================

const PILLAR_COLORS: Record<PillarKey, string> = {

    learn: '#D6A444',

    competency: '#2D6B63',

    immersive: '#8472A4',

    assurance: '#93A9A3',

    intelligence: '#BF5E4D'

};

const LEVEL_COLORS: Record<CompetencyLevel, string> = {

    4: 'bg-[#ACD0C2] text-[#174D40]',

    3: 'bg-[#D4E5DB] text-[#245E51]',

    2: 'bg-[#F8E9C9] text-[#805B13]',

    1: 'bg-[#F4D8CF] text-[#963E2D]'

};

const STATUS_COLORS: Record<
    NonNullable<RankStatus>,
    string
> = {

    'On track': 'bg-[#D4E5DB] text-[#245E51]',

    Watch: 'bg-[#F8E9C9] text-[#805B13]',

    Action: 'bg-[#F4D8CF] text-[#963E2D]'

};

// ============================================================
// COMMON STYLES
// ============================================================

const CARD =
    'bg-white rounded-xl border border-slate-200 overflow-hidden';

const BUTTON =
    'rounded-md border px-4 py-2.5 text-[18px] leading-6 font-medium transition-colors';

const TABLE_HEADER =
    'px-4 py-3 text-[16px] leading-6 font-semibold text-slate-600';

const TABLE_CELL =
    'px-4 py-5 text-[18px] leading-6 text-slate-700';

// ============================================================
// FORMATTING HELPERS
// ============================================================

const formatNumber = (
    value: number | null | undefined,
    digits = 1
): string => {

    if (
        value == null ||
        !Number.isFinite(Number(value))
    ) {

        return '—';

    }

    return Number(value).toLocaleString('en-US', {
        maximumFractionDigits: digits
    });

};

const formatPercent = (
    value: number | null | undefined
): string => {

    if (
        value == null ||
        !Number.isFinite(Number(value))
    ) {

        return '—';

    }

    return `${formatNumber(value)}%`;

};

const formatDate = (
    value?: string | null
): string => {

    if (!value) return '—';

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {

        return '—';

    }

    return date.toLocaleDateString('en-GB', {

        day: 'numeric',

        month: 'short',

        year: 'numeric',

        timeZone: 'UTC'

    });

};

const clampPercent = (
    value: number
): number => {

    if (!Number.isFinite(Number(value))) {

        return 0;

    }

    return Math.min(
        100,
        Math.max(0, Number(value))
    );

};

// ============================================================
// KPI CARD
// ============================================================

interface KPICardProps {

    label: string;

    value: string | number;

    description?: string;

    color?: string;

}

const KPICard: React.FC<KPICardProps> = ({
    label,
    value,
    description,
    color = 'text-[#245E51]'
}) => (

    <div className="bg-white border border-slate-200 rounded-lg p-5">

        <p className="text-[18px] leading-6 font-medium text-slate-600">

            {label}

        </p>

        <p className={`mt-2 text-[34px] leading-[42px] font-semibold ${color}`}>

            {value}

        </p>

        {description && (

            <p className="mt-1 text-[18px] leading-6 text-slate-500">

                {description}

            </p>

        )}

    </div>

);

// ============================================================
// PILLAR PROGRESS BAR
// ============================================================

const PillarProgress: React.FC<{
    pillar: CompetencyPillar;
}> = ({ pillar }) => {

    const achieved = pillar.achieved;

    const required = clampPercent(pillar.required);

    const color =
        PILLAR_COLORS[pillar.key] || '#2D6B63';

    return (

        <div className="flex items-center gap-3 min-w-[230px]">

            <div
                className="relative flex-1 h-3 bg-[#F0F0EA] rounded"
                role="img"
                aria-label={
                    `Achieved ${formatPercent(achieved)}, ` +
                    `required ${formatPercent(pillar.required)}`
                }
            >

                {/* Achieved percentage */}

                {achieved != null && (

                    <div
                        className="h-full rounded transition-all duration-300"
                        style={{

                            width: `${clampPercent(achieved)}%`,

                            backgroundColor: color

                        }}
                    />

                )}

                {/* Required level marker */}

                <div
                    className="absolute top-[-3px] bottom-[-3px] w-[2px] bg-slate-800"
                    style={{

                        left: `${required}%`,

                        transform: 'translateX(-50%)'

                    }}
                    title={
                        `Required: ${formatPercent(pillar.required)}`
                    }
                />

            </div>

            <span className="min-w-[80px] text-right text-[18px] leading-6 font-semibold text-slate-800">

                {formatPercent(achieved)}

            </span>

        </div>

    );

};

// ============================================================
// PILLAR GAP BADGE
// ============================================================

const PillarGapBadge: React.FC<{
    pillar: CompetencyPillar;
}> = ({ pillar }) => {

    if (
        pillar.achieved == null ||
        pillar.status === 'no_results'
    ) {

        return (

            <span className="inline-block rounded bg-slate-100 px-2.5 py-1 text-[16px] leading-5 font-medium text-slate-500 whitespace-nowrap">

                No results yet

            </span>

        );

    }

    if (pillar.status === 'met') {

        return (

            <span className="inline-block rounded bg-[#D4E5DB] px-2.5 py-1 text-[16px] leading-5 font-medium text-[#245E51]">

                Met

            </span>

        );

    }

    return (

        <span className="inline-block rounded bg-[#F4D8CF] px-2.5 py-1 text-[16px] leading-5 font-medium text-[#963E2D] whitespace-nowrap">

            {pillar.gap != null

                ? `${formatNumber(pillar.gap)} points short`

                : 'Below target'}

        </span>

    );

};

// ============================================================
// MONTHLY CHANGE
// ============================================================

const MonthlyChange: React.FC<{
    change: number | null;
}> = ({ change }) => {

    if (change == null) {

        return (

            <span className="text-[20px] text-slate-400">

                —

            </span>

        );

    }

    if (change === 0) {

        return (

            <span className="text-[18px] leading-6 text-slate-600 whitespace-nowrap">

                No change

            </span>

        );

    }

    return (

        <span
            className={`text-[18px] leading-6 font-medium whitespace-nowrap ${

                change > 0

                    ? 'text-[#245E51]'

                    : 'text-[#963E2D]'

            }`}
        >

            {change > 0 ? '↑ Up' : '↓ Down'}

            {' '}

            {formatNumber(Math.abs(change))}

        </span>

    );

};

// ============================================================
// RANK SCORE CELL
// ============================================================

interface RankScoreCellProps {

    score: number | null;

    percentage: number | null;

    level: CompetencyLevel | null;

    mode: RankDisplayMode;

}

const RankScoreCell: React.FC<RankScoreCellProps> = ({
    score,
    percentage,
    level,
    mode
}) => {

    const value =

        mode === 'level'

            ? score

            : percentage;

    if (
        value == null ||
        !Number.isFinite(Number(value))
    ) {

        return (

            <span className="inline-flex min-w-[70px] justify-center rounded bg-slate-100 px-2 py-1.5 text-[18px] leading-6 text-slate-400">

                —

            </span>

        );

    }

    const color =

        level != null

            ? (
                LEVEL_COLORS[level] ||
                'bg-slate-100 text-slate-600'
            )

            : 'bg-slate-100 text-slate-600';

    return (

        <span className={`inline-flex min-w-[70px] justify-center rounded px-2 py-1.5 text-[18px] leading-6 font-semibold ${color}`}>

            {mode === 'level'

                ? Number(value).toFixed(1)

                : formatPercent(value)}

        </span>

    );

};

// ============================================================
// RANK STATUS BADGE
// ============================================================

const RankStatusBadge: React.FC<{
    status: RankStatus;
}> = ({ status }) => {

    if (!status) {

        return (

            <span className="text-[20px] text-slate-400">

                —

            </span>

        );

    }

    return (

        <span
            className={`inline-block whitespace-nowrap rounded px-2.5 py-1 text-[16px] leading-5 font-medium ${

                STATUS_COLORS[status] ||
                'bg-slate-100 text-slate-600'

            }`}
        >

            {status}

        </span>

    );

};

// ============================================================
// CSV HELPER
// ============================================================

const escapeCSV = (
    value: string | number | null | undefined
): string => {

    let text =

        value == null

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
// MAIN COMPONENT
// ============================================================

const PillarsAndRanks: React.FC<PillarsAndRanksProps> = ({

    filters,

    includeTestData = false

}) => {

    // ========================================================
    // 1. DISPLAY MODE
    // ========================================================

    const [displayMode, setDisplayMode] =
        useState<RankDisplayMode>('level');

    // ========================================================
    // 2. REFRESH STATE
    // ========================================================

    const [revision, setRevision] =
        useState(0);

    // ========================================================
    // 3. COMPANY AND VESSEL FILTERS
    // ========================================================

    const companyId =

        filters.company_id === 'All Companies'

            ? undefined

            : filters.company_id;

    const shipId = filters.ship_id;

    // ========================================================
    // 4. REQUEST KEY
    // ========================================================

    const requestKey = JSON.stringify([

        companyId || '',

        shipId || '',

        includeTestData,

        revision

    ]);

    // ========================================================
    // 5. API STATE
    // ========================================================

    const [state, setState] = useState<{

        key: string;

        data: PillarsAndRanksData | null;

        loading: boolean;

        error: string | null;

    }>({

        key: '',

        data: null,

        loading: true,

        error: null

    });

    // ========================================================
    // 6. FETCH PILLARS AND RANKS
    // ========================================================

    useEffect(() => {

        let isMounted = true;

        const controller =
            new AbortController();

        const loadData = async () => {

            setState({

                key: requestKey,

                data: null,

                loading: true,

                error: null

            });

            try {

                const response =
                    await getPillarsAndRanks(

                        {

                            company_id: companyId,

                            ship_id: shipId,

                            // Include test data only when
                            // enabled by the parent component.

                            excludeTest: !includeTestData

                        },

                        controller.signal

                    );

                if (
                    !response.pillars ||
                    !response.ranks ||
                    !response.pillars.summary
                ) {

                    throw new Error(

                        'Incomplete competency data received'

                    );

                }

                if (isMounted) {

                    setState({

                        key: requestKey,

                        data: response,

                        loading: false,

                        error: null

                    });

                }

            } catch (error) {

                if (
                    !isMounted ||
                    controller.signal.aborted
                ) {

                    return;

                }

                controller.abort();

                console.error(

                    'Failed to load pillars and ranks:',

                    error

                );

                const apiError = error as {

                    response?: {

                        data?: {

                            message?: string;

                            error?: string;

                        };

                    };

                };

                const message =

                    apiError?.response?.data?.message ||

                    apiError?.response?.data?.error ||

                    'Unable to load pillars and ranks. Please try again.';

                setState({

                    key: requestKey,

                    data: null,

                    loading: false,

                    error: message

                });

            }

        };

        loadData();

        return () => {

            isMounted = false;

            controller.abort();

        };

    }, [

        companyId,

        shipId,

        includeTestData,

        requestKey

    ]);

    // ========================================================
    // 7. LOADING STATE
    // ========================================================

    if (
        state.key !== requestKey ||
        state.loading
    ) {

        return (

            <div
                className="flex flex-col items-center justify-center min-h-[350px] gap-3"
                role="status"
            >

                <div className="h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-[#2D6B63]" />

                <p className="text-[18px] leading-6 text-slate-500">

                    Loading pillars and ranks...

                </p>

            </div>

        );

    }

    // ========================================================
    // 8. ERROR STATE
    // ========================================================

    if (state.error) {

        return (

            <div className="flex flex-col items-center justify-center min-h-[350px] gap-4">

                <p
                    role="alert"
                    className="text-[18px] leading-6 text-red-600 text-center"
                >

                    {state.error}

                </p>

                <button
                    type="button"
                    onClick={() =>

                        setRevision(
                            previous => previous + 1
                        )

                    }
                    className="rounded-md bg-[#2D6B63] px-5 py-2 text-[18px] leading-6 font-medium text-white hover:bg-[#245E51]"
                >

                    Try again

                </button>

            </div>

        );

    }

    // ========================================================
    // 9. EMPTY STATE
    // ========================================================

    if (!state.data) {

        return (

            <div className="flex items-center justify-center min-h-[350px] text-[18px] leading-6 text-slate-500">

                No competency data available.

            </div>

        );

    }

    // ========================================================
    // 10. PREPARE RESPONSE DATA
    // ========================================================

    const pillarsData =
        state.data.pillars;

    const ranksData =
        state.data.ranks;

    const summary =
        pillarsData.summary;

    const pillars =
        pillarsData.pillars || [];

    const rankPillars =
        ranksData.pillars || [];

    // ========================================================
    // INCLUDE INDIVIDUAL RANKS ONLY
    //
    // Department summary rows such as:
    // Deck, Engine, Catering and Other
    // are intentionally not displayed.
    // ========================================================

    const rankRows = sortRankRows(

        (ranksData.ranks || []).filter(

            row => row.row_type === 'rank'

        )

    );

    // ========================================================
    // 11. EXPORT RANK MATRIX
    // ========================================================

    const handleExport = () => {

        const header = [

            'Rank',

            'Row type',

            'Department',

            'Crew',

            ...rankPillars.map(pillar =>

                `${pillar.label} ${

                    displayMode === 'percent'

                        ? '(%)'

                        : '(Level)'

                }`

            ),

            displayMode === 'percent'

                ? 'Overall (%)'

                : 'Overall (Level)',

            'Status'

        ];

        const rows = rankRows.map(row => [

            row.name,

            row.row_type,

            row.department,

            row.crew,

            ...rankPillars.map(pillar =>

                displayMode === 'level'

                    ? row.scores?.[pillar.key]

                    : row.percentages?.[pillar.key]

            ),

            displayMode === 'level'

                ? row.overall

                : row.overall_percentage,

            row.status

        ]);

        const csv = [

            header,

            ...rows

        ]
            .map(row =>

                row.map(escapeCSV).join(',')

            )
            .join('\r\n');

        const blob = new Blob(

            ['\uFEFF', csv],

            {

                type: 'text/csv;charset=utf-8;'

            }

        );

        const url =
            URL.createObjectURL(blob);

        const link =
            document.createElement('a');

        link.href = url;

        link.download =

            `competency-rank-matrix-${displayMode}${

                includeTestData
                    ? '-including-test-data'
                    : ''

            }.csv`;

        document.body.appendChild(link);

        link.click();

        link.remove();

        window.setTimeout(

            () => URL.revokeObjectURL(url),

            1000

        );

    };

    // ========================================================
    // 12. RENDER RANK MATRIX ROW
    // ========================================================

    const renderRankRow = (
        row: CompetencyRankRow
    ) => (

        <tr
            key={`${row.row_type}-${row.key}`}
            className="border-b border-slate-100 bg-white hover:bg-slate-50"
        >

            {/* Rank name */}

            <td className="px-5 py-3 text-[18px] leading-6 font-medium text-slate-800 whitespace-nowrap">

                <span
                    title={
                        row.rank_variants?.length

                            ? row.rank_variants.join(', ')

                            : row.name
                    }
                >

                    {row.name}

                </span>

            </td>

            {/* Crew count */}

            <td className="px-4 py-3 text-center text-[18px] leading-6 text-slate-700">

                {formatNumber(row.crew, 0)}

            </td>

            {/* Pillar scores */}

            {rankPillars.map(pillar => (

                <td
                    key={pillar.key}
                    className="px-3 py-3 text-center"
                >

                    <RankScoreCell

                        score={
                            row.scores?.[pillar.key] ?? null
                        }

                        percentage={
                            row.percentages?.[pillar.key] ?? null
                        }

                        level={
                            row.levels?.[pillar.key] ?? null
                        }

                        mode={displayMode}

                    />

                </td>

            ))}

            {/* Overall competency */}

            <td className="px-4 py-3 text-center">

                <RankScoreCell

                    score={row.overall}

                    percentage={
                        row.overall_percentage
                    }

                    level={
                        row.overallLevel
                    }

                    mode={displayMode}

                />

            </td>

            {/* Status */}

            <td className="px-4 py-3 text-center">

                <RankStatusBadge

                    status={row.status}

                />

            </td>

        </tr>

    );

    // ========================================================
    // 13. MAIN UI
    // ========================================================

    return (

        <div className="space-y-6">

            {/* ================================================
                TEST DATA WARNING
            ================================================ */}

            {/* {includeTestData && (

                <div
                    role="status"
                    className="rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-[16px] leading-6 text-amber-800"
                >

                    Test users and test vessels are included
                    in the displayed competency results.

                </div>

            )} */}

            {/* ================================================
                SUMMARY KPI CARDS
            ================================================ */}

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">

                <KPICard

                    label="Competency index"

                    value={
                        formatNumber(
                            summary.competency_index
                        )
                    }

                    description="Average of pillars with results"

                    color="text-[#245E51]"

                />

                <KPICard

                    label="Pillars at the required level"

                    value={
                        `${summary.pillars_met} of ${summary.pillars_measured}`
                    }

                    description={
                        `${summary.pillars_without_results} ${

                            summary.pillars_without_results === 1

                                ? 'pillar'

                                : 'pillars'

                        } without results`
                    }

                    color="text-[#805B13]"

                />

                <KPICard

                    label="Largest shortfall"

                    value={
                        summary.largest_shortfall?.label ||

                        (
                            summary.pillars_measured > 0

                                ? 'None'

                                : 'No results'
                        )
                    }

                    description={

                        summary.largest_shortfall

                            ? `${formatNumber(
                                summary.largest_shortfall.gap
                            )} points below required`

                            : summary.pillars_measured > 0

                                ? 'All measured pillars meet target'

                                : 'No measurable pillar data'

                    }

                    color={

                        summary.largest_shortfall

                            ? 'text-[#963E2D]'

                            : 'text-[#245E51]'

                    }

                />

                <KPICard

                    label="People with results"

                    value={
                        formatNumber(
                            summary.people_with_results,
                            0
                        )
                    }

                    description={
                        `of ${formatNumber(
                            summary.total_crew,
                            0
                        )} crew`
                    }

                    color="text-[#205B64]"

                />

            </div>

            {/* ================================================
                PILLARS: ACHIEVED AGAINST REQUIRED
            ================================================ */}

            <div className={CARD}>

                {/* Section header */}

                <div className="px-6 py-5">

                    <h2 className="text-[22px] leading-8 font-semibold text-slate-900">

                        Pillars: achieved against required

                    </h2>

                    <p className="mt-1 text-[18px] leading-6 text-slate-500">

                        Fleet competency performance against
                        the required level.

                    </p>

                    {summary.required_index != null && (

                        <p className="mt-2 text-[18px] leading-6 text-slate-600">

                            Overall required level:

                            {' '}

                            <span className="font-semibold text-slate-800">

                                {formatPercent(
                                    summary.required_index
                                )}

                            </span>

                        </p>

                    )}

                </div>

                {/* ============================================
                    PILLARS TABLE
                ============================================ */}

                <div className="overflow-x-auto">

                    <table className="w-full min-w-[1200px] text-left">

                        <thead className="bg-[#F4FAFC] border-y border-slate-200">

                            <tr>

                                <th className={`${TABLE_HEADER} px-6`}>

                                    Pillar

                                </th>

                                <th className={`${TABLE_HEADER} min-w-[280px]`}>

                                    Achieved

                                </th>

                                <th className={TABLE_HEADER}>

                                    Required

                                </th>

                                <th className={TABLE_HEADER}>

                                    Gap

                                </th>

                                <th className={`${TABLE_HEADER} min-w-[160px]`}>

                                    Since last month

                                </th>

                                <th className={`${TABLE_HEADER} min-w-[280px]`}>

                                    What it is made of

                                </th>

                            </tr>

                        </thead>

                        <tbody>

                            {pillars.length === 0 && (

                                <tr>

                                    <td
                                        colSpan={6}
                                        className="px-5 py-12 text-center text-[18px] leading-6 text-slate-500"
                                    >

                                        No pillar results available.

                                    </td>

                                </tr>

                            )}

                            {pillars.map(pillar => {

                                const metrics =

                                    pillar.metrics ||

                                    pillarsData.measures?.[pillar.key] ||

                                    [];

                                return (

                                    <tr
                                        key={pillar.key}
                                        className="bg-white border-b border-slate-200 last:border-b-0"
                                    >

                                        {/* Pillar name */}

                                        <td className={`${TABLE_CELL} px-6`}>

                                            <span
                                                className="text-[18px] leading-6 font-semibold"
                                                style={{

                                                    color:

                                                        PILLAR_COLORS[pillar.key] ||

                                                        '#334155'

                                                }}
                                            >

                                                {pillar.label}

                                            </span>

                                        </td>

                                        {/* Achieved */}

                                        <td className={TABLE_CELL}>

                                            <PillarProgress

                                                pillar={pillar}

                                            />

                                        </td>

                                        {/* Required */}

                                        <td className={TABLE_CELL}>

                                            <span className="inline-flex rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-[18px] leading-6 font-medium text-slate-700">

                                                {formatPercent(
                                                    pillar.required
                                                )}

                                            </span>

                                        </td>

                                        {/* Gap */}

                                        <td className={TABLE_CELL}>

                                            <PillarGapBadge

                                                pillar={pillar}

                                            />

                                        </td>

                                        {/* Monthly change */}

                                        <td className={TABLE_CELL}>

                                            <MonthlyChange

                                                change={pillar.change}

                                            />

                                        </td>

                                        {/* Individual pillar metrics */}

                                        <td className={TABLE_CELL}>

                                            {metrics.length > 0 ? (

                                                <div className="space-y-1.5">

                                                    {metrics.map(metric => (

                                                        <div
                                                            key={metric.key}
                                                            className="text-[16px] leading-relaxed text-slate-600"
                                                        >

                                                            {metric.label}

                                                            {' '}

                                                            <span className="font-semibold text-slate-800">

                                                                {formatNumber(
                                                                    metric.value
                                                                )}

                                                                {metric.value != null &&
                                                                    metric.unit &&
                                                                    metric.unit}

                                                            </span>

                                                        </div>

                                                    ))}

                                                </div>

                                            ) : (

                                                <p className="text-[16px] leading-6 text-slate-500">

                                                    No results recorded

                                                </p>

                                            )}

                                            {pillar.note && (

                                                <p className="mt-2 text-[16px] leading-6 text-slate-500">

                                                    {pillar.note}

                                                </p>

                                            )}

                                        </td>

                                    </tr>

                                );

                            })}

                        </tbody>

                    </table>

                </div>

                {/* ============================================
                    MONTHLY REFERENCE
                ============================================ */}

                {pillarsData.last_month_end && (

                    <div className="border-t border-slate-200 px-6 py-3 text-[16px] leading-6 text-slate-500">

                        Monthly changes are compared with

                        {' '}

                        {formatDate(
                            pillarsData.last_month_end
                        )}.

                    </div>

                )}

            </div>

            {/* ================================================
                RANK MATRIX
            ================================================ */}

            <div className={CARD}>

                {/* ============================================
                    SECTION HEADER AND CONTROLS
                ============================================ */}

                <div className="px-6 py-5">

                    <div className="flex flex-wrap items-center justify-between gap-4">

                        <div>

                            <h2 className="text-[22px] leading-8 font-semibold text-slate-900">

                                Rank matrix

                            </h2>

                            <p className="mt-1 text-[18px] leading-6 text-slate-500">

                                {formatNumber(
                                    ranksData.total_ranks,
                                    0
                                )}

                                {' ranks · '}

                                {formatNumber(
                                    ranksData.total_crew,
                                    0
                                )}

                                {' crew'}

                            </p>

                        </div>

                        <div className="flex flex-wrap items-center gap-2">

                            {/* Level display */}

                            <button
                                type="button"
                                aria-pressed={
                                    displayMode === 'level'
                                }
                                onClick={() =>
                                    setDisplayMode('level')
                                }
                                className={`${BUTTON} ${

                                    displayMode === 'level'

                                        ? 'border-[#ACD0C2] bg-[#D4E5DB] text-[#245E51]'

                                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'

                                }`}
                            >

                                Level 1 to 4

                            </button>

                            {/* Percentage display */}

                            <button
                                type="button"
                                aria-pressed={
                                    displayMode === 'percent'
                                }
                                onClick={() =>
                                    setDisplayMode('percent')
                                }
                                className={`${BUTTON} ${

                                    displayMode === 'percent'

                                        ? 'border-[#ACD0C2] bg-[#D4E5DB] text-[#245E51]'

                                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'

                                }`}
                            >

                                Percent

                            </button>

                            {/* CSV export */}

                            <button
                                type="button"
                                onClick={handleExport}
                                disabled={
                                    rankRows.length === 0
                                }
                                className={`${BUTTON} border-slate-300 bg-white text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50`}
                            >

                                Export CSV

                            </button>

                        </div>

                    </div>

                    <p className="mt-4 text-[18px] leading-7 text-slate-500">

                        {displayMode === 'level'

                            ? 'Level 1 represents no achievement and level 4 represents full achievement.'

                            : 'Percentage of achievement across each measurable competency pillar.'}

                    </p>

                </div>

                {/* ============================================
                    COMPETENCY LEVEL LEGEND
                ============================================ */}

                <div className="flex flex-wrap items-center gap-x-5 gap-y-3 px-6 pb-5">

                    {(ranksData.legend || []).map(item => (

                        <div
                            key={item.level}
                            className="flex items-center gap-2"
                            title={item.rule}
                        >

                            <span
                                className={`inline-block h-4 w-4 rounded-sm ${

                                    LEVEL_COLORS[item.level]

                                }`}
                            />

                            <span className="text-[16px] leading-6 text-slate-600">

                                {item.label}

                                {displayMode === 'level' && (

                                    <span className="ml-1 text-slate-400">

                                        ({item.rule})

                                    </span>

                                )}

                            </span>

                        </div>

                    ))}

                    <div className="flex items-center gap-2">

                        <span className="h-4 w-4 rounded-sm bg-slate-100" />

                        <span className="text-[16px] leading-6 text-slate-600">

                            No results

                        </span>

                    </div>

                </div>

                {/* ============================================
                    RANK MATRIX TABLE
                ============================================ */}

                <div className="overflow-x-auto">

                    <table className="w-full min-w-[1300px]">

                        <thead className="bg-[#F4FAFC] border-y border-slate-200">

                            <tr>

                                <th className={`${TABLE_HEADER} px-5 text-left min-w-[210px]`}>

                                    Rank

                                </th>

                                <th className={`${TABLE_HEADER} text-center`}>

                                    Crew

                                </th>

                                {rankPillars.map(pillar => (

                                    <th
                                        key={pillar.key}
                                        className={`${TABLE_HEADER} px-3 text-center whitespace-nowrap`}
                                    >

                                        {pillar.label}

                                    </th>

                                ))}

                                <th className={`${TABLE_HEADER} text-center`}>

                                    Overall

                                </th>

                                <th className={`${TABLE_HEADER} text-center`}>

                                    Status

                                </th>

                            </tr>

                        </thead>

                        <tbody>

                            {/* =================================
                                INDIVIDUAL RANKS ONLY

                                Sorted by RANK_PRIORITY.
                            ================================= */}

                            {rankRows.map(renderRankRow)}

                            {/* =================================
                                EMPTY STATE
                            ================================= */}

                            {rankRows.length === 0 && (

                                <tr>

                                    <td
                                        colSpan={
                                            rankPillars.length + 4
                                        }
                                        className="px-5 py-12 text-center text-[18px] leading-6 text-slate-500"
                                    >

                                        No rank competency results available.

                                    </td>

                                </tr>

                            )}

                        </tbody>

                    </table>

                </div>

                {/* ============================================
                    FOOTER
                ============================================ */}

                <div className="px-6 py-4 border-t border-slate-200">

                    <p className="text-[16px] leading-relaxed text-slate-500">

                        Results are calculated from actual crew records.
                        Rank spelling variations are grouped by the backend.
                        A dash indicates that no measurable result is
                        available, rather than a score of zero.

                    </p>

                </div>

            </div>

        </div>

    );

};

export default PillarsAndRanks;