import { useState, type ReactNode } from "react";

import { useAnalytics } from "../hooks/useAnalytics";
import { endpoints } from "../services/analyticsApi";

import {
    id,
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
    formatValue,
} from "../components/AnalyticsUI";



// ============================================================
// CREW-SPECIFIC STYLES
// ============================================================

const chartPanel =
    "min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5";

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

type CrewIconName =
    | "crew"
    | "onboard"
    | "offboard"
    | "new"
    | "training"
    | "assessment"
    | "certificate"
    | "check";

type CrewMetric = {
    key: string;
    title: string;
    icon: CrewIconName;
    format?: "percent" | "status" | "decimal";
};

// ============================================================
// KPI CONFIGURATION
// ============================================================

// Crew Overview KPI Cards

const overviewMetrics: CrewMetric[] = [
    {
        key: "crew_count",
        title: "Total crew",
        icon: "crew",
    },
    {
        key: "onboard_crew",
        title: "Onboard crew",
        icon: "onboard",
    },
    {
        key: "offboard_crew",
        title: "Offboard crew",
        icon: "offboard",
    },
    {
        key: "newly_registered_crew",
        title: "New crew (last 30 days)",
        icon: "new",
    },
];

// Individual Seafarer KPI Cards

const passportMetrics: CrewMetric[] = [
    {
        key: "training_completion_rate",
        title: "Training completion rate",
        icon: "training",
        format: "percent",
    },
    {
        key: "assessment_pass_rate",
        title: "Assessment pass rate",
        icon: "assessment",
        format: "percent",
    },
    {
        key: "average_assessment_score",
        title: "Average assessment score",
        icon: "assessment",
        format: "percent",
    },
    {
        key: "certificate_validity_percentage",
        title: "Certificate validity",
        icon: "certificate",
        format: "percent",
    },
    {
        key: "readiness_score",
        title: "Readiness score",
        icon: "check",
        format: "decimal",
    },
    {
        key: "readiness_status",
        title: "Readiness status",
        icon: "check",
        format: "status",
    },
];

// Individual Activity Summary KPI Cards

const activityMetrics: CrewMetric[] = [
    {
        key: "enrolments",
        title: "Enrolments",
        icon: "training",
    },
    {
        key: "completed_trainings",
        title: "Completed trainings",
        icon: "check",
    },
    {
        key: "total_assessment_attempts",
        title: "Assessment attempts",
        icon: "assessment",
    },
    {
        key: "evaluated_attempts",
        title: "Evaluated attempts",
        icon: "assessment",
    },
    {
        key: "passed_attempts",
        title: "Passed attempts",
        icon: "check",
    },
    {
        key: "certificates_held",
        title: "Certificates held",
        icon: "certificate",
    },
    {
        key: "valid_certificates",
        title: "Valid certificates",
        icon: "certificate",
    },
    {
        key: "certificate_hard_stops",
        title: "Certificate hard stops",
        icon: "certificate",
    },
];

// ============================================================
// LOCAL FORMATTING HELPERS
// ============================================================

const integerFormatter = new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 0,
});

const numberFormatter = new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 2,
});

