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
    type Field,
} from "../components/AnalyticsUI";

// ============================================================
// PAGE STYLES
// ============================================================

const panel =
    "min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5";

const chartGrid =
    "grid min-w-0 grid-cols-1 items-stretch gap-3.5 [@container_fmi-compliance_(min-width:721px)]:grid-cols-2";

const selectClass =
    "rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-600";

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
// KPI CONFIGURATION
// ============================================================

type IconName =
    | "certificate"
    | "check"
    | "clock"
    | "cancel"
    | "people";

type Metric = {
    key: string;
    title: string;
    icon: IconName;
    unit?: "%";
};

// ============================================================
// CERTIFICATE OVERVIEW KPIs
// ============================================================

const certificateMetrics: Metric[] = [
    {
        key: "total",
        title: "Total certificates",
        icon: "certificate",
    },
    {
        key: "active",
        title: "Active certificates",
        icon: "check",
    },
    {
        key: "expired",
        title: "Expired certificates",
        icon: "clock",
    },
];

// ============================================================
// CERTIFICATE RENEWAL KPIs
// ============================================================

const renewalMetrics: Metric[] = [
    {
        key: "expired",
        title: "Expired certificates",
        icon: "cancel",
    },
    {
        key: "expiring_in_7_days",
        title: "Expiring within 7 days",
        icon: "clock",
    },
    {
        key: "expiring_in_14_days",
        title: "Expiring within 14 days",
        icon: "clock",
    },
    {
        key: "expiring_in_30_days",
        title: "Expiring within 30 days",
        icon: "clock",
    },
    {
        key: "expiring_in_60_days",
        title: "Expiring within 60 days",
        icon: "clock",
    },
    {
        key: "expiring_in_90_days",
        title: "Expiring within 90 days",
        icon: "clock",
    },
];

// ============================================================
// CREW CERTIFICATE KPIs
// ============================================================

const crewMetrics: Metric[] = [
    {
        key: "total_crew",
        title: "Total crew",
        icon: "people",
    },
    {
        key: "crew_with_certificates",
        title: "Crew with certificates",
        icon: "certificate",
    },
    {
        key: "crew_without_certificates",
        title: "Crew without certificates",
        icon: "people",
    },
    {
        key: "crew_with_expired_certificates",
        title: "Crew with expired certificates",
        icon: "clock",
    },
    {
        key: "crew_with_expiring_certificates",
        title: "Crew with expiring certificates",
        icon: "clock",
    },
    {
        key: "crew_with_revoked_certificates",
        title: "Crew with revoked certificates",
        icon: "cancel",
    },
];

// ============================================================
// COMMON CERTIFICATE TABLE COLUMNS
// ============================================================

const certFields: Field[] = [
    "total",
    "active",
    "valid",
    "expired",
    "expiring_soon",
    "revoked",
    pct("valid_percentage", "Validity percentage"),
];

// ============================================================
// DISPLAY FILTER HELPERS
// ============================================================

const unassignedNames = new Set([
    "",
    "-",
    "—",
    "unassigned",
    "unassigned company",
    "unassigned ship",
    "unassigned vessel",
    "no company",
    "no ship",
    "no vessel",
    "not assigned",
    "unknown",
    "unknown company",
    "unknown ship",
    "n/a",
    "none",
    "null",
    "undefined",
]);

function hasAssignedName(value: unknown): boolean {
    if (typeof value !== "string") return false;

    const name = value
        .trim()
        .toLowerCase()
        .replace(/[_-]+/g, " ")
        .replace(/\s+/g, " ")
        .trim();

    return !unassignedNames.has(name);
}

function isSuperAdminRank(value: unknown): boolean {
    const rank = String(value ?? "")
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "");

    return [
        "superadmin",
        "superadministrator",
        "superuser",
    ].includes(rank);
}

function hasAssignedCompanyAndShip(row: Row): boolean {
    return (
        hasAssignedName(row.company_name) &&
        hasAssignedName(row.ship_name)
    );
}

// ============================================================
// NUMBER FORMATTING
// ============================================================

function readNumber(value: unknown): number | null {
    const n = num(value);

    return n !== null && n >= 0 ? n : null;
}

