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
    Note,
    Table,
    date,
    pct,
    status,
} from "../components/AnalyticsUI";

// ============================================================
// TRAINING PAGE STYLES
// ============================================================

const chartPanel =
    "min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5";

const chartGrid =
    "grid min-w-0 grid-cols-1 items-stretch gap-3.5 [@container_fmi-training_(min-width:721px)]:grid-cols-2";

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
    unit?: "%" | " h";
};

const elapsed = {
    key: "average_elapsed_completion_hours",
    title: "Avg elapsed completion",
    unit: " h",
} as const;

// ============================================================
// OVERVIEW KPI CONFIGURATION
// ============================================================

const overviewMetrics: Metric[] = [
    {
        key: "total_programmes",
        title: "Total programmes",
        icon: "book",
    },
    {
        key: "total_enrolments",
        title: "Total enrolments",
        icon: "list",
    },
    {
        key: "assigned_enrolments",
        title: "Assigned enrolments",
        icon: "list",
    },
    // {
    //     key: "completed_enrolments",
    //     title: "Completed enrolments",
    //     icon: "check",
    // },
    {
        key: "completion_rate",
        title: "Completion rate",
        icon: "check",
        unit: "%",
    },
];

// ============================================================
// TRAINING LIFECYCLE KPI CONFIGURATION
// ============================================================

