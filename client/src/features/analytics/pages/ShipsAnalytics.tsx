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

import { readinessFields } from "../components/Performance";

// ============================================================
// SHIPS-SPECIFIC STYLES AND CONFIGURATION
// ============================================================

const chartPanel =
    "min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5";

const shipKPIs = [
    {
        key: "total_ships",
        title: "Total ships",
        card: "border-[#f2d6ce] bg-[linear-gradient(125deg,#fff8f5,#ffddd4)]",
        iconClass: "bg-[#ff9a8b]/[.26] text-[#a34e43]",
        icon: "ship",
        decimals: 0,
    },
    {
        key: "vessel_types",
        title: "Vessel types",
        card: "border-[#cde7f0] bg-[linear-gradient(125deg,#f6fcff,#dcf4fc)]",
        iconClass: "bg-[#a1e8ff]/[.43] text-[#22677c]",
        icon: "types",
        decimals: 0,
    },
    {
        key: "manned_vessels",
        title: "Manned vessels",
        card: "border-[#f0e0ba] bg-[linear-gradient(125deg,#fffdf5,#fff0cb)]",
        iconClass: "bg-[#fecf6a]/[.32] text-[#8a641d]",
        icon: "manned",
        decimals: 0,
    },
    {
        key: "average_onboard_crew_per_vessel",
        title: "Average onboard crew per vessel",
        card: "border-[#f1dbcd] bg-[linear-gradient(125deg,#fffaf6,#ffe7d7)]",
        iconClass: "bg-[#ffc3a0]/[.33] text-[#9b5837]",
        icon: "crew",
        decimals: 2,
    },
] as const;

type ShipIconName = (typeof shipKPIs)[number]["icon"];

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
    if (value == null || value === "") return null;

    const n = num(value);

    return n !== null && Number.isFinite(n) && n >= 0
        ? n
        : null;
}

function formatNumber(
    value: unknown,
    decimals = 2
): string {
    const n = readNumber(value);

    if (n === null) return "—";

    return decimals === 0
        ? integerFormatter.format(n)
        : numberFormatter.format(n);
}

// ============================================================
// SHIP KPI ICONS
// ============================================================

function ShipIcon({
    name,
}: {
    name: ShipIconName;
}) {
    const icons: Record<ShipIconName, ReactNode> = {
        ship: (
            <>
                <path d="M12 2v4M6 12V6h12v6M12 9l9 4-3 5H6l-3-5 9-4Z" />

                <path d="M2 21c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2 2-2 4-2" />
            </>
        ),

        types: (
            <>
                <rect
                    x="3"
                    y="3"
                    width="7"
                    height="7"
                    rx="1.5"
                />

                <rect
                    x="14"
                    y="3"
                    width="7"
                    height="7"
                    rx="1.5"
                />

                <rect
                    x="3"
                    y="14"
                    width="7"
                    height="7"
                    rx="1.5"
                />

                <rect
                    x="14"
                    y="14"
                    width="7"
                    height="7"
                    rx="1.5"
                />
            </>
        ),

        manned: (
            <>
                <circle cx="12" cy="12" r="9" />

                <path d="m8 12 3 3 5-6" />
            </>
        ),

        crew: (
            <>
                <circle cx="9" cy="7" r="3" />

                <path d="M3 20v-2a6 6 0 0 1 12 0v2M16 4a3 3 0 0 1 0 6M17 14a5 5 0 0 1 4 5v1" />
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
// SHIP KPI CARDS
// ============================================================

function ShipKPIs({
    data,
}: {
    data: Row;
}) {
    return (
        <div
            className="
                grid grid-cols-1 gap-3.5
                [@container_fmi-ships_(min-width:421px)]:grid-cols-2
                [@container_fmi-ships_(min-width:980px)]:grid-cols-4
            "
        >
            {shipKPIs.map((metric) => (
                <article
                    key={metric.key}
                    className={`
                        relative flex min-h-[112px] min-w-0
                        flex-col justify-between gap-2
                        overflow-hidden rounded-[13px]
                        border p-[15px]
                        shadow-[0_2px_7px_rgba(30,50,70,0.045)]
                        [@container_fmi-ships_(min-width:421px)]:min-h-[132px]
                        [@container_fmi-ships_(min-width:421px)]:p-5
                        ${metric.card}
                    `}
                >
                    {/* KPI Title and Icon */}

                    <div className="flex items-center justify-between gap-3">
                        <span
                            className="
                                min-w-0 text-base font-semibold
                                leading-snug text-slate-700
                            "
                        >
                            {metric.title}
                        </span>

                        <span
                            className={`
                                grid h-10 w-10 shrink-0
                                place-items-center rounded-[9px]
                                ${metric.iconClass}
                            `}
                        >
                            <ShipIcon name={metric.icon} />
                        </span>
                    </div>

                    {/* KPI Value */}

                    <div
                        className="
                            break-words
                            text-[clamp(27px,2.8vw,36px)]
                            font-[680] leading-[1.1]
                            tracking-[-0.045em]
                            text-[#142b41]
                            [overflow-wrap:anywhere]
                        "
                    >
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
// VESSEL PERFORMANCE BAR CHART
// ============================================================

function VesselBarChart({
    title,
    data,
    valueKey,
    tone,
}: {
    title: string;
    data: Row[];
    valueKey:
        | "training_completion_rate"
        | "assessment_pass_rate";
    tone: "coral" | "aqua";
}) {
    const entries = data
        .map((row) => ({
            name: String(row.ship_name ?? "Unspecified"),
            value: readNumber(row[valueKey]),
        }))
        .filter(
            (
                row
            ): row is {
                name: string;
                value: number;
            } => row.value !== null
        )
        .sort((a, b) => b.value - a.value);

    const shown = entries.slice(0, 12);

    const barClass =
        tone === "coral"
            ? "bg-[linear-gradient(90deg,#d66b59,#ff9a8b)]"
            : "bg-[linear-gradient(90deg,#238ca8,#a1e8ff)]";

    return (
        <section className={chartPanel}>
            {/* Chart Heading */}

            <div className="mb-4 flex min-h-10 items-center">
                <h3 className="text-base font-semibold text-slate-900">
                    {title}
                </h3>
            </div>

            {/* Chart Content */}

            {shown.length === 0 ? (
                <div
                    className="
                        grid min-h-40 place-items-center
                        text-center text-sm text-slate-500
                    "
                >
                    No chart data available.
                </div>
            ) : (
                <>
                    <div className="max-h-[355px] space-y-3.5 overflow-y-auto pr-2">
                        {shown.map((row, index) => (
                            <div key={`${row.name}-${index}`}>
                                {/* Ship Name and Percentage */}

                                <div
                                    className="
                                        mb-1.5 flex items-end
                                        justify-between gap-3
                                        text-[13px] text-slate-700
                                    "
                                >
                                    <span className="min-w-0 break-words">
                                        {row.name}
                                    </span>

                                    <span className="shrink-0 font-semibold tabular-nums">
                                        {formatNumber(row.value)}%
                                    </span>
                                </div>

                                {/* Horizontal Bar */}

                                <div
                                    aria-hidden="true"
                                    className="
                                        h-2.5 overflow-hidden
                                        rounded-full bg-slate-100
                                    "
                                >
                                    <div
                                        className={`
                                            h-full rounded-full
                                            ${barClass}
                                        `}
                                        style={{
                                            width: `${Math.min(
                                                100,
                                                row.value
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
// SHIPS ANALYTICS SUB TABS
// ============================================================

const views = [
    "Fleet performance",
    "Rank performance",
] as const;

type ShipView = (typeof views)[number];

function ShipsViewTabs({
    view,
    onChange,
}: {
    view: ShipView;
    onChange: (view: ShipView) => void;
}) {
    return (
        <div
            className="flex flex-wrap gap-2"
            aria-label="Ship analytics views"
        >
            {views.map((item) => (
                <button
                    key={item}
                    type="button"
                    aria-pressed={view === item}
                    onClick={() => onChange(item)}
                    className={`
                        rounded-lg border px-4 py-2.5
                        text-sm font-semibold
                        transition-colors
                        focus-visible:outline
                        focus-visible:outline-2
                        focus-visible:outline-offset-2
                        focus-visible:outline-teal-700
                        ${
                            view === item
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
// MAIN SHIPS ANALYTICS PAGE
// ============================================================

export default function ShipsAnalytics({
    filters,
}: PageProps) {
    const [view, setView] = useState<ShipView>(
        "Fleet performance"
    );

    const state = useAnalytics(
        endpoints.ships,
        filters
    );

    return (
        <section
            className="
                min-w-0 space-y-[18px]
                text-[#142b41] tabular-nums
                [container-type:inline-size]
                [container-name:fmi-ships]
            "
        >
            {/* Page Heading */}

            <header>
                <h2
                    className="
                        mb-[5px] text-[25px]
                        font-[680] leading-tight
                        tracking-[-0.035em]
                    "
                >
                    Ships 
                </h2>

                <p className="text-[13px] leading-normal text-[#627489]">
                    Vessel performance and rank-level metrics.
                </p>
            </header>

            {/* Navigation Tabs */}

            <ShipsViewTabs
                view={view}
                onChange={setView}
            />

            {/* Analytics Content */}

            <DataState state={state}>
                {(data) => {
                    const overview = obj(
                        data.fleetOverview
                    );

                    const matrix = rows(
                        data.vesselPerformanceMatrix
                    );

                    const readiness = rows(
                        obj(data.vesselReadiness).byVessel
                    );

                    return (
                        <div className="grid gap-[18px]">
                            {/* ====================================
                                1. FLEET KPI CARDS
                            ==================================== */}

                            <ShipKPIs data={overview} />

                            {view === "Rank performance" ? (
                                <>
                                    {/* ====================================
                                        2. SHIP-WISE RANK PERFORMANCE
                                    ==================================== */}

                                    <Table
                                        title="Ship-wise rank performance"
                                        data={rows(
                                            data.shipRankPerformance
                                        )}
                                        columns={[
                                            "ship_name",
                                            "rank",
                                            "crew_count",
                                            "training_enrolments",
                                            "training_completions",
                                            pct(
                                                "assessment_pass_rate",
                                                "Assessment pass rate (%)"
                                            ),
                                        ]}
                                    />
                                </>
                            ) : (
                                <>
                                    {/* ====================================
                                        3. VESSEL PERFORMANCE CHARTS
                                    ==================================== */}

                                    <div
                                        className="
                                            grid min-w-0 grid-cols-1
                                            items-stretch gap-3.5
                                            [@container_fmi-ships_(min-width:721px)]:grid-cols-2
                                        "
                                    >
                                        {/* Training Completion */}

                                        <VesselBarChart
                                            title="Training completion by vessel"
                                            data={matrix}
                                            valueKey="training_completion_rate"
                                            tone="coral"
                                        />

                                        {/* Assessment Pass Rate */}

                                        <VesselBarChart
                                            title="Assessment pass rate by vessel"
                                            data={matrix}
                                            valueKey="assessment_pass_rate"
                                            tone="aqua"
                                        />
                                    </div>

                                    {/* ====================================
                                        4. FLEET PERFORMANCE MATRIX
                                    ==================================== */}

                                    <Table
                                        title="Fleet performance matrix"
                                        data={matrix}
                                        columns={[
                                            "ship_name",
                                            "company_name",
                                            "ship_type",
                                            "imo_number",
                                            "flag",
                                            "crew_count",
                                            "training_enrolments",
                                            pct(
                                                "training_completion_rate",
                                                "Training completion (%)"
                                            ),
                                            pct(
                                                "assessment_pass_rate",
                                                "Assessment pass rate (%)"
                                            ),
                                        ]}
                                    />

                                    {/* ====================================
                                        5. VESSEL READINESS INDICATORS
                                    ==================================== */}

                                    <Table
                                        title="Vessel readiness indicators"
                                        data={readiness}
                                        columns={[
                                            "ship_name",
                                            ...readinessFields,
                                            "average_matrix_readiness_score",
                                        ]}
                                    />
                                </>
                            )}
                        </div>
                    );
                }}
            </DataState>
        </section>
    );
}