function displayNumber(
    value: unknown,
    decimal = false
): string {
    const n = readNumber(value);

    return n === null
        ? "—"
        : n.toLocaleString("en-IN", {
              maximumFractionDigits: decimal ? 2 : 0,
          });
}

// ============================================================
// KPI ICONS
// ============================================================

function ComplianceIcon({
    name,
}: {
    name: IconName;
}) {
    const paths: Record<IconName, ReactNode> = {
        certificate: (
            <>
                <rect
                    x="4"
                    y="3"
                    width="16"
                    height="15"
                    rx="2"
                />

                <path d="M8 7h8M8 10h5M14 16v6l3-2 3 2v-6" />

                <circle cx="17" cy="15" r="3" />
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

        cancel: (
            <>
                <circle cx="12" cy="12" r="9" />
                <path d="m9 9 6 6m0-6-6 6" />
            </>
        ),

        people: (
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
            {paths[name]}
        </svg>
    );
}

// ============================================================
// COMPLIANCE KPI CARDS
// ============================================================

function ComplianceKPIs({
    data,
    metrics,
}: {
    data: Row;
    metrics: Metric[];
}) {
    const fourColumns =
        metrics.length > 6
            ? "[@container_fmi-compliance_(min-width:980px)]:grid-cols-4"
            : "";

    return (
        <div
            className={`
                grid grid-cols-1 gap-3.5
                [@container_fmi-compliance_(min-width:421px)]:grid-cols-2
                [@container_fmi-compliance_(min-width:721px)]:grid-cols-3
                ${fourColumns}
            `}
        >
            {metrics.map((metric, index) => {
                const tone = tones[index % tones.length];
                const value = readNumber(data[metric.key]);

                return (
                    <article
                        key={metric.key}
                        className={`
                            flex min-h-[132px] min-w-0
                            flex-col justify-between gap-2
                            overflow-hidden rounded-[13px]
                            border p-4 sm:p-5
                            shadow-[0_2px_7px_rgba(30,50,70,0.045)]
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
                                <ComplianceIcon name={metric.icon} />
                            </span>
                        </div>

                        {/* KPI Value */}

                        <div
                            className="
                                break-words
                                text-[clamp(27px,2.8vw,36px)]
                                font-[680] leading-tight
                                tracking-[-0.045em]
                                text-[#142b41]
                                [overflow-wrap:anywhere]
                            "
                        >
                            {value === null
                                ? "—"
                                : displayNumber(
                                      value,
                                      Boolean(metric.unit)
                                  ) + (metric.unit ?? "")}
                        </div>

                        {/* Percentage Progress Bar */}

                        {metric.unit === "%" &&
                            value !== null &&
                            value <= 100 && (
                                <div
                                    className="h-1.5 overflow-hidden rounded-full bg-[#eaf0f5]"
                                    role="meter"
                                    aria-label={metric.title}
                                    aria-valuemin={0}
                                    aria-valuemax={100}
                                    aria-valuenow={value}
                                >
                                    <span
                                        className={`
                                            block h-full rounded-full
                                            ${tone.bar}
                                        `}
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
// CERTIFICATE STATUS DISTRIBUTION CONFIGURATION
// ============================================================

const statusFields = [
    {
        key: "active",
        label: "Active",
        color: "#0F766E",
    },
    {
        key: "expiring_soon",
        label: "Expiring soon",
        color: "#D97706",
    },
    {
        key: "expired",
        label: "Expired",
        color: "#DC2626",
    },
    {
        key: "revoked",
        label: "Revoked",
        color: "#7C3AED",
    },
] as const;

// ============================================================
// CERTIFICATE STATUS DONUT CHART
// ============================================================

function CertificateStatus({
    data,
}: {
    data: Row;
}) {
    const counts = statusFields.map((field) => ({
        ...field,
        value: readNumber(data[field.key]),
    }));

    const total = readNumber(data.total);

    const accounted = counts.reduce(
        (sum, field) => sum + (field.value ?? 0),
        0
    );

    const complete =
        total !== null &&
        counts.every((field) => field.value !== null) &&
        total >= accounted;

    const items = [
        ...counts,
        {
            key: "other",
            label: "Other status",
            color: "#64748B",
            value:
                complete && total !== null
                    ? total - accounted
                    : null,
        },
    ];

    const showShares =
        complete && total !== null && total > 0;

    let offset = 0;

    const gradient =
        showShares && total !== null
            ? items
                  .map((item) => {
                      const start = offset;

                      offset +=
                          ((item.value ?? 0) / total) * 100;

                      return `${item.color} ${start}% ${offset}%`;
                  })
                  .join(", ")
            : "";

    return (
        <section
            className={`
                ${panel}
                flex flex-col
                [container-type:inline-size]
                [container-name:certificate-status]
            `}
        >
            <h3 className="mb-4 text-base font-semibold text-slate-900">
                Certificate status
            </h3>

            <div
                className="
                    grid min-h-[270px] flex-1 grid-cols-1
                    content-center items-center gap-6
                    [@container_certificate-status_(min-width:510px)]:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]
                "
            >
                {/* Donut Chart */}

                <div
                    role="img"
                    aria-label={items
                        .map(
                            (item) =>
                                `${item.label}: ${displayNumber(item.value)}`
                        )
                        .join(", ")}
                    className="
                        grid aspect-square w-full max-w-[220px]
                        place-items-center justify-self-center
                        rounded-full
                    "
                    style={{
                        background: showShares
                            ? `conic-gradient(${gradient})`
                            : "#eef2f6",
                    }}
                >
                    <div
                        className="
                            flex aspect-square w-[75%]
                            flex-col items-center justify-center
                            rounded-full bg-white
                        "
                    >
                        <strong className="text-3xl font-bold tracking-tight">
                            {displayNumber(total)}
                        </strong>

                        <span className="text-xs text-slate-500">
                            Total certificates
                        </span>
                    </div>
                </div>

                {/* Status Legend */}

                <div className="space-y-4">
                    {items.map((item) => {
                        const share =
                            showShares &&
                            total !== null &&
                            item.value !== null
                                ? (item.value / total) * 100
                                : null;

                        return (
                            <div key={item.key}>
                                <div
                                    className="
                                        mb-1.5 flex items-center
                                        justify-between gap-2 text-[13px]
                                    "
                                >
                                    <span className="flex min-w-0 items-center gap-2 text-slate-600">
                                        <span
                                            className="h-2.5 w-2.5 shrink-0 rounded-full"
                                            style={{
                                                background: item.color,
                                            }}
                                        />

                                        {item.label}
                                    </span>

                                    <strong>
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
                            Status counts are incomplete or do not
                            reconcile with the total.
                        </p>
                    )}
                </div>
            </div>
        </section>
    );
}

// ============================================================
// MONTH LABEL FORMATTER
// ============================================================

function monthLabel(value: unknown): string {
    const month = String(value ?? "");

    if (!/^\d{4}-\d{2}$/.test(month)) {
        return month || "—";
    }

    const parsed = new Date(month + "-01T00:00:00Z");

    return Number.isNaN(parsed.getTime())
        ? month
        : parsed.toLocaleDateString("en-GB", {
              month: "short",
              year: "numeric",
              timeZone: "UTC",
          });
}

// ============================================================
// MONTHLY CERTIFICATE ISSUANCE BAR CHART
// ============================================================

function MonthlyIssuance({
    data,
}: {
    data: Row[];
}) {
    const [period, setPeriod] = useState("12");

    const sorted = [...data]
        .filter((row) => typeof row.month === "string")
        .sort((a, b) =>
            String(a.month).localeCompare(String(b.month))
        );

    const visible =
        period === "all"
            ? sorted
            : sorted.slice(-Number(period));

    const values = visible
        .map((row) => readNumber(row.total))
        .filter((n): n is number => n !== null);

    const max = Math.max(
        4,
        Math.ceil(Math.max(0, ...values) / 4) * 4
    );

    const ticks = [1, 0.75, 0.5, 0.25, 0];

    return (
        <section className={`${panel} flex flex-col`}>
            {/* Chart Header */}

            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-base font-semibold text-slate-900">
                    Monthly certificate issuance
                </h3>

                <select
                    aria-label="Issuance reporting period"
                    className={selectClass}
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
                    No monthly issuance data available.
                </div>
            ) : (
                <>
                    <div
                        className="
                            flex flex-1 flex-col justify-center
                            overflow-x-auto px-1 pb-1 pt-6
                        "
                    >
                        <div
                            className="
                                grid grid-cols-[52px_minmax(0,1fr)]
                                grid-rows-[230px_auto] gap-x-2
                            "
                            style={{
                                minWidth: Math.max(
                                    260,
                                    visible.length * 76 + 52
                                ),
                            }}
                        >
                            {/* Y Axis */}

                            <div
                                className="relative text-xs text-slate-500"
                                aria-hidden="true"
                            >
                                {ticks.map((tick) => (
                                    <span
                                        key={tick}
                                        className="
                                            absolute right-0
                                            -translate-y-1/2
                                            whitespace-nowrap
                                        "
                                        style={{
                                            top: `${(1 - tick) * 100}%`,
                                        }}
                                    >
                                        {displayNumber(max * tick)}
                                    </span>
                                ))}
                            </div>

                            {/* Chart Grid Lines */}

                            <div className="relative min-w-0">
                                {ticks.map((tick) => (
                                    <span
                                        key={tick}
                                        aria-hidden="true"
                                        className="absolute inset-x-0 border-t border-slate-200"
                                        style={{
                                            top: `${(1 - tick) * 100}%`,
                                        }}
                                    />
                                ))}

                                {/* Chart Bars */}

                                <div className="absolute inset-0 flex">
                                    {visible.map((row, index) => {
                                        const value = readNumber(
                                            row.total
                                        );

                                        const tooltip =
                                            `${monthLabel(row.month)}: ` +
                                            `${displayNumber(value)} certificates`;

                                        return (
                                            <div
                                                key={index}
                                                className="flex min-w-0 flex-1 items-end justify-center px-2"
                                            >
                                                {value === null ? (
                                                    <span
                                                        className="text-xs text-slate-400"
                                                        title="No data"
                                                    >
                                                        —
                                                    </span>
                                                ) : (
                                                    <div
                                                        role="img"
                                                        tabIndex={0}
                                                        aria-label={tooltip}
                                                        title={tooltip}
                                                        className="
                                                            group relative
                                                            w-full max-w-[48px]
                                                            rounded-t-md
                                                            bg-[linear-gradient(180deg,#a1e8ff,#238ca8)]
                                                            focus-visible:outline
                                                            focus-visible:outline-2
                                                            focus-visible:outline-teal-700
                                                        "
                                                        style={{
                                                            height: `${(value / max) * 100}%`,
                                                            boxShadow:
                                                                value === 0
                                                                    ? "0 -2px 0 #238ca8"
                                                                    : undefined,
                                                        }}
                                                    >
                                                        <span
                                                            className={`
                                                                absolute -top-5
                                                                left-1/2
                                                                -translate-x-1/2
                                                                whitespace-nowrap
                                                                text-xs font-semibold
                                                                text-slate-700
                                                                ${
                                                                    visible.length > 6
                                                                        ? "opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100"
                                                                        : ""
                                                                }
                                                            `}
                                                        >
                                                            {displayNumber(value)}
                                                        </span>
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* X Axis */}

                            <div aria-hidden="true" />

                            <div className="flex pt-3 text-[11px] text-slate-500">
                                {visible.map((row, index) => (
                                    <span
                                        key={index}
                                        className="min-w-0 flex-1 whitespace-nowrap text-center"
                                    >
                                        {monthLabel(row.month)}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Chart Legend */}

                    <div className="mt-4 flex items-center justify-center gap-2 text-xs text-slate-600">
                        <span className="h-2.5 w-2.5 rounded-sm bg-[#238ca8]" />

                        Issued certificates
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
// SHIP CERTIFICATE VALIDITY BAR CHART
// ============================================================

function ShipValidityChart({
    data,
}: {
    data: Row[];
}) {
    const entries = data
        .map((row) => ({
            name: String(row.ship_name ?? "Unspecified"),
            value: readNumber(row.valid_percentage),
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

    return (
        <section className={panel}>
            <h3 className="mb-4 text-base font-semibold text-slate-900">
                Ship certificate validity
            </h3>

            {!shown.length ? (
                <div className="grid min-h-40 place-items-center text-sm text-slate-500">
                    No chart data available.
                </div>
            ) : (
                <>
                    <div className="max-h-[355px] space-y-3.5 overflow-y-auto pr-2">
                        {shown.map((row, index) => (
                            <div key={`${row.name}-${index}`}>
                                <div className="mb-1.5 flex items-end justify-between gap-3 text-[13px] text-slate-700">
                                    <span className="min-w-0 break-words">
                                        {row.name}
                                    </span>

                                    <strong className="shrink-0">
                                        {displayNumber(
                                            row.value,
                                            true
                                        )}
                                        %
                                    </strong>
                                </div>

                                <div
                                    aria-hidden="true"
                                    className="h-2.5 overflow-hidden rounded-full bg-slate-100"
                                >
                                    <div
                                        className={`
                                            h-full rounded-full
                                            ${tones[1].bar}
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
// 1. CERTIFICATE OVERVIEW
// ============================================================

function CertificateOverview({
    data,
}: {
    data: Row;
}) {
    const summary = obj(data.summary);

    return (
        <div className="grid gap-[18px]">

            {/* Certificate KPI Cards */}

            <ComplianceKPIs
                data={summary}
                metrics={certificateMetrics}
            />

            {/* Certificate Charts */}

            <div className={chartGrid}>
                <CertificateStatus
                    data={summary}
                />

                <MonthlyIssuance
                    data={rows(data.monthlyIssuance)}
                />
            </div>

            {/* Company-wise Certificates */}

            <Table
                title="Company-wise certificates"
                data={rows(data.byCompany).filter(
                    (row) =>
                        hasAssignedName(row.company_name)
                )}
                columns={[
                    "company_name",
                    ...certFields,
                ]}
            />

            {/* Ship-wise Certificates */}

            <Table
                title="Ship-wise certificates (ship at issuance)"
                data={rows(data.byShip).filter(
                    (row) =>
                        hasAssignedName(row.ship_name)
                )}
                columns={[
                    "ship_name",
                    ...certFields,
                ]}
            />

            {/* Rank-wise Certificates */}

            <Table
                title="Rank-wise certificates"
                data={rows(data.byRank).filter(
                    (row) =>
                        !isSuperAdminRank(row.rank) &&
                        id(row.role_id) !== "1"
                )}
                columns={[
                    "rank",
                    ...certFields,
                ]}
            />

        </div>
    );
}

// ============================================================
// 2. EXPIRY AND RENEWALS
// ============================================================

function CertificateRenewals({
    data,
}: {
    data: Row;
}) {
    return (
        <div className="grid gap-[18px]">

            <ComplianceKPIs
                data={obj(data.summary)}
                metrics={renewalMetrics}
            />

            <Note>
                Expiry window counts are cumulative. The register
                includes expired certificates and certificates due
                within the selected window.
            </Note>

            {/* Renewal Register */}

            <Table
                title="Certificate renewal register"
                data={rows(data.renewalList).filter(
                    hasAssignedCompanyAndShip
                )}
                columns={[
                    "full_name",
                    "rank",
                    "company_name",
                    "ship_name",
                    "certificate_name",
                    "certificate_uid",
                    "certificate_type",
                    date("expiry_date"),
                    "days_until_expiry",
                    status("computed_status"),
                ]}
            />

        </div>
    );
}

// ============================================================
// 3. CREW CERTIFICATES
// ============================================================

function CrewCertificates({
    data,
    onCrew,
}: {
    data: Row;
    onCrew: PageProps["onCrew"];
}) {
    return (
        <div className="grid gap-[18px]">

            {/* Crew Certificate KPI Cards */}

            <ComplianceKPIs
                data={obj(data.summary)}
                metrics={crewMetrics}
            />

            {/* Crew Certificate Register */}

            <Table
                title="Crew certificate register"
                data={rows(data.crew).filter(
                    hasAssignedCompanyAndShip
                )}
                columns={[
                    "full_name",
                    "seafarer_id",
                    "rank",
                    "company_name",
                    "ship_name",
                    "total_certificates",
                    "active",
                    "valid",
                    "expired",
                    "expiring_soon",
                    "revoked",
                    status("certificate_health"),
                ]}
                action="Open profile"
                onSelect={(row) => {
                    const userId = id(row.user_id);

                    if (userId) {
                        onCrew(userId);
                    }
                }}
            />

        </div>
    );
}

// ============================================================
// 4. SHIP CERTIFICATES
// ============================================================

function ShipCertificates({
    data,
}: {
    data: Row;
}) {
    const validity = obj(data.certificateValidity);

    const ships = rows(validity.byShip).filter(
        (row) => hasAssignedName(row.ship_name)
    );

    return (
        <div className="grid gap-[18px]">

            {/* Ship Certificate KPI Cards */}

            <ComplianceKPIs
                data={obj(validity.summary)}
                metrics={certificateMetrics}
            />

            {/* Ship Validity Bar Chart */}

            <ShipValidityChart
                data={ships}
            />

            {/* Ship Certificate Table */}

            <Table
                title="Ship-wise certificate validity"
                data={ships}
                columns={[
                    "ship_name",
                    ...certFields,
                ]}
            />

        </div>
    );
}

// ============================================================
// COMPLIANCE VIEWS
// ============================================================

type ComplianceView =
    | "Certificate overview"
    | "Expiry & renewals"
    | "Crew certificates"
    | "Ship certificates";

const views: readonly ComplianceView[] = [
    "Certificate overview",
    // "Expiry & renewals",
    // "Crew certificates",
    // "Ship certificates",
];

// ============================================================
// MAIN COMPLIANCE ANALYTICS PAGE
// ============================================================

export default function ComplianceAnalytics({
    filters,
    onCrew,
}: PageProps) {
    const [view, setView] = useState<ComplianceView>(
        "Certificate overview"
    );

    const [days, setDays] = useState(30);

    // API endpoint selection

    const endpoint =
        view === "Certificate overview"
            ? endpoints.certificateOverview
            : view === "Expiry & renewals"
                ? endpoints.certificateRenewals
                : view === "Crew certificates"
                    ? endpoints.crewCertificates
                    : endpoints.certificateCompliance;

    const state = useAnalytics(
        endpoint,
        view === "Expiry & renewals"
            ? {
                  ...filters,
                  days,
              }
            : filters
    );

    return (
        <section
            className="
                min-w-0 space-y-[18px] text-[#142b41]
                tabular-nums
                [container-type:inline-size]
                [container-name:fmi-compliance]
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
                    Compliance & certification
                </h2>

                <p className="text-[13px] leading-normal text-[#627489]">
                    Certificate validity, renewal priorities and
                    crew certificate records.
                </p>
            </header>

            {/* Navigation Tabs */}

            <div
                className="flex flex-wrap gap-2"
                aria-label="Compliance section views"
            >
                {views.map((item) => (
                    <button
                        key={item}
                        type="button"
                        aria-pressed={view === item}
                        onClick={() => setView(item)}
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

            {/* Expiry Window Filter */}

            {view === "Expiry & renewals" && (
                <label className="flex flex-wrap items-center gap-3 text-sm font-medium text-slate-700">
                    Expiry window

                    <select
                        className={selectClass}
                        value={days}
                        onChange={(event) =>
                            setDays(Number(event.target.value))
                        }
                    >
                        {[7, 14, 30, 60, 90, 180, 365].map(
                            (n) => (
                                <option key={n} value={n}>
                                    {n} days
                                </option>
                            )
                        )}
                    </select>
                </label>
            )}

            {/* Analytics Content */}

            <DataState state={state}>
                {(data) =>
                    view === "Certificate overview" ? (
                        <CertificateOverview
                            data={data}
                        />
                    ) : view === "Expiry & renewals" ? (
                        <CertificateRenewals
                            data={data}
                        />
                    ) : view === "Crew certificates" ? (
                        <CrewCertificates
                            data={data}
                            onCrew={onCrew}
                        />
                    ) : (
                        <ShipCertificates
                            data={data}
                        />
                    )
                }
            </DataState>

        </section>
    );
}