import { useState, type ReactNode } from "react";

import { useAnalytics } from "../hooks/useAnalytics";
import { endpoints } from "../services/analyticsApi";

import {
    num,
    obj,
    rows,
    type PageProps,
    type Row,
} from "../types/analytics.types";

import {
    DataState,
    Table,
    pct,
    status,
} from "../components/AnalyticsUI";

// ============================================================
// ASSESSMENT PAGE STYLES
// ============================================================

const chartPanel =
    "min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5";

const chartGrid =
    "grid min-w-0 grid-cols-1 items-stretch gap-3.5 [@container_fmi-assessment_(min-width:721px)]:grid-cols-2";

const tones = [
    {
        card: "border-[#f2d6ce] bg-[linear-gradient(125deg,#fff8f5,#ffddd4)]",
        icon: "bg-[#ff9a8b]/[.26] text-[#a34e43]",
        bar: "bg-[linear-gradient(90deg,#d66b59,#ff9a8b)]",
    },
    {
        card: "border-[#cde7f0] bg-[linear-gradient(125deg,#f6fcff,#dcf4fc)]",
        icon: "bg-[#a1e8ff]/[.43] text-[#22677c]",
        bar: "bg-[linear-gradient(90deg,#238ca8,#a1e8ff)]",
    },
    {
        card: "border-[#f0e0ba] bg-[linear-gradient(125deg,#fffdf5,#fff0cb)]",
        icon: "bg-[#fecf6a]/[.32] text-[#8a641d]",
        bar: "bg-[linear-gradient(90deg,#d58b25,#fecf6a)]",
    },
    {
        card: "border-[#f1dbcd] bg-[linear-gradient(125deg,#fffaf6,#ffe7d7)]",
        icon: "bg-[#ffc3a0]/[.33] text-[#9b5837]",
        bar: "bg-[linear-gradient(90deg,#d66b59,#ffc3a0)]",
    },
] as const;

// ============================================================
// TYPES
// ============================================================

type IconName =
    | "book"
    | "people"
    | "check"
    | "clock"
    | "list"
    | "ship"
    | "archive"
    | "cancel";

type Metric = {
    key: string;
    title: string;
    icon: IconName;
    unit?: "%";
};

// ============================================================
// ASSESSMENT OVERVIEW KPI CONFIGURATION
// ============================================================

const overviewMetrics: Metric[] = [
    {
        key: "total_assessments",
        title: "Total assessments",
        icon: "book",
    },
    // {
    //     key: "published_assessments",
    //     title: "Published assessments",
    //     icon: "check",
    // },
    // {
    //     key: "unpublished_assessments",
    //     title: "Unpublished assessments",
    //     icon: "archive",
    // },
    {
        key: "total_attempts",
        title: "Total attempts",
        icon: "list",
    },
    // {
    //     key: "unique_participants",
    //     title: "Unique participants",
    //     icon: "people",
    // },
    // {
    //     key: "evaluated_attempts",
    //     title: "Evaluated attempts",
    //     icon: "check",
    // },
    {
        key: "average_score_percentage",
        title: "Average score",
        icon: "check",
        unit: "%",
    },
    {
        key: "overall_pass_rate",
        title: "Overall pass rate",
        icon: "check",
        unit: "%",
    },
];

// ============================================================
// ASSIGNMENT KPI CONFIGURATION
// ============================================================

const assignmentMetrics: Metric[] = [
    {
        key: "total_assignments",
        title: "Total assignments",
        icon: "list",
    },
    {
        key: "assigned_assessments",
        title: "Assigned assessments",
        icon: "book",
    },
    {
        key: "assigned_users",
        title: "Assigned users",
        icon: "people",
    },
    {
        key: "assigned_ships",
        title: "Assigned ships",
        icon: "ship",
    },
    {
        key: "completed",
        title: "Completed",
        icon: "check",
    },
    // {
    //     key: "in_progress",
    //     title: "In progress",
    //     icon: "clock",
    // },
    {
        key: "failed",
        title: "Failed",
        icon: "cancel",
    },
    {
        key: "overdue",
        title: "Overdue",
        icon: "clock",
    },
    // {
    //     key: "pending_evaluation",
    //     title: "Pending evaluation",
    //     icon: "clock",
    // },
    {
        key: "completion_rate",
        title: "Completion rate",
        icon: "check",
        unit: "%",
    },
];