const lifecycleMetrics: Metric[] = [
    {
        key: "assigned",
        title: "Assigned",
        icon: "list",
    },
    // {
    //     key: "enrolled_active",
    //     title: "Enrolled active",
    //     icon: "people",
    // },
    // {
    //     key: "not_started",
    //     title: "Not started",
    //     icon: "clock",
    // },
    {
        key: "in_progress",
        title: "In progress",
        icon: "clock",
    },
    {
        key: "completed",
        title: "Completed",
        icon: "check",
    },
    // {
    //     key: "cancelled",
    //     title: "Cancelled",
    //     icon: "cancel",
    // },
    {
        key: "assigned_completion_rate",
        title: "Assigned completion rate",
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
        key: "assigned_programmes",
        title: "Assigned programmes",
        icon: "book",
    },
    {
        key: "assigned_crew",
        title: "Assigned crew",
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
    {
        key: "in_progress",
        title: "In progress",
        icon: "clock",
    },
    // {
    //     key: "not_started",
    //     title: "Not started",
    //     icon: "clock",
    // },
    // {
    //     key: "pending",
    //     title: "Pending",
    //     icon: "clock",
    // },
    // {
    //     key: "cancelled",
    //     title: "Cancelled",
    //     icon: "cancel",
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
// TRAINING KPI ICONS
// ============================================================

function TrainingIcon({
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
// TRAINING KPI CARDS
// ============================================================

function TrainingKPIs({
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
            ? "[@container_fmi-training_(min-width:1250px)]:grid-cols-5"
            : "";

    return (
        <div
            className={`
                grid grid-cols-1 gap-3.5
                [@container_fmi-training_(min-width:421px)]:grid-cols-2
                [@container_fmi-training_(min-width:721px)]:grid-cols-3
                [@container_fmi-training_(min-width:980px)]:grid-cols-4
                ${gridColumns}
            `}
        >

            {metrics.map((metric, index) => {

                const tone = tones[index % tones.length];

                const value = readNumber(data[metric.key]);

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
                            [@container_fmi-training_(min-width:421px)]:min-h-[132px]
                            [@container_fmi-training_(min-width:421px)]:p-5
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
                                <TrainingIcon name={metric.icon} />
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

                        {/* Percentage Progress */}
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
// TRAINING STATUS DISTRIBUTION
// ============================================================

const lifecycleStatuses = [
    {
        key: "completed",
        label: "Completed",
        color: "#0F766E",
    },
    {
        key: "in_progress",
        label: "In progress",
        color: "#3B82F6",
    },
    {
        key: "not_started",
        label: "Not started",
        color: "#64748B",
    },
    {
        key: "cancelled",
        label: "Cancelled",
        color: "#94A3B8",
    },
] as const;

function TrainingStatus({
    data,
}: {
    data: Row;
}) {

    const items = lifecycleStatuses.map((item) => ({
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

    const circumference = 2 * Math.PI * 78;

    return (
        <section
            className={`${chartPanel} flex flex-col [container-type:inline-size] [container-name:training-status]`}
        >

            <h3 className="mb-4 text-base font-semibold text-slate-900">
                Training status
            </h3>

            {!hasData ? (
                <div className="grid min-h-40 flex-1 place-items-center text-sm text-slate-500">
                    No training status data available.
                </div>
            ) : (
                <div className="grid min-h-[270px] flex-1 grid-cols-1 content-center items-center gap-5 [@container_training-status_(min-width:510px)]:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">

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

                            {/* Background */}
                            <circle
                                cx="100"
                                cy="100"
                                r="78"
                                stroke="#eef2f6"
                                strokeWidth="25"
                                fill="none"
                            />

                            {/* Status Segments */}
                            {showShares && items.map((item) => {

                                const length =
                                    ((item.value ?? 0) / total) *
                                    circumference;

                                const dashOffset = -offset;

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
                                        strokeDasharray={`${length} ${circumference - length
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
                                Reported enrolments
                            </span>

                        </div>

                    </div>

                    {/* Status Breakdown */}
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

                                    {/* Status Progress */}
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
// MONTHLY TRAINING BAR CHART CONFIGURATION
// ============================================================

const monthlySeries = [
    {
        key: "completions",
        name: "Completions",
        color: "#D66B59",
        light: "#FF9A8B",
    },
    {
        key: "unique_learners",
        name: "Unique learners",
        color: "#238CA8",
        light: "#A1E8FF",
    },
] as const;

function monthLabel(value: unknown): string {

    const month = String(value ?? "");

    if (!/^\d{4}-\d{2}$/.test(month)) {
        return month || "—";
    }

    const parsed = new Date(
        month + "-01T00:00:00Z"
    );

    return Number.isNaN(parsed.getTime())
        ? month
        : parsed.toLocaleDateString("en-GB", {
            month: "short",
            year: "numeric",
            timeZone: "UTC",
        });
}

function chartMaximum(values: number[]): number {

    const rawStep = Math.max(
        1,
        Math.max(1, ...values) / 4
    );

    const magnitude =
        10 ** Math.floor(Math.log10(rawStep));

    const step = (
        [1, 2, 2.5, 5, 10].find(
            (n) => n * magnitude >= rawStep
        ) ?? 10
    ) * magnitude;

    return Math.ceil(step) * 4;
}

// ============================================================
// MONTHLY TRAINING COMPLETION BAR CHART
// ============================================================

function MonthlyTrainingChart({
    data,
}: {
    data: Row[];
}) {

    const [period, setPeriod] = useState("12");

    const sorted = [...data]
        .filter(
            (row) => typeof row.month === "string"
        )
        .sort((a, b) =>
            String(a.month).localeCompare(
                String(b.month)
            )
        );

    const visible =
        period === "all"
            ? sorted
            : sorted.slice(-Number(period));

    const values = visible.flatMap((row) =>
        monthlySeries
            .map((series) =>
                readNumber(row[series.key])
            )
            .filter(
                (value): value is number =>
                    value !== null
            )
    );

    const max = chartMaximum(values);

    const ticks = [1, 0.75, 0.5, 0.25, 0];

    return (
        <section className={`${chartPanel} flex flex-col`}>

            {/* Chart Header */}
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">

                <h3 className="text-base font-semibold text-slate-900">
                    Monthly training completions
                </h3>

                <select
                    aria-label="Training reporting period"
                    className="max-w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-600"
                    value={period}
                    onChange={(event) =>
                        setPeriod(event.target.value)
                    }
                >
                    <option value="6">
                        Last 6 reported months
                    </option>

                    <option value="12">
                        Last 12 reported months
                    </option>

                    <option value="all">
                        All reported months
                    </option>
                </select>

            </div>

            {!values.length ? (
                <div className="grid min-h-40 flex-1 place-items-center text-sm text-slate-500">
                    No monthly training data available.
                </div>
            ) : (
                <>

                    {/* Plot Area */}
                    <div className="flex-1 overflow-x-auto px-0.5 pb-1 pt-6">

                        <div
                            className="grid grid-cols-[46px_minmax(0,1fr)] grid-rows-[230px_auto] gap-x-2.5"
                            style={{
                                minWidth: Math.max(
                                    260,
                                    visible.length * 92 + 46
                                ),
                            }}
                        >

                            {/* Y Axis */}
                            <div
                                className="relative text-[11px] text-slate-500"
                                aria-hidden="true"
                            >
                                {ticks.map((tick) => (
                                    <span
                                        key={tick}
                                        className="absolute right-0 -translate-y-1/2 whitespace-nowrap"
                                        style={{
                                            top: `${(1 - tick) * 100}%`,
                                        }}
                                    >
                                        {displayNumber(max * tick)}
                                    </span>
                                ))}
                            </div>

                            {/* Chart Bars */}
                            <div className="relative min-w-0">

                                {/* Grid Lines */}
                                {ticks.map((tick) => (
                                    <span
                                        key={tick}
                                        aria-hidden="true"
                                        className="pointer-events-none absolute inset-x-0 border-t border-slate-200"
                                        style={{
                                            top: `${(1 - tick) * 100}%`,
                                        }}
                                    />
                                ))}

                                {/* Monthly Bar Groups */}
                                <div className="absolute inset-0 flex">

                                    {visible.map((row, index) => (
                                        <div
                                            key={`${String(row.month)}-${index}`}
                                            className="flex min-w-0 flex-1 items-stretch justify-center gap-2 px-1.5"
                                        >

                                            {monthlySeries.map((series) => {

                                                const value = readNumber(
                                                    row[series.key]
                                                );

                                                return (
                                                    <div
                                                        key={series.key}
                                                        className="flex min-w-0 w-full max-w-[48px] items-end justify-center"
                                                    >

                                                        {value === null ? (
                                                            <span
                                                                className="text-xs text-slate-400"
                                                                title={`${series.name}: No data`}
                                                            >
                                                                —
                                                            </span>
                                                        ) : (
                                                            <div
                                                                className="group relative w-full rounded-t-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
                                                                role="img"
                                                                tabIndex={0}
                                                                aria-label={`${monthLabel(row.month)} · ${series.name}: ${displayNumber(value)}`}
                                                                title={`${monthLabel(row.month)} · ${series.name}: ${displayNumber(value)}`}
                                                                style={{
                                                                    height: `${value / max * 100}%`,
                                                                    background: `linear-gradient(180deg,${series.light},${series.color})`,
                                                                    boxShadow:
                                                                        value === 0
                                                                            ? `0 -2px 0 ${series.color}`
                                                                            : undefined,
                                                                }}
                                                            >

                                                                {/* Bar Value */}
                                                                <span
                                                                    className={`absolute -top-5 left-1/2 -translate-x-1/2 whitespace-nowrap text-[11px] font-semibold text-slate-700 ${visible.length > 6
                                                                        ? "opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100"
                                                                        : ""
                                                                        }`}
                                                                >
                                                                    {displayNumber(value)}
                                                                </span>

                                                            </div>
                                                        )}

                                                    </div>
                                                );
                                            })}

                                        </div>
                                    ))}

                                </div>

                            </div>

                            <div aria-hidden="true" />

                            {/* X Axis */}
                            <div className="flex pt-3 text-[11px] text-slate-500">

                                {visible.map((row, index) => (
                                    <span
                                        key={`${String(row.month)}-${index}`}
                                        className="min-w-0 flex-1 whitespace-nowrap text-center"
                                    >
                                        {monthLabel(row.month)}
                                    </span>
                                ))}

                            </div>

                        </div>

                    </div>

                    {/* Chart Legend */}
                    <div className="mt-5 flex flex-wrap justify-center gap-4 text-xs text-slate-600">

                        {monthlySeries.map((series) => (
                            <span
                                key={series.key}
                                className="flex items-center gap-2"
                            >
                                <span
                                    className="h-2.5 w-2.5 rounded-sm"
                                    style={{
                                        background: series.color,
                                    }}
                                />

                                {series.name}
                            </span>
                        ))}

                    </div>

                    <p className="mt-3 text-xs text-slate-500">
                        Missing months are not treated as zero.
                    </p>

                </>
            )}

        </section>
    );
}

// ============================================================
// INTERNAL HORIZONTAL BAR CHART
// ============================================================

function TrainingBarChart({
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

                    <div className="max-h-[355px] space-y-3.5 overflow-y-auto pr-2">

                        {shown.map((row, index) => (
                            <div key={`${row.name}-${index}`}>

                                {/* Label and Value */}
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
// TRAINING TABS
// ============================================================

const views = [
    "Overview",
    "Programme performance",
    "Assignments",
] as const;

const assignmentViews = [
    "Ship-wise",
    "Programme-wise",
    "Individual register",
] as const;

type TrainingView =
    (typeof views)[number];

type AssignmentView =
    (typeof assignmentViews)[number];

function TrainingTabs<T extends string>({
    items,
    value,
    onChange,
}: {
    items: readonly T[];
    value: T;
    onChange: (value: T) => void;
}) {
    return (
        <div
            className="flex flex-wrap gap-2"
            aria-label="Training section views"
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
                        ${value === item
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
// TRAINING OVERVIEW
// ============================================================

function TrainingOverview({
    data,
}: {
    data: Row;
}) {

    const lifecycle = obj(data.lifecycle);

    return (
        <div className="grid gap-[18px]">

            {/* ========================================
                1. TRAINING OVERVIEW KPI CARDS
            ======================================== */}

            <TrainingKPIs
                data={obj(data.summary)}
                metrics={overviewMetrics}
                columns={5}
            />

            {/* ========================================
                2. TRAINING STATUS AND MONTHLY COMPLETION
            ======================================== */}

            <div className={chartGrid}>

                <TrainingStatus
                    data={lifecycle}
                />

                <MonthlyTrainingChart
                    data={rows(data.monthlyCompletions)}
                />

            </div>

            {/* ========================================
                3. TRAINING LIFECYCLE KPI CARDS
            ======================================== */}

            <TrainingKPIs
                data={lifecycle}
                metrics={lifecycleMetrics}
            />

            

        </div>
    );
}

// ============================================================
// PROGRAMME PERFORMANCE
// ============================================================

function ProgrammePerformance({ data }: { data: Row }) {
    const category = rows(data.categoryBreakdown);

    return (
        <div className="grid gap-[18px]">

            {/* Category Completion - Full Width */}

            <TrainingBarChart
                title="Category completion"
                data={category}
                labelKey="category"
                valueKey="completion_rate"
                percent
                tone="coral"
            />

            {/* Programme Performance Register */}

            <Table
                title="Programme performance register"
                data={rows(data.programmeRegister)}
                columns={[
                    "programme_name",
                    "category",
                    "format",
                    status("programme_status"),
                    "total_enrolments",
                    "unique_learners",
                    "assigned_learners",
                    "completed",
                ]}
            />

            {/* Category Breakdown */}

            <Table
                title="Category breakdown"
                data={category}
                columns={[
                    "category",
                    "programmes",
                    "enrolments",
                    "assigned_learners",
                    "completed",
                    pct("completion_rate"),
                ]}
            />

        </div>
    );
}

// ============================================================
// TRAINING ASSIGNMENTS
// ============================================================

function TrainingAssignments({
    data,
    assignmentView,
    onChange,
}: {
    data: Row;
    assignmentView: AssignmentView;
    onChange: (view: AssignmentView) => void;
}) {
    return (
        <div className="grid gap-[18px]">

            {/* ========================================
                1. ASSIGNMENT KPI CARDS
            ======================================== */}

            <TrainingKPIs
                data={obj(data.summary)}
                metrics={assignmentMetrics}
                columns={5}
            />

            {/* ========================================
                2. ASSIGNMENT SUB TABS
            ======================================== */}

            <TrainingTabs
                items={assignmentViews}
                value={assignmentView}
                onChange={onChange}
            />

            {assignmentView === "Ship-wise" ? (

                /* ========================================
                    3. SHIP-WISE ASSIGNMENTS
                ======================================== */

                <Table
                    title="Ship-wise training assignments"
                    data={rows(data.shipWiseAssignments)}
                    columns={[
                        "company_name",
                        "ship_name",
                        "programme_name",
                        "category",
                        "assigned_crew",
                        "completed_crew",
                        "in_progress_crew",
                        pct("completion_rate"),
                    ]}
                />

            ) : assignmentView === "Programme-wise" ? (

                /* ========================================
                    4. PROGRAMME-WISE ASSIGNMENTS
                ======================================== */

                <Table
                    title="Programme-wise training assignments"
                    data={rows(data.programmeWiseAssignments)}
                    columns={[
                        "programme_name",
                        "category",
                        "format",
                        "assigned_companies",
                        "assigned_ships",
                        "assigned_crew",
                        "completed_crew",
                        "in_progress_crew",
                        "not_started_crew",
                        "pending_crew",
                        pct("completion_rate"),
                    ]}
                />

            ) : (

                /* ========================================
                    5. INDIVIDUAL ASSIGNMENT REGISTER
                ======================================== */

                <Table
                    title="Training assignment register"
                    data={rows(data.assignmentRegister)}
                    columns={[
                        "programme_name",
                        "full_name",
                        "rank",
                        "company_name",
                        "ship_name",
                        date("assignment_date_proxy", "Enrolment date (assignment proxy)"),
                        date("completed_at"),
                        status("learning_status"),
                    ]}
                />

            )}

            

        </div>
    );
}

// ============================================================
// MAIN TRAINING ANALYTICS PAGE
// ============================================================

export default function TrainingAnalytics({
    filters,
}: PageProps) {

    const [view, setView] = useState<TrainingView>(
        "Overview"
    );

    const [assignmentView, setAssignmentView] =
        useState<AssignmentView>("Ship-wise");

    const endpoint =
        view === "Overview"
            ? endpoints.trainingOverview
            : view === "Programme performance"
                ? endpoints.trainingPerformance
                : endpoints.trainingAssignments;

    const state = useAnalytics(
        endpoint,
        filters
    );

    return (
        <section className="min-w-0 space-y-[18px] text-[#142b41] tabular-nums [container-type:inline-size] [container-name:fmi-training]">

            {/* ========================================
                PAGE HEADING
            ======================================== */}

            <header>

                <h2 className="mb-[5px] text-[25px] font-[680] leading-tight tracking-[-0.035em]">
                    Training 
                </h2>

                <p className="text-[13px] leading-normal text-[#627489]">
                    Programme participation, completion
                    and assigned training.
                </p>

            </header>

            {/* ========================================
                MAIN TRAINING TABS
            ======================================== */}

            <TrainingTabs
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

                        <TrainingOverview
                            data={data}
                        />

                    ) : view === "Programme performance" ? (

                        <ProgrammePerformance
                            data={data}
                        />

                    ) : (

                        <TrainingAssignments
                            data={data}
                            assignmentView={assignmentView}
                            onChange={setAssignmentView}
                        />

                    )
                }
            </DataState>

        </section>
    );
}