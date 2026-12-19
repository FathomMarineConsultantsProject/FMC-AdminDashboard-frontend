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
} from "../components/AnalyticsUI";



// ============================================================
// COMPANY-SPECIFIC STYLES AND CONFIGURATION
// ============================================================

const chartPanel =
    "min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5";

const companyKPIs = [
    {
        key: "total_companies",
        title: "Companies",
        card: "border-[#f2d6ce] bg-[linear-gradient(125deg,#fff8f5,#ffddd4)]",
        iconClass: "bg-[#ff9a8b]/[.26] text-[#a34e43]",
        icon: "company",
        decimals: 0,
    },
    {
        key: "active_companies",
        title: "Active companies",
        card: "border-[#cde7f0] bg-[linear-gradient(125deg,#f6fcff,#dcf4fc)]",
        iconClass: "bg-[#a1e8ff]/[.43] text-[#22677c]",
        icon: "check",
        decimals: 0,
    },
    {
        key: "newly_registered_companies",
        title: "New companies (last 30 days)",
        card: "border-[#f0e0ba] bg-[linear-gradient(125deg,#fffdf5,#fff0cb)]",
        iconClass: "bg-[#fecf6a]/[.32] text-[#8a641d]",
        icon: "company",
        decimals: 0,
    },
    {
        key: "average_fleet_size",
        title: "Average fleet size",
        card: "border-[#f1dbcd] bg-[linear-gradient(125deg,#fffaf6,#ffe7d7)]",
        iconClass: "bg-[#ffc3a0]/[.33] text-[#9b5837]",
        icon: "ship",
        decimals: 2,
    },
] as const;

// ============================================================
// COMPANY COMPARISON METRICS
// ============================================================

const comparisonMetrics = [
    ["training_completion_rate", "Training completion"],
    ["assessment_pass_rate", "Assessment pass rate"],
    ["certificate_validity_percentage", "Certificate validity"],
    ["readiness_percentage", "Matrix-based readiness"],
    ["ship_count", "Ships"],
    ["crew_count", "Crew"],
] as const;

type ComparisonMetric =
    (typeof comparisonMetrics)[number][0];

type CompanyIconName =
    (typeof companyKPIs)[number]["icon"];

// ============================================================
// NUMBER FORMATTING
// ============================================================

const integerFormatter = new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 0,
});

const numberFormatter = new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 2,
});

function readNumber(value: unknown): number | null {

    if (value == null || value === "") {
        return null;
    }

    const n = num(value);

    return n !== null &&
        Number.isFinite(n) &&
        n >= 0
        ? n
        : null;
}

function formatNumber(
    value: unknown,
    decimals = 2
): string {

    const n = readNumber(value);

    if (n === null) {
        return "—";
    }

    return decimals === 0
        ? integerFormatter.format(n)
        : numberFormatter.format(n);
}

// ============================================================
// COMPANY KPI ICONS
// ============================================================