// ============================================================
// NUMBER FORMATTING
// ============================================================

const countFormatter = new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 0,
});

const decimalFormatter = new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 2,
});

function readNumber(value: unknown): number | null {

    const n = num(value);

    return n !== null &&
        Number.isFinite(n) &&
        n >= 0
        ? n
        : null;
}

function displayNumber(
    value: unknown,
    decimal = false
): string {

    const n = readNumber(value);

    if (n === null) {
        return "—";
    }

    return (
        decimal
            ? decimalFormatter
            : countFormatter
    ).format(n);
}

// ============================================================
// ASSESSMENT KPI ICONS
// ============================================================

function AssessmentIcon({
    name,
}: {
    name: IconName;
}) {

    const paths: Record<IconName, ReactNode> = {

        book: (
            <path d="M12 6 3 3v16l9 3 9-3V3l-9 3Zm0 0v16" />
        ),

        people: (
            <>
                <circle cx="9" cy="7" r="3" />

                <path d="M3 20v-2a6 6 0 0 1 12 0v2M16 4a3 3 0 0 1 0 6M17 14a5 5 0 0 1 4 5v1" />
            </>
        ),

        check: (
            <>
                <circle cx="12" cy="12" r="9" />

                <path d="m8 12 3 3 5-6" />
            </>
        ),

        clock: (
            <>
                <circle cx="12" cy="12" r="9" />

                <path d="M12 7v5l3 2" />
            </>
        ),

        list: (
            <>
                <rect
                    x="5"
                    y="4"
                    width="14"
                    height="17"
                    rx="2"
                />

                <path d="M9 4V2h6v2M9 10h6M9 14h6M9 18h6" />
            </>
        ),

        ship: (
            <>
                <path d="M12 2v4M6 12V6h12v6M12 9l9 4-3 5H6l-3-5 9-4Z" />

                <path d="M2 21c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2 2-2 4-2" />
            </>
        ),

        archive: (
            <>
                <rect
                    x="3"
                    y="4"
                    width="18"
                    height="4"
                    rx="1"
                />

                <path d="M5 8v12h14V8M9 12h6" />
            </>
        ),

        cancel: (
            <>
                <circle cx="12" cy="12" r="9" />

                <path d="m9 9 6 6m0-6-6 6" />
            </>
        ),
    };

    return (
        <svg
            viewBox="0 0 24 24"
            width="22"
            height="22"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.65"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            {paths[name]}
        </svg>
    );
}

// ============================================================
// ASSESSMENT KPI CARDS
// ============================================================

function AssessmentKPIs({
    data,
    metrics,
    columns = 4,
}: {
    data: Row;
    metrics: Metric[];
    columns?: 4 | 5;
}) {

    const gridColumns =
        columns === 5
            ? "[@container_fmi-assessment_(min-width:1250px)]:grid-cols-5"
            : "";

    return (
        <div
            className={`
                grid grid-cols-1 gap-3.5
                [@container_fmi-assessment_(min-width:421px)]:grid-cols-2
                [@container_fmi-assessment_(min-width:721px)]:grid-cols-3
                [@container_fmi-assessment_(min-width:980px)]:grid-cols-4
                ${gridColumns}
            `}
        >

            {metrics.map((metric, index) => {

                const tone =
                    tones[index % tones.length];

                const value =
                    readNumber(data[metric.key]);

                const showProgress =
                    metric.unit === "%" &&
                    value !== null &&
                    value <= 100;

                return (
                    <article
                        key={metric.key}
                        className={`
                            flex min-h-[112px] min-w-0
                            flex-col justify-between gap-2
                            overflow-hidden rounded-[13px]
                            border p-[15px]
                            shadow-[0_2px_7px_rgba(30,50,70,0.045)]
                            [@container_fmi-assessment_(min-width:421px)]:min-h-[132px]
                            [@container_fmi-assessment_(min-width:421px)]:p-5
                            ${tone.card}
                        `}
                    >

                        {/* KPI Title and Icon */}
                        <div className="flex items-center justify-between gap-3">

                            <span className="min-w-0 text-base font-semibold leading-snug text-slate-700">
                                {metric.title}
                            </span>

                            <span
                                className={`
                                    grid h-10 w-10 shrink-0
                                    place-items-center rounded-[9px]
                                    ${tone.icon}
                                `}
                            >
                                <AssessmentIcon name={metric.icon} />
                            </span>

                        </div>

                        {/* KPI Value */}
                        <div className="break-words text-[clamp(27px,2.8vw,36px)] font-[680] leading-tight tracking-[-0.045em] text-[#142b41] [overflow-wrap:anywhere]">
                            {value === null
                                ? "—"
                                : displayNumber(
                                    value,
                                    Boolean(metric.unit)
                                ) + (metric.unit ?? "")}
                        </div>

                        {/* Percentage Progress Bar */}
                        {showProgress && value !== null && (
                            <div
                                className="h-1.5 w-full overflow-hidden rounded-full bg-[#eaf0f5]"
                                role="meter"
                                aria-label={metric.title}
                                aria-valuemin={0}
                                aria-valuemax={100}
                                aria-valuenow={value}
                            >
                                <span
                                    className={`block h-full rounded-full ${tone.bar}`}
                                    style={{
                                        width: `${value}%`,
                                    }}
                                />
                            </div>
                        )}

                    </article>
                );
            })}

        </div>
    );
}

// ============================================================
// ASSESSMENT DISTRIBUTION CONFIGURATION
// ============================================================

type DistributionField = {
    key: string;
    label: string;
    color: string;
};

const passFailFields = [
    {
        key: "passed_attempts",
        label: "Passed",
        color: "#0F766E",
    },
    {
        key: "failed_attempts",
        label: "Failed",
        color: "#DC2626",
    },
] as const;

const attemptStatusFields = [
    {
        key: "evaluated_attempts",
        label: "Evaluated",
        color: "#0F766E",
    },
    {
        key: "in_progress_attempts",
        label: "In progress",
        color: "#3B82F6",
    },
    {
        key: "pending_evaluation",
        label: "Pending evaluation",
        color: "#D97706",
    },
    {
        key: "expired_attempts",
        label: "Expired",
        color: "#DC2626",
    },
] as const;

// ============================================================
// ASSESSMENT DISTRIBUTION DONUT CHART
// ============================================================

function AssessmentDistribution({
    title,
    totalLabel,
    data,
    fields,
}: {
    title: string;
    totalLabel: string;
    data: Row;
    fields: readonly DistributionField[];
}) {

    const items = fields.map((item) => ({
        ...item,
        value: readNumber(data[item.key]),
    }));

    const complete = items.every(
        (item) => item.value !== null
    );

    const hasData = items.some(
        (item) => item.value !== null
    );

    const total = items.reduce(
        (sum, item) => sum + (item.value ?? 0),
        0
    );

    const showShares =
        complete && total > 0;

    let offset = 0;

    const circumference =
        2 * Math.PI * 78;

    return (
        <section
            className={`${chartPanel} flex flex-col [container-type:inline-size] [container-name:assessment-distribution]`}
        >

            {/* Chart Heading */}
            <h3 className="mb-4 text-base font-semibold text-slate-900">
                {title}
            </h3>

            {!hasData ? (
                <div className="grid min-h-40 flex-1 place-items-center text-sm text-slate-500">
                    No assessment distribution data available.
                </div>
            ) : (
                <div className="grid min-h-[270px] flex-1 grid-cols-1 content-center items-center gap-5 [@container_assessment-distribution_(min-width:510px)]:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">

                    {/* Donut Chart */}
                    <div className="relative aspect-square w-full max-w-[220px] justify-self-center">

                        <svg
                            viewBox="0 0 200 200"
                            role="img"
                            aria-label={items.map(
                                (item) =>
                                    `${item.label}: ${displayNumber(item.value)}`
                            ).join(", ")}
                            className="block h-full w-full"
                        >

                            {/* Background Circle */}
                            <circle
                                cx="100"
                                cy="100"
                                r="78"
                                stroke="#eef2f6"
                                strokeWidth="25"
                                fill="none"
                            />

                            {/* Donut Segments */}
                            {showShares && items.map((item) => {

                                const length =
                                    ((item.value ?? 0) / total) *
                                    circumference;

                                const dashOffset =
                                    -offset;

                                offset += length;

                                if (length === 0) {
                                    return null;
                                }

                                return (
                                    <circle
                                        key={item.key}
                                        cx="100"
                                        cy="100"
                                        r="78"
                                        stroke={item.color}
                                        fill="none"
                                        strokeWidth="25"
                                        strokeDasharray={`${length} ${
                                            circumference - length
                                        }`}
                                        strokeDashoffset={dashOffset}
                                        transform="rotate(-90 100 100)"
                                    >
                                        <title>
                                            {item.label}:{" "}
                                            {displayNumber(item.value)}
                                        </title>
                                    </circle>
                                );
                            })}

                        </svg>

                        {/* Donut Total */}
                        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">

                            <strong className="text-3xl font-bold tracking-tight">
                                {complete
                                    ? displayNumber(total)
                                    : "—"}
                            </strong>

                            <span className="text-xs text-slate-500">
                                {totalLabel}
                            </span>

                        </div>

                    </div>

                    {/* Distribution Details */}
                    <div className="space-y-4">

                        {items.map((item) => {

                            const share =
                                showShares &&
                                item.value !== null
                                    ? item.value / total * 100
                                    : null;

                            return (
                                <div key={item.key}>

                                    <div className="mb-1.5 flex items-center justify-between gap-2 text-[13px]">

                                        <span className="flex min-w-0 items-center gap-2 text-slate-600">

                                            <span
                                                className="h-2.5 w-2.5 shrink-0 rounded-full"
                                                style={{
                                                    background: item.color,
                                                }}
                                            />

                                            {item.label}

                                        </span>

                                        <strong className="shrink-0 tabular-nums">
                                            {displayNumber(item.value)}
                                        </strong>

                                        <span className="w-14 shrink-0 text-right text-xs text-slate-500">
                                            {share === null
                                                ? "—"
                                                : displayNumber(
                                                    share,
                                                    true
                                                ) + "%"}
                                        </span>

                                    </div>

                                    {/* Distribution Progress Bar */}
                                    <div
                                        aria-hidden="true"
                                        className="h-1.5 overflow-hidden rounded-full bg-slate-100"
                                    >
                                        {share !== null && (
                                            <div
                                                className="h-full rounded-full"
                                                style={{
                                                    width: `${share}%`,
                                                    background: item.color,
                                                }}
                                            />
                                        )}
                                    </div>

                                </div>
                            );
                        })}

                        {!complete && (
                            <p className="text-xs text-slate-500">
                                Some status counts are unavailable.
                            </p>
                        )}

                    </div>

                </div>
            )}

        </section>
    );
}

// ============================================================
// ASSESSMENT HORIZONTAL BAR CHART
// ============================================================

function AssessmentBarChart({
    title,
    data,
    labelKey,
    valueKey,
    percent = false,
    tone,
}: {
    title: string;
    data: Row[];
    labelKey: string;
    valueKey: string;
    percent?: boolean;
    tone: "coral" | "aqua";
}) {

    const entries = data
        .map((row) => ({
            name: String(
                row[labelKey] ?? "Unspecified"
            ),
            value: readNumber(row[valueKey]),
        }))
        .filter(
            (row): row is {
                name: string;
                value: number;
            } => row.value !== null
        )
        .sort((a, b) => b.value - a.value);

    const shown = entries.slice(0, 12);

    const max = percent
        ? 100
        : Math.max(
            1,
            ...shown.map((row) => row.value)
        );

    const barClass =
        tone === "coral"
            ? tones[0].bar
            : tones[1].bar;

    return (
        <section className={chartPanel}>

            <h3 className="mb-4 text-base font-semibold text-slate-900">
                {title}
            </h3>

            {shown.length === 0 ? (
                <div className="grid min-h-40 place-items-center text-sm text-slate-500">
                    No chart data available.
                </div>
            ) : (
                <>

                    {/* Chart Content */}
                    <div className="max-h-[355px] space-y-3.5 overflow-y-auto pr-2">

                        {shown.map((row, index) => (
                            <div key={`${row.name}-${index}`}>

                                {/* Assessment Name and Value */}
                                <div className="mb-1.5 flex items-end justify-between gap-3 text-[13px] text-slate-700">

                                    <span className="min-w-0 break-words">
                                        {row.name}
                                    </span>

                                    <strong className="shrink-0 tabular-nums">
                                        {displayNumber(
                                            row.value,
                                            percent
                                        )}
                                        {percent ? "%" : ""}
                                    </strong>

                                </div>

                                {/* Gradient Bar */}
                                <div
                                    aria-hidden="true"
                                    className="h-2.5 overflow-hidden rounded-full bg-slate-100"
                                >
                                    <div
                                        className={`h-full rounded-full ${barClass}`}
                                        style={{
                                            width: `${Math.min(
                                                100,
                                                row.value / max * 100
                                            )}%`,
                                        }}
                                    />
                                </div>

                            </div>
                        ))}

                    </div>

                    {entries.length > shown.length && (
                        <p className="mt-3 text-xs text-slate-500">
                            Top {shown.length} of {entries.length};
                            see the table for all records.
                        </p>
                    )}

                </>
            )}

        </section>
    );
}

// ============================================================
// ASSESSMENT TABS
// ============================================================

const views = [
    "Overview",
    "Assessment performance",
    "Assignments",
] as const;

type AssessmentView =
    (typeof views)[number];

function AssessmentTabs({
    items,
    value,
    onChange,
}: {
    items: readonly AssessmentView[];
    value: AssessmentView;
    onChange: (value: AssessmentView) => void;
}) {
    return (
        <div
            className="flex flex-wrap gap-2"
            aria-label="Assessment section views"
        >

            {items.map((item) => (
                <button
                    key={item}
                    type="button"
                    aria-pressed={value === item}
                    onClick={() => onChange(item)}
                    className={`
                        rounded-lg border px-4 py-2.5
                        text-sm font-semibold transition-colors
                        focus-visible:outline
                        focus-visible:outline-2
                        focus-visible:outline-offset-2
                        focus-visible:outline-teal-700
                        ${
                            value === item
                                ? "border-[#0F4C5C] bg-[#0F4C5C] text-white"
                                : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                        }
                    `}
                >
                    {item}
                </button>
            ))}

        </div>
    );
}

// ============================================================
// ASSESSMENT OVERVIEW
// ============================================================

function AssessmentOverview({
    data,
}: {
    data: Row;
}) {

    const summary = obj(data.summary);

    return (
        <div className="grid gap-[18px]">

            {/* ========================================
                1. ASSESSMENT KPI CARDS
            ======================================== */}

            <AssessmentKPIs
                data={summary}
                metrics={overviewMetrics}
            />

            {/* ========================================
                2. ASSESSMENT DISTRIBUTION CHARTS
            ======================================== */}

            <div className={chartGrid}>

                {/* Evaluated Pass / Fail */}
                <AssessmentDistribution
                    title="Evaluated pass / fail"
                    totalLabel="Evaluated attempts"
                    data={summary}
                    fields={passFailFields}
                />

                {/* Attempt Status */}
                <AssessmentDistribution
                    title="Attempt status"
                    totalLabel="Reported attempts"
                    data={summary}
                    fields={attemptStatusFields}
                />

            </div>

        </div>
    );
}

// ============================================================
// ASSESSMENT PERFORMANCE
// ============================================================