function readNumber(value: unknown): number | null {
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

function formatMetric(
    value: unknown,
    metric: CrewMetric
): string {
    if (metric.format === "status") {
        return formatValue(
            value,
            status(metric.key)
        );
    }

    if (metric.format === "percent") {
        const n = readNumber(value);

        return n === null
            ? "—"
            : numberFormatter.format(n) + "%";
    }

    return formatNumber(
        value,
        metric.format === "decimal" ? 2 : 0
    );
}

function statusColor(value: unknown): string {
    switch (String(value ?? "").toLowerCase()) {
        case "ready":
            return "text-emerald-800";

        case "conditionally_ready":
            return "text-amber-800";

        case "not_ready":
            return "text-red-800";

        default:
            return "text-slate-700";
    }
}

// ============================================================
// CREW KPI ICONS
// ============================================================

function CrewIcon({
    name,
}: {
    name: CrewIconName;
}) {
    const paths: Record<CrewIconName, ReactNode> = {
        crew: (
            <>
                <circle cx="9" cy="7" r="3" />

                <path d="M3 20v-2a6 6 0 0 1 12 0v2M16 4a3 3 0 0 1 0 6M17 14a5 5 0 0 1 4 5v1" />
            </>
        ),

        onboard: (
            <>
                <path d="M12 2v4M6 12V6h12v6M12 9l9 4-3 5H6l-3-5 9-4Z" />

                <path d="M2 21c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2 2-2 4-2" />
            </>
        ),

        offboard: (
            <>
                <circle cx="9" cy="7" r="3" />

                <path d="M3 20v-2a6 6 0 0 1 12 0v2M15 12h7m-3-3 3 3-3 3" />
            </>
        ),

        new: (
            <>
                <circle cx="9" cy="7" r="3" />

                <path d="M3 20v-2a6 6 0 0 1 12 0v2M16 10h6m-3-3v6" />
            </>
        ),

        training: (
            <path d="M12 6 3 3v16l9 3 9-3V3l-9 3Zm0 0v16" />
        ),

        assessment: (
            <>
                <rect
                    x="5"
                    y="4"
                    width="14"
                    height="17"
                    rx="2"
                />

                <path d="M9 4V2h6v2M9 11l2 2 4-4M9 17h6" />
            </>
        ),

        certificate: (
            <>
                <rect
                    x="3"
                    y="3"
                    width="18"
                    height="14"
                    rx="2"
                />

                <path d="M7 7h10M7 11h5" />

                <circle cx="16" cy="15" r="3" />

                <path d="m14 18-1 4 3-1 3 1-1-4" />
            </>
        ),

        check: (
            <>
                <circle cx="12" cy="12" r="9" />

                <path d="m8 12 3 3 5-6" />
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
// INTERNAL CREW KPI CARDS
// ============================================================

function CrewKPIs({
    data,
    metrics,
    columns = 4,
}: {
    data: Row;
    metrics: CrewMetric[];
    columns?: 3 | 4;
}) {
    const gridColumns =
        columns === 3
            ? "[@container_fmi-crew_(min-width:721px)]:grid-cols-3"
            : "[@container_fmi-crew_(min-width:980px)]:grid-cols-4";

    return (
        <div
            className={`
                grid grid-cols-1 gap-3.5
                [@container_fmi-crew_(min-width:421px)]:grid-cols-2
                ${gridColumns}
            `}
        >
            {metrics.map((metric, index) => {
                const tone = tones[index % tones.length];

                const value = data[metric.key];

                const numericValue = readNumber(value);

                const isStatus = metric.format === "status";

                const progress =
                    metric.format === "percent" &&
                        numericValue !== null &&
                        numericValue <= 100
                        ? numericValue
                        : null;

                return (
                    <article
                        key={metric.key}
                        className={`
                            relative flex min-h-[112px] min-w-0
                            flex-col justify-between gap-2
                            overflow-hidden rounded-[13px]
                            border p-[15px]
                            shadow-[0_2px_7px_rgba(30,50,70,0.045)]
                            [@container_fmi-crew_(min-width:421px)]:min-h-[132px]
                            [@container_fmi-crew_(min-width:421px)]:p-5
                            ${tone.card}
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
                                    ${tone.icon}
                                `}
                            >
                                <CrewIcon name={metric.icon} />
                            </span>
                        </div>

                        {/* KPI Value */}

                        <div
                            className={`
                                break-words font-[680] leading-tight
                                tracking-[-0.035em]
                                [overflow-wrap:anywhere]
                                ${isStatus
                                    ? `text-xl ${statusColor(value)}`
                                    : "text-[clamp(27px,2.8vw,36px)] text-[#142b41]"
                                }
                            `}
                        >
                            {formatMetric(value, metric)}
                        </div>

                        {/* Percentage Progress Bar */}

                        {progress !== null && (
                            <div
                                className="
                                    h-1.5 w-full overflow-hidden
                                    rounded-full bg-[#eaf0f5]
                                "
                                role="meter"
                                aria-label={metric.title}
                                aria-valuemin={0}
                                aria-valuemax={100}
                                aria-valuenow={progress}
                            >
                                <span
                                    className={`
                                        block h-full rounded-full
                                        ${tone.bar}
                                    `}
                                    style={{
                                        width: `${progress}%`,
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
// INTERNAL CREW BAR CHART
// ============================================================

function CrewBarChart({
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
            name: String(row[labelKey] ?? "Unspecified"),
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
                                {/* Label and Value */}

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
                                        {formatNumber(
                                            row.value,
                                            percent ? 2 : 0
                                        )}

                                        {percent ? "%" : ""}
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
                                                (row.value / max) * 100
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
// SEAFARER PROFILE TABS
// ============================================================

const profileViews = [
    "Overview",
    "Training",
    "Assessment",
    "Certificates",
    "Training matrix",
    "Ship history",
] as const;

type ProfileView = (typeof profileViews)[number];

function ProfileTabs({
    view,
    onChange,
}: {
    view: ProfileView;
    onChange: (view: ProfileView) => void;
}) {
    return (
        <div
            className="flex flex-wrap gap-2"
            aria-label="Seafarer profile views"
        >
            {profileViews.map((item) => (
                <button
                    key={item}
                    type="button"
                    aria-pressed={view === item}
                    onClick={() => onChange(item)}
                    className={`
                        rounded-lg border px-4 py-2.5
                        text-sm font-semibold transition-colors
                        focus-visible:outline
                        focus-visible:outline-2
                        focus-visible:outline-offset-2
                        focus-visible:outline-teal-700
                        ${view === item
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
// CREW OVERVIEW
// ============================================================

function CrewOverview({
    data,
    onCrew,
}: {
    data: Row;
    onCrew: (userId: string) => void;
}) {
    const overview = obj(data.overview);

    const ranks = rows(data.byRank);

    return (
        <div className="grid gap-[18px]">
            {/* ========================================
                1. CREW KPI CARDS
            ======================================== */}

            <CrewKPIs
                data={overview}
                metrics={overviewMetrics}
            />

            {/* ========================================
                2. FULL-WIDTH RANK DISTRIBUTION
            ======================================== */}

            <CrewBarChart
                title="Rank distribution"
                data={ranks}
                labelKey="rank"
                valueKey="crew_count"
                tone="coral"
            />

            {/* ========================================
                3. RANK PERFORMANCE TABLE
            ======================================== */}

            <Table
                title="Rank performance"
                data={ranks}
                columns={[
                    "rank",
                    "crew_count",
                    "onboard_crew",
                    "training_enrolments",
                    pct("assessment_pass_rate", "Assessment pass rate (%)"),
                ]}
            />

            {/* ========================================
                4. SEAFARER PERFORMANCE REGISTER
            ======================================== */}

            <Table
                title="Seafarer performance register"
                data={rows(
                    data.seafarerPerformanceRegister
                )}
                columns={[
                    "full_name",
                    "seafarer_id",
                    "rank",
                    status("status", "Crew status"),
                    "company_name",
                    "ship_name",
                    "training_assigned",
                    "training_completed",
                    pct(
                        "assessment_pass_rate",
                        "Assessment pass rate (%)"
                    ),
                ]}
                action="Open profile"
                onSelect={(row) =>
                    onCrew(id(row.user_id))
                }
            />
        </div>
    );
}

// ============================================================
// INDIVIDUAL SEAFARER PROFILE
// ============================================================

function SeafarerProfile({
    data,
    view,
    onChange,
}: {
    data: Row;
    view: ProfileView;
    onChange: (view: ProfileView) => void;
}) {
    const profile = obj(data.profile);

    const summary = obj(data.activitySummary);

    const training = obj(data.training);

    const assessments = obj(data.assessments);

    const competency = obj(data.competency);

    const readiness = obj(data.readiness);

    const details = [
        profile.rank,
        profile.ship_name,
        profile.company_name,
    ]
        .filter(Boolean)
        .join(" · ");

    return (
        <div className="grid gap-[18px]">
            {/* ========================================
                PROFILE HEADER
            ======================================== */}

            <section className={chartPanel}>
                <div className="flex flex-wrap items-center gap-4">
                    <span
                        className="
                            grid h-14 w-14 shrink-0
                            place-items-center rounded-xl
                            bg-slate-100 text-[#0F4C5C]
                        "
                    >
                        <CrewIcon name="crew" />
                    </span>

                    <div className="min-w-0">
                        <h3 className="break-words text-xl font-semibold text-slate-900">
                            {String(
                                profile.full_name ??
                                "Seafarer"
                            )}
                        </h3>

                        {details && (
                            <p className="mt-1 text-sm text-slate-600">
                                {details}
                            </p>
                        )}

                        <p className="mt-1 text-sm text-slate-500">
                            ID:{" "}
                            {String(
                                profile.seafarer_id ?? "—"
                            )}

                            {" · "}

                            {formatValue(
                                profile.status,
                                status("status")
                            )}
                        </p>
                    </div>
                </div>
            </section>

            <Note>
                Individual passport includes available history,
                not just the currently selected ship. Access is
                enforced by the backend.
            </Note>

            {/* Individual Profile KPI Cards */}

            <CrewKPIs
                data={summary}
                metrics={passportMetrics}
                columns={3}
            />

            {/* Individual Profile Navigation */}

            <ProfileTabs
                view={view}
                onChange={onChange}
            />

            {/* ========================================
                1. PROFILE OVERVIEW
            ======================================== */}

            {view === "Overview" && (
                <>
                    <Table
                        title="Personal and ship information"
                        data={[profile]}
                        columns={[
                            "full_name",
                            "seafarer_id",
                            "rank",
                            "nationality",
                            status("status"),
                            "company_name",
                            "ship_name",
                            "ship_type",
                            "imo_number",
                            "trip",
                            date("embarkation_date"),
                            date("disembarkation_date"),
                        ]}
                    />

                    <CrewKPIs
                        data={summary}
                        metrics={activityMetrics}
                    />

                    <Note>
                        Matrix readiness:{" "}
                        {formatValue(
                            readiness.status,
                            status("status")
                        )}
                        . This is not verified operational
                        readiness.
                    </Note>
                </>
            )}

            {/* ========================================
                2. TRAINING HISTORY
            ======================================== */}

            {view === "Training" && (
                <>
                    <Table
                        title="Training records"
                        data={rows(training.records)}
                        columns={[
                            "course_title",
                            "training_category",
                            "content_mode",
                            "assigned",
                            date("enrolled_at"),
                            status("enrollment_status"),
                            status("completion_status"),
                            date("completed_at"),
                            "certificate_issued",
                        ]}
                    />

                    <Table
                        title="Completion history"
                        data={rows(
                            training.completionHistory
                        )}
                        columns={[
                            "course_title",
                            date("completed_at"),
                            "assigned",
                        ]}
                    />
                </>
            )}

            {/* ========================================
                3. ASSESSMENT HISTORY
            ======================================== */}

            {view === "Assessment" && (
                <>
                    <Table
                        title="Assessment attempts"
                        data={rows(assessments.attempts)}
                        columns={[
                            "assessment_title",
                            "assessment_type",
                            "category",
                            "attempt_number",
                            status("status"),
                            pct("percentage"),
                            "is_passed",
                            date("started_at"),
                            date("submitted_at"),
                        ]}
                    />

                    <Table
                        title="Assessment score progression"
                        data={rows(
                            assessments.scoreProgression
                        )}
                        columns={[
                            "title",
                            pct("first_score"),
                            pct("latest_score"),
                            {
                                key: "improvement_points",
                                unit: " pts",
                            },
                        ]}
                    />
                </>
            )}

            {/* ========================================
                4. CERTIFICATE HISTORY
            ======================================== */}

            {view === "Certificates" && (
                <Table
                    title="Certificate records"
                    data={rows(
                        obj(data.certification).certificates
                    )}
                    columns={[
                        "certificate_name",
                        "certificate_uid",
                        "certificate_type",
                        date("issue_date"),
                        date("expiry_date"),
                        status("computed_status"),
                        "days_until_expiry",
                        "score",
                        "grade",
                    ]}
                />
            )}

            {/* ========================================
                5. TRAINING MATRIX
            ======================================== */}

            {view === "Training matrix" && (
                <>
                    <Note>
                        Training-category completion only; not
                        independently verified professional
                        competency.
                    </Note>

                    <CrewBarChart
                        title="Category completion"
                        data={rows(
                            competency.categoryBreakdown
                        )}
                        labelKey="category"
                        valueKey="completion_rate"
                        percent
                        tone="coral"
                    />

                    <Table
                        title="Training category matrix"
                        data={rows(
                            competency.categoryBreakdown
                        )}
                        columns={[
                            "category",
                            "assigned",
                            "completed",
                            "outstanding",
                            pct("completion_rate"),
                        ]}
                    />
                </>
            )}

            {/* ========================================
                6. SHIP ASSIGNMENT HISTORY
            ======================================== */}

            {view === "Ship history" && (
                <Table
                    title="Ship assignment history"
                    data={rows(
                        obj(data.shipHistory).records
                    )}
                    columns={[
                        "company_name",
                        "ship_name",
                        date("embarkation_date"),
                        date("disembarkation_date"),
                        "embarkation_port",
                        "disembarkation_port",
                    ]}
                />
            )}
        </div>
    );
}

// ============================================================
// MAIN CREW ANALYTICS PAGE
// ============================================================

export default function CrewAnalytics(
    p: PageProps
) {
    const [view, setView] =
        useState<ProfileView>("Overview");

    const state = useAnalytics(
        p.selectedUserId
            ? endpoints.passport(p.selectedUserId)
            : endpoints.crew,

        p.selectedUserId
            ? {}
            : p.filters
    );

    return (
        <section
            className="
                min-w-0 space-y-[18px]
                text-[#142b41] tabular-nums
                [container-type:inline-size]
                [container-name:fmi-crew]
            "
        >
            {/* Page Heading */}

            <header className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <h2
                        className="
                            mb-[5px] text-[25px]
                            font-[680] leading-tight
                            tracking-[-0.035em]
                        "
                    >
                        {p.selectedUserId
                            ? "Seafarer profile"
                            : "Crew analytics"}
                    </h2>

                    <p className="text-[13px] leading-normal text-[#627489]">
                        Current crew distribution and
                        individual learning records.
                    </p>
                </div>

                {/* Back to Crew Register */}

                {p.selectedUserId && (
                    <button
                        type="button"
                        className="
                            rounded-lg border border-slate-200
                            bg-white px-4 py-2.5
                            text-sm font-semibold text-[#0F4C5C]
                            hover:bg-slate-50
                            focus-visible:outline
                            focus-visible:outline-2
                            focus-visible:outline-teal-700
                        "
                        onClick={() => {
                            p.onBackToCrew();

                            setView("Overview");
                        }}
                    >
                        ← Back to crew register
                    </button>
                )}
            </header>

            {/* Analytics Content */}

            <DataState state={state}>
                {(data) =>
                    p.selectedUserId ? (
                        <SeafarerProfile
                            data={data}
                            view={view}
                            onChange={setView}
                        />
                    ) : (
                        <CrewOverview
                            data={data}
                            onCrew={(userId) => {
                                setView("Overview");

                                p.onCrew(userId);
                            }}
                        />
                    )
                }
            </DataState>
        </section>
    );
}