function CompanyIcon({
    name,
}: {
    name: CompanyIconName;
}) {

    const icons: Record<CompanyIconName, ReactNode> = {
        company: (
            <>
                <path d="M3 21h18M5 21V4h11v17M16 10h4v11" />
                <path d="M8 8h4M8 12h4M8 16h4" />
            </>
        ),

        check: (
            <>
                <circle cx="12" cy="12" r="9" />
                <path d="m8 12 3 3 5-6" />
            </>
        ),

        ship: (
            <>
                <path d="M12 2v4M6 12V6h12v6M12 9l9 4-3 5H6l-3-5 9-4Z" />
                <path d="M2 21c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2 2-2 4-2" />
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
            {icons[name]}
        </svg>
    );
}

// ============================================================
// COMPANY KPI CARDS
// ============================================================

function CompanyKPIs({
    data,
}: {
    data: Row;
}) {
    return (
        <div className="grid grid-cols-1 gap-3.5 [@container_fmi-company_(min-width:421px)]:grid-cols-2 [@container_fmi-company_(min-width:980px)]:grid-cols-4">

            {companyKPIs.map((metric) => (
                <article
                    key={metric.key}
                    className={`
                        relative flex min-h-[112px] min-w-0
                        flex-col justify-between gap-2 overflow-hidden
                        rounded-[13px] border p-[15px]
                        shadow-[0_2px_7px_rgba(30,50,70,0.045)]
                        [@container_fmi-company_(min-width:421px)]:min-h-[132px]
                        [@container_fmi-company_(min-width:421px)]:p-5
                        ${metric.card}
                    `}
                >

                    {/* Card Title and Icon */}
                    <div className="flex items-center justify-between gap-3">

                        <span className="min-w-0 text-base font-semibold leading-snug text-slate-700">
                            {metric.title}
                        </span>

                        <span
                            className={`
                                grid h-10 w-10 shrink-0
                                place-items-center rounded-[9px]
                                ${metric.iconClass}
                            `}
                        >
                            <CompanyIcon name={metric.icon} />
                        </span>

                    </div>

                    {/* Card Value */}
                    <div className="break-words text-[clamp(27px,2.8vw,36px)] font-[680] leading-[1.1] tracking-[-0.045em] text-[#142b41] [overflow-wrap:anywhere]">
                        {formatNumber(
                            data[metric.key],
                            metric.decimals
                        )}
                    </div>

                </article>
            ))}

        </div>
    );
}

// ============================================================
// INTERNAL COMPANY BAR CHART
// Used only within CompanyAnalytics
// ============================================================

function CompanyBarChart({
    title,
    data,
    labelKey,
    valueKey,
    percent = false,
    tone,
    headerAction,
}: {
    title: string;
    data: Row[];
    labelKey: string;
    valueKey: string;
    percent?: boolean;
    tone: "coral" | "aqua";
    headerAction?: ReactNode;
}) {

    const entries = data
        .map((row) => ({
            name: String(row[labelKey] ?? "Unspecified"),
            value: readNumber(row[valueKey]),
        }))
        .filter(
            (row): row is {
                name: string;
                value: number;
            } => row.value !== null
        )
        .sort((a, b) => b.value - a.value);

    // Display the top 12 records
    const shown = entries.slice(0, 12);

    const max = percent
        ? 100
        : Math.max(
            1,
            ...shown.map((row) => row.value)
        );

    // Chart colours
    const barClass =
        tone === "coral"
            ? "bg-[linear-gradient(90deg,#d66b59,#ff9a8b)]"
            : "bg-[linear-gradient(90deg,#238ca8,#a1e8ff)]";

    return (
        <section className={chartPanel}>

            {/* Chart Header */}
            <div className="mb-4 flex min-h-10 flex-wrap items-center justify-between gap-3">

                <h3 className="text-base font-semibold text-slate-900">
                    {title}
                </h3>

                {headerAction}

            </div>

            {/* Empty State */}
            {shown.length === 0 ? (
                <div className="grid min-h-40 place-items-center text-center text-sm text-slate-500">
                    No chart data available.
                </div>
            ) : (
                <>

                    {/* Chart Content */}
                    <div className="max-h-[355px] space-y-3.5 overflow-y-auto pr-2">

                        {shown.map((row, index) => (
                            <div key={`${row.name}-${index}`}>

                                {/* Label and Value */}
                                <div className="mb-1.5 flex items-end justify-between gap-3 text-[13px] text-slate-700">

                                    <span className="min-w-0 break-words">
                                        {row.name}
                                    </span>

                                    <span className="shrink-0 font-semibold tabular-nums">
                                        {formatNumber(row.value)}
                                        {percent ? "%" : ""}
                                    </span>

                                </div>

                                {/* Horizontal Gradient Bar */}
                                <div
                                    aria-hidden="true"
                                    className="h-2.5 overflow-hidden rounded-full bg-slate-100"
                                >
                                    <div
                                        className={`h-full rounded-full ${barClass}`}
                                        style={{
                                            width: `${Math.min(
                                                100,
                                                (row.value / max) * 100
                                            )}%`,
                                        }}
                                    />
                                </div>

                            </div>
                        ))}

                    </div>

                    {/* Record Information */}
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
// COMPANY COMPARISON CHART
// ============================================================

function CompanyComparisonChart({
    data,
    metric,
    onMetricChange,
}: {
    data: Row[];
    metric: ComparisonMetric;
    onMetricChange: (metric: ComparisonMetric) => void;
}) {

    const isPercentage =
        metric.endsWith("rate") ||
        metric.endsWith("percentage");

    return (
        <CompanyBarChart
            title="Company comparison"
            data={data}
            labelKey="company_name"
            valueKey={metric}
            percent={isPercentage}
            tone="coral"
            headerAction={
                <select
                    aria-label="Company comparison metric"
                    className="min-w-0 max-w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-600"
                    value={metric}
                    onChange={(event) => {

                        const selected = comparisonMetrics.find(
                            ([key]) => key === event.target.value
                        );

                        if (selected) {
                            onMetricChange(selected[0]);
                        }
                    }}
                >
                    {comparisonMetrics.map(([key, title]) => (
                        <option key={key} value={key}>
                            {title}
                        </option>
                    ))}
                </select>
            }
        />
    );
}

// ============================================================
// FLEET COMPOSITION CHART
// ============================================================

function FleetCompositionChart({
    data,
}: {
    data: Row[];
}) {

    const chartData = data.map((row) => ({
        ...row,
        display: `${row.company_name ?? "Unspecified"} · ${row.ship_type ?? "Unspecified"}`,
    }));

    return (
        <CompanyBarChart
            title="Fleet composition by company and type"
            data={chartData}
            labelKey="display"
            valueKey="vessel_count"
            tone="aqua"
        />
    );
}

// ============================================================
// MAIN COMPANY ANALYTICS PAGE
// ============================================================

export default function CompanyAnalytics({
    filters,
    onCompany,
}: PageProps) {

    const [metric, setMetric] = useState<ComparisonMetric>(
        comparisonMetrics[0][0]
    );

    const state = useAnalytics(
        endpoints.companies,
        filters
    );

    return (
        <section className="min-w-0 text-[#142b41] tabular-nums [container-type:inline-size] [container-name:fmi-company]">

            {/* Page Heading */}
            <header className="mb-5">

                <h2 className="mb-[5px] text-[25px] font-[680] leading-tight tracking-[-0.035em]">
                    Company analytics
                </h2>

                <p className="text-[13px] leading-normal text-[#627489]">
                    Company comparison and fleet composition
                    within the selected scope.
                </p>

            </header>

            <DataState state={state}>
                {(data) => {

                    const overview = obj(data.overview);

                    const matrix = rows(
                        data.companyPerformanceMatrix
                    );

                    const composition = rows(
                        data.fleetCompositionByShipType
                    );

                    return (
                        <div className="grid gap-[18px]">

                            {/* ========================================
                                1. COMPANY KPI CARDS
                            ======================================== */}

                            <CompanyKPIs
                                data={overview}
                            />

                            {/* ========================================
                                2. COMPANY & FLEET CHARTS
                            ======================================== */}

                            <div className="grid min-w-0 grid-cols-1 items-stretch gap-3.5 [@container_fmi-company_(min-width:721px)]:grid-cols-2">

                                <CompanyComparisonChart
                                    data={matrix}
                                    metric={metric}
                                    onMetricChange={setMetric}
                                />

                                <FleetCompositionChart
                                    data={composition}
                                />

                            </div>

                            {/* ========================================
                                3. COMPANY PERFORMANCE MATRIX
                            ======================================== */}

                            <Table
                                title="Company performance matrix"
                                data={matrix}
                                columns={[
                                    "company_name",
                                    "ship_count",
                                    "ship_type_count",
                                    "crew_count",
                                    "training_enrolments",
                                    pct("training_completion_rate", "Training completion (%)"),
                                    "assessment_attempts",
                                    pct("assessment_pass_rate", "Assessment pass rate (%)"),
                                ]}
                            />
                            {/* ========================================
                                4. FLEET COMPOSITION TABLE
                            ======================================== */}

                            <Table
                                title="Fleet composition"
                                data={composition}
                                columns={[
                                    "company_name",
                                    "ship_type",
                                    "vessel_count",
                                ]}
                            />

                        </div>
                    );
                }}
            </DataState>

        </section>
    );
}