function AssessmentPerformance({
    data,
}: {
    data: Row;
}) {

    const breakdown = rows(
        data.assessmentBreakdown
    );

    return (
        <div className="grid gap-[18px]">

            {/* ========================================
                1. ASSESSMENT PERFORMANCE CHARTS
            ======================================== */}

            <div className={chartGrid}>

                {/* Overall Assessment Pass Rates */}
                <AssessmentBarChart
                    title="Assessment pass rates"
                    data={breakdown}
                    labelKey="title"
                    valueKey="pass_rate"
                    percent
                    tone="coral"
                />

                {/* First Attempt Pass Rates */}
                <AssessmentBarChart
                    title="First-attempt pass rates"
                    data={breakdown}
                    labelKey="title"
                    valueKey="first_attempt_pass_rate"
                    percent
                    tone="aqua"
                />

            </div>

            {/* ========================================
                2. ASSESSMENT PERFORMANCE REGISTER
            ======================================== */}

            <Table
                title="Assessment performance register"
                data={rows(data.performanceRegister)}
                columns={[
                    "title",
                    "assessment_type",
                    "category",
                    "difficulty_level",
                    "question_count",
                    "total_attempts",
                    "unique_participants",
                    "evaluated_attempts",
                    "passed",
                    "failed",
                    "pending_evaluation",
                    pct("average_score"),
                    pct("highest_score"),
                    pct("lowest_score"),
                    pct("pass_rate"),
                    pct("first_attempt_pass_rate"),
                    "average_attempts_per_participant",
                ]}
            />

        </div>
    );
}

// ============================================================
// ASSESSMENT ASSIGNMENTS
// ============================================================

function AssessmentAssignments({
    data,
}: {
    data: Row;
}) {
    return (
        <div className="grid gap-[18px]">

            {/* ========================================
                1. ASSIGNMENT KPI CARDS
            ======================================== */}

            <AssessmentKPIs
                data={obj(data.summary)}
                metrics={assignmentMetrics}
                columns={5}
            />

            {/* ========================================
                2. VESSEL ASSESSMENT ASSIGNMENT MATRIX
            ======================================== */}

            <Table
                title="Vessel assessment assignment matrix"
                data={rows(data.vesselAssignmentMatrix)}
                columns={[
                    "company_name",
                    "ship_name",
                    "assessment_title",
                    "assigned_crew",
                    "completed_crew",
                    "in_progress_crew",
                    "not_started_crew",
                    "failed_crew",
                    "overdue_crew",
                    "pending_evaluation_crew",
                    pct("completion_percentage"),
                    status("ship_assignment_status"),
                ]}
            />

            {/* ========================================
                3. ASSESSMENT ASSIGNMENT REGISTER
            ======================================== */}

            {/* <Table
                title="Assessment assignment register"
                data={rows(data.assignmentRegister)}
                columns={[
                    "assessment_title",
                    "linked_training_title",
                    "full_name",
                    "rank",
                    "company_name",
                    "ship_name",
                    "assigned_by",
                    date("assigned_at"),
                    date("due_date"),
                    "attempt_number",
                    pct("percentage"),
                    "is_passed",
                    status("attempt_status"),
                    status("assignment_status"),
                ]}
            /> */}

            

        </div>
    );
}

// ============================================================
// MAIN ASSESSMENT ANALYTICS PAGE
// ============================================================

export default function AssessmentAnalytics({
    filters,
}: PageProps) {

    const [view, setView] =
        useState<AssessmentView>("Overview");

    const endpoint =
        view === "Overview"
            ? endpoints.assessmentOverview
            : view === "Assessment performance"
                ? endpoints.assessmentPerformance
                : endpoints.assessmentAssignments;

    const state = useAnalytics(
        endpoint,
        filters
    );

    return (
        <section className="min-w-0 space-y-[18px] text-[#142b41] tabular-nums [container-type:inline-size] [container-name:fmi-assessment]">

            {/* ========================================
                PAGE HEADING
            ======================================== */}

            <header>

                <h2 className="mb-[5px] text-[25px] font-[680] leading-tight tracking-[-0.035em]">
                    Assessment analytics
                </h2>

                <p className="text-[13px] leading-normal text-[#627489]">
                    Assessment performance, attempts
                    and assignment completion.
                </p>

            </header>

            {/* ========================================
                ASSESSMENT TABS
            ======================================== */}

            <AssessmentTabs
                items={views}
                value={view}
                onChange={setView}
            />

            {/* ========================================
                PAGE CONTENT
            ======================================== */}

            <DataState state={state}>
                {(data) =>

                    view === "Overview" ? (

                        <AssessmentOverview
                            data={data}
                        />

                    ) : view === "Assessment performance" ? (

                        <AssessmentPerformance
                            data={data}
                        />

                    ) : (

                        <AssessmentAssignments
                            data={data}
                        />

                    )
                }
            </DataState>

        </section>
    );
}