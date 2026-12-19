import {
    useMemo,
    useState,
    type ReactNode,
} from "react";

import {
    label,
    num,
    obj,
    type Row,
} from "../types/analytics.types";

import type { AnalyticsState } from "../hooks/useAnalytics";

// ============================================================
// SHARED STYLES
// ============================================================

export const panel =
    "min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5";

export const button =
    "rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal-700";

export const selectClass =
    "min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-600";

// ============================================================
// HEADING
// ============================================================

export function Heading({
    title,
    description,
}: {
    title: string;
    description?: string;
}) {
    return (
        <div>
            <h2 className="text-xl font-semibold text-slate-900">
                {title}
            </h2>

            {description && (
                <p className="mt-1 text-sm text-slate-500">
                    {description}
                </p>
            )}
        </div>
    );
}

// ============================================================
// NOTE
// ============================================================

export function Note({
    children,
}: {
    children: ReactNode;
}) {
    return (
        <p className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-600">
            {children}
        </p>
    );
}

// ============================================================
// DATA STATE
// ============================================================

export function DataState({
    state,
    children,
}: {
    state: AnalyticsState;
    children: (data: Row) => ReactNode;
}) {

    if (state.loading) {
        return (
            <div role="status" className={panel}>
                <div className="animate-pulse space-y-3">
                    <div className="h-5 w-48 rounded bg-slate-200" />

                    <div className="h-28 rounded-lg bg-slate-100" />
                </div>

                <p className="mt-3 text-sm text-slate-500">
                    Loading analytics…
                </p>
            </div>
        );
    }

    if (state.error) {
        return (
            <div role="alert" className={panel}>
                <p className="text-sm text-red-700">
                    {state.error}
                </p>

                <button
                    className={`${button} mt-3`}
                    onClick={state.retry}
                >
                    Retry
                </button>
            </div>
        );
    }

    return state.data ? (
        <>{children(state.data)}</>
    ) : (
        <Note>No data available.</Note>
    );
}

// ============================================================
// FIELD TYPES AND FORMATTING
// ============================================================

export type Field =
    | string
    | {
        key: string;
        title?: string;
        unit?: "%" | " h" | " days" | " pts";
        format?:
            | "date"
            | "status"
            | "boolean"
            | "text"
            | "number";
        tone?: "good" | "warn" | "bad";
    };

const field = (f: Field): Exclude<Field, string> =>
    typeof f === "string" ? { key: f } : f;

const titleOf = (f: Field) =>
    field(f).title ?? label(field(f).key);

export const pct = (
    key: string,
    title?: string
): Field => ({
    key,
    title,
    unit: "%",
});

export const date = (
    key: string,
    title?: string
): Field => ({
    key,
    title,
    format: "date",
});

export const status = (
    key: string,
    title?: string
): Field => ({
    key,
    title,
    format: "status",
});

export function formatValue(
    value: unknown,
    f: Field
): string {

    const c = field(f);

    if (
        value === null ||
        value === undefined ||
        value === ""
    ) {
        return "—";
    }

    if (c.format === "date") {
        return String(value).slice(0, 10);
    }

    if (
        c.format === "boolean" ||
        typeof value === "boolean"
    ) {
        return value === true
            ? "Yes"
            : value === false
                ? "No"
                : String(value);
    }

    if (c.format === "status") {
        return label(String(value));
    }

    if (
        c.unit ||
        c.format === "number" ||
        typeof value === "number"
    ) {
        const n = num(value);

        return n === null
            ? "—"
            : `${new Intl.NumberFormat("en-IN", {
                maximumFractionDigits: 2,
            }).format(n)}${c.unit ?? ""}`;
    }

    return Array.isArray(value)
        ? value.map(String).join(", ")
        : typeof value === "object"
            ? "—"
            : String(value);
}

// ============================================================
// STATUS BADGE
// ============================================================

function Status({
    value,
}: {
    value: unknown;
}) {

    const v = String(value ?? "").toLowerCase();

    const tone = [
        "completed",
        "ready",
        "active",
        "valid_certificates",
        "passed",
        "onboard",
    ].includes(v)
        ? "bg-emerald-50 text-emerald-800"
        : [
            "expired",
            "revoked",
            "failed",
            "not_ready",
            "overdue",
            "expired_certificate",
        ].includes(v)
            ? "bg-red-50 text-red-800"
            : [
                "in_progress",
                "conditionally_ready",
                "expiring_soon",
                "pending_evaluation",
                "renewal_required",
            ].includes(v)
                ? "bg-amber-50 text-amber-800"
                : "bg-slate-100 text-slate-700";

    return (
        <span
            className={`inline-flex whitespace-nowrap rounded-md px-2 py-1 text-xs font-medium ${tone}`}
        >
            {formatValue(value, {
                key: "",
                format: "status",
            })}
        </span>
    );
}

// ============================================================
// STANDARD KPI CARDS
// Used by other analytics pages
// ============================================================

export function KPIs({
    data,
    fields,
}: {
    data: Row;
    fields: Field[];
}) {
    return (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 xl:grid-cols-4">
            {fields.map((f) => {

                const c = field(f);

                const tone =
                    c.tone === "bad"
                        ? "text-red-700"
                        : c.tone === "warn"
                            ? "text-amber-700"
                            : c.tone === "good"
                                ? "text-emerald-700"
                                : "text-slate-900";

                return (
                    <div key={c.key} className={panel}>
                        <p className="text-xs font-medium text-slate-500 sm:text-sm">
                            {titleOf(f)}
                        </p>

                        <p
                            className={`mt-2 break-words text-2xl font-semibold tabular-nums ${tone}`}
                        >
                            {formatValue(data[c.key], f)}
                        </p>
                    </div>
                );
            })}
        </div>
    );
}

// ============================================================
// SUB TABS
// ============================================================

export function SubTabs({
    items,
    value,
    onChange,
}: {
    items: string[];
    value: string;
    onChange: (s: string) => void;
}) {
    return (
        <div
            className="flex flex-wrap gap-2"
            aria-label="Section views"
        >
            {items.map((t) => (
                <button
                    key={t}
                    aria-pressed={t === value}
                    className={`rounded-lg px-3 py-2 text-sm font-medium ${
                        t === value
                            ? "bg-[#0F4C5C] text-white"
                            : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                    }`}
                    onClick={() => onChange(t)}
                >
                    {t}
                </button>
            ))}
        </div>
    );
}

// ============================================================
// SHARED DATA TABLE
// ============================================================

export function Table({
    title,
    data,
    columns,
    onSelect,
    action = "View details",
}: {
    title: string;
    data: Row[];
    columns: Field[];
    onSelect?: (r: Row) => void;
    action?: string;
}) {

    const [search, setSearch] = useState("");

    const [sort, setSort] = useState<{
        key: string;
        asc: boolean;
    } | null>(null);

    const filtered = useMemo(() => {

        const q = search.trim().toLowerCase();

        let result = data.filter(
            (r) =>
                !q ||
                columns.some((f) =>
                    formatValue(r[field(f).key], f)
                        .toLowerCase()
                        .includes(q)
                )
        );

        if (sort) {
            result = [...result].sort((a, b) => {

                const av = a[sort.key];
                const bv = b[sort.key];

                if (av == null) {
                    return bv == null ? 0 : 1;
                }

                if (bv == null) {
                    return -1;
                }

                const an = num(av);
                const bn = num(bv);

                const order =
                    an !== null && bn !== null
                        ? an - bn
                        : String(av).localeCompare(
                            String(bv),
                            undefined,
                            { numeric: true }
                        );

                return sort.asc ? order : -order;
            });
        }

        return result;

    }, [data, columns, search, sort]);

    return (
        <section className={panel}>

            {/* Table Header */}
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">

                <div>
                    <h3 className="font-semibold text-slate-900">
                        {title}
                    </h3>

                    <p className="text-xs text-slate-500">
                        {filtered.length.toLocaleString()} of{" "}
                        {data.length.toLocaleString()} records
                    </p>
                </div>

                <input
                    aria-label={`Search ${title}`}
                    placeholder="Search records…"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className={`${selectClass} w-full sm:w-52`}
                />

            </div>

            {filtered.length === 0 ? (
                <Note>No matching records.</Note>
            ) : (
                <div className="max-h-[540px] overflow-auto rounded-lg border border-slate-200">

                    <table className="w-full border-collapse text-left text-sm">

                        <thead className="sticky top-0 z-10 bg-slate-100 text-slate-600">
                            <tr>
                                {columns.map((f) => {

                                    const k = field(f).key;

                                    return (
                                        <th
                                            key={k}
                                            scope="col"
                                            aria-sort={
                                                sort?.key === k
                                                    ? sort.asc
                                                        ? "ascending"
                                                        : "descending"
                                                    : "none"
                                            }
                                            className="whitespace-nowrap px-3 py-3"
                                        >
                                            <button
                                                className="text-xs font-semibold"
                                                onClick={() =>
                                                    setSort((s) => ({
                                                        key: k,
                                                        asc:
                                                            s?.key === k
                                                                ? !s.asc
                                                                : true,
                                                    }))
                                                }
                                            >
                                                {titleOf(f)}{" "}
                                                {sort?.key === k
                                                    ? sort.asc
                                                        ? "↑"
                                                        : "↓"
                                                    : "↕"}
                                            </button>
                                        </th>
                                    );
                                })}

                                {onSelect && (
                                    <th className="px-3 py-3">
                                        Action
                                    </th>
                                )}
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-slate-100">
                            {filtered.map((r, i) => (
                                <tr
                                    key={i}
                                    className="hover:bg-slate-50"
                                >
                                    {columns.map((f) => (
                                        <td
                                            key={field(f).key}
                                            className="max-w-[300px] whitespace-normal break-words px-3 py-3 text-slate-700"
                                        >
                                            {field(f).format === "status" ? (
                                                <Status
                                                    value={r[field(f).key]}
                                                />
                                            ) : (
                                                formatValue(
                                                    r[field(f).key],
                                                    f
                                                )
                                            )}
                                        </td>
                                    ))}

                                    {onSelect && (
                                        <td className="whitespace-nowrap px-3 py-3">
                                            <button
                                                className="font-medium text-teal-800 underline-offset-2 hover:underline"
                                                onClick={() => onSelect(r)}
                                            >
                                                {action}
                                            </button>
                                        </td>
                                    )}
                                </tr>
                            ))}
                        </tbody>

                    </table>

                </div>
            )}

        </section>
    );
}

// ============================================================
// STANDARD CHART COLOURS
// ============================================================

const colors = [
    "#0F766E",
    "#3B82F6",
    "#D97706",
    "#DC2626",
    "#64748B",
    "#7C3AED",
];

const statusColors: Record<string, string> = {
    ready: "#0F766E",
    conditionally_ready: "#D97706",
    not_ready: "#DC2626",
    unassessed: "#64748B",

    active: "#0F766E",
    expiring_soon: "#D97706",
    expired: "#DC2626",
    revoked: "#7C3AED",
    other: "#64748B",

    completed: "#0F766E",
    in_progress: "#3B82F6",
    not_started: "#64748B",
    cancelled: "#94A3B8",

    passed_attempts: "#0F766E",
    failed_attempts: "#DC2626",
    evaluated_attempts: "#0F766E",
    in_progress_attempts: "#3B82F6",
    pending_evaluation: "#D97706",
    expired_attempts: "#DC2626",
};

// ============================================================
// STANDARD HORIZONTAL BAR CHART
// ============================================================

export function Bars({
    title,
    data,
    labelKey,
    valueKey,
    percent = false,
    limit = 12,
}: {
    title: string;
    data: Row[];
    labelKey: string;
    valueKey: string;
    percent?: boolean;
    limit?: number;
}) {

    const entries = data
        .map((r) => ({
            name: String(r[labelKey] ?? "Unspecified"),
            value: num(r[valueKey]),
        }))
        .filter(
            (r): r is { name: string; value: number } =>
                r.value !== null && r.value >= 0
        )
        .sort((a, b) => b.value - a.value);

    const shown = entries.slice(0, limit);

    const max = percent
        ? 100
        : Math.max(1, ...shown.map((x) => x.value));

    return (
        <section className={panel}>

            <h3 className="mb-4 font-semibold text-slate-900">
                {title}
            </h3>

            {shown.length ? (
                <div className="space-y-3">

                    {shown.map((r, i) => (
                        <div key={i}>

                            <div className="mb-1 flex justify-between gap-2 text-xs text-slate-700">
                                <span className="break-words">
                                    {r.name}
                                </span>

                                <span className="font-medium tabular-nums">
                                    {formatValue(
                                        r.value,
                                        percent ? pct("") : ""
                                    )}
                                </span>
                            </div>

                            <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                                <div
                                    className="h-full rounded-full bg-teal-700"
                                    style={{
                                        width: `${Math.min(
                                            100,
                                            (r.value / max) * 100
                                        )}%`,
                                    }}
                                />
                            </div>

                        </div>
                    ))}

                    {entries.length > limit && (
                        <p className="text-xs text-slate-500">
                            Top {limit} of {entries.length};
                            see table for all records.
                        </p>
                    )}

                </div>
            ) : (
                <Note>No chart data available.</Note>
            )}

        </section>
    );
}

// ============================================================
// STANDARD DISTRIBUTION CHART
// ============================================================

export function Distribution({
    title,
    data,
    fields,
}: {
    title: string;
    data: Row;
    fields: Field[];
}) {

    const items = fields
        .map((f, i) => ({
            name: titleOf(f),
            value: num(data[field(f).key]),
            color:
                statusColors[field(f).key] ??
                colors[i % colors.length],
        }))
        .filter(
            (
                r
            ): r is {
                name: string;
                value: number;
                color: string;
            } =>
                r.value !== null && r.value >= 0
        );

    const total = items.reduce(
        (s, r) => s + r.value,
        0
    );

    let acc = 0;

    const gradient = items
        .map((r) => {
            const start = acc;

            acc += total
                ? (r.value / total) * 100
                : 0;

            return `${r.color} ${start}% ${acc}%`;
        })
        .join(", ");

    return (
        <section className={panel}>

            <h3 className="mb-4 font-semibold text-slate-900">
                {title}
            </h3>

            {!items.length || !total ? (
                <Note>No distribution data.</Note>
            ) : (
                <div className="flex flex-wrap items-center justify-center gap-5">

                    <div
                        role="img"
                        aria-label={items
                            .map((r) => `${r.name}: ${r.value}`)
                            .join(", ")}
                        className="relative grid h-40 w-40 shrink-0 place-items-center rounded-full"
                        style={{
                            background: `conic-gradient(${gradient})`,
                        }}
                    >
                        <div className="grid h-28 w-28 place-items-center rounded-full bg-white text-2xl font-semibold tabular-nums text-slate-900">
                            {total.toLocaleString("en-IN")}
                        </div>
                    </div>

                    <div className="min-w-[130px] flex-1 space-y-2">
                        {items.map((r) => (
                            <div
                                key={r.name}
                                className="flex items-center gap-2 text-sm"
                            >
                                <span
                                    className="h-2.5 w-2.5 rounded-sm"
                                    style={{
                                        background: r.color,
                                    }}
                                />

                                <span className="flex-1 text-slate-600">
                                    {r.name}
                                </span>

                                <span className="tabular-nums font-medium">
                                    {r.value.toLocaleString("en-IN")}
                                </span>
                            </div>
                        ))}
                    </div>

                </div>
            )}

        </section>
    );
}

// ============================================================
// STANDARD TREND CHART
// Used by other analytics pages
// ============================================================

export function Trend({
    title,
    data,
    series,
    percent = false,
}: {
    title: string;
    data: Row[];
    series: {
        key: string;
        name: string;
    }[];
    percent?: boolean;
}) {

    const [window, setWindow] = useState("12");

    const sorted = [...data]
        .filter((r) => typeof r.month === "string")
        .sort((a, b) =>
            String(a.month).localeCompare(String(b.month))
        );

    const visible =
        window === "all"
            ? sorted
            : sorted.slice(-Number(window));

    const values = visible.flatMap((r) =>
        series
            .map((s) => num(r[s.key]))
            .filter((v): v is number => v !== null)
    );

    const max = percent
        ? 100
        : Math.max(1, ...values);

    const w = 650;
    const h = 230;
    const left = 52;
    const right = 20;
    const top = 15;
    const bottom = 40;

    const x = (i: number) =>
        left +
        (visible.length === 1
            ? (w - left - right) / 2
            : (i * (w - left - right)) /
            Math.max(1, visible.length - 1));

    const y = (v: number) =>
        top +
        (h - top - bottom) * (1 - v / max);

    return (
        <section className={panel}>

            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">

                <h3 className="font-semibold text-slate-900">
                    {title}
                </h3>

                <select
                    aria-label={`${title} reporting months`}
                    className={selectClass}
                    value={window}
                    onChange={(e) => setWindow(e.target.value)}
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
                <Note>No trend data available.</Note>
            ) : (
                <>
                    <svg
                        viewBox={`0 0 ${w} ${h}`}
                        role="img"
                        aria-label={title}
                        className="w-full"
                    >

                        <title>{title}</title>

                        {[0, 0.25, 0.5, 0.75, 1].map((f) => (
                            <g key={f}>
                                <line
                                    x1={left}
                                    x2={w - right}
                                    y1={y(max * f)}
                                    y2={y(max * f)}
                                    stroke="#e2e8f0"
                                />

                                <text
                                    x={left - 7}
                                    y={y(max * f) + 4}
                                    textAnchor="end"
                                    fontSize="11"
                                    fill="#64748b"
                                >
                                    {Number((max * f).toFixed(1))}
                                    {percent ? "%" : ""}
                                </text>
                            </g>
                        ))}

                        {series.map((s, j) => (
                            <g key={s.key}>

                                {visible.map((r, i) => {

                                    const v = num(r[s.key]);

                                    if (v === null) {
                                        return null;
                                    }

                                    const prior =
                                        i > 0
                                            ? num(visible[i - 1][s.key])
                                            : null;

                                    return (
                                        <g key={i}>

                                            {prior !== null && (
                                                <line
                                                    x1={x(i - 1)}
                                                    x2={x(i)}
                                                    y1={y(prior)}
                                                    y2={y(v)}
                                                    stroke={
                                                        colors[
                                                            j % colors.length
                                                        ]
                                                    }
                                                    strokeWidth="2.5"
                                                />
                                            )}

                                            <circle
                                                cx={x(i)}
                                                cy={y(v)}
                                                r="3.5"
                                                fill={
                                                    colors[
                                                        j % colors.length
                                                    ]
                                                }
                                            >
                                                <title>
                                                    {String(r.month)} ·{" "}
                                                    {s.name}: {v}
                                                    {percent ? "%" : ""}
                                                </title>
                                            </circle>

                                        </g>
                                    );
                                })}

                            </g>
                        ))}

                        {visible.map(
                            (r, i) =>
                                (
                                    i %
                                    Math.max(
                                        1,
                                        Math.ceil(visible.length / 7)
                                    ) === 0 ||
                                    i === visible.length - 1
                                ) && (
                                    <text
                                        key={i}
                                        x={x(i)}
                                        y={h - 14}
                                        textAnchor="middle"
                                        fontSize="10"
                                        fill="#64748b"
                                    >
                                        {String(r.month).slice(0, 7)}
                                    </text>
                                )
                        )}

                    </svg>

                    <div className="flex flex-wrap justify-center gap-4">
                        {series.map((s, i) => (
                            <span
                                key={s.key}
                                className="flex items-center gap-2 text-xs text-slate-600"
                            >
                                <span
                                    className="h-2.5 w-2.5 rounded-full"
                                    style={{
                                        background:
                                            colors[i % colors.length],
                                    }}
                                />

                                {s.name}
                            </span>
                        ))}
                    </div>

                    <p className="mt-3 text-xs text-slate-500">
                        Only months returned by the API are displayed;
                        missing months are not treated as zero.
                    </p>
                </>
            )}

        </section>
    );
}

// ============================================================
// STANDARD TWO-COLUMN LAYOUT
// ============================================================

export function TwoCol({
    children,
}: {
    children: ReactNode;
}) {
    return (
        <div className="grid gap-4 xl:grid-cols-2">
            {children}
        </div>
    );
}

// ============================================================
//
// ENHANCED EXECUTIVE DASHBOARD COMPONENTS
//
// ============================================================

// ============================================================
// EXECUTIVE SHARED STYLES
// ============================================================

const executiveCardBase =
    "min-w-0 rounded-[13px] border p-[15px] " +
    "[@container_fmi-executive_(min-width:421px)]:p-5";

const executivePanel =
    `${executiveCardBase} ` +
    "border-[#dce5ed] bg-white shadow-[0_2px_5px_#18354c06]";

const executiveHeader =
    "mb-[18px] flex min-h-8 flex-wrap items-center " +
    "justify-between gap-x-3 gap-y-2 " +
    "[&>h3]:m-0 [&>h3]:text-[15px] " +
    "[&>h3]:font-[650] [&>h3]:tracking-[-0.015em] " +
    "[&>h3]:leading-[1.4] [&>h3]:text-[#142b41]";

const executiveFootnote =
    "mt-4 text-[11px] leading-normal text-[#627489]";

// ============================================================
// SUNRISE GLOW KPI PALETTE
// Only applied to Executive KPI cards
// ============================================================

const kpiTones = {

    coral: {
        card: "border-[#f2d6ce] bg-[linear-gradient(125deg,#fff8f5,#ffddd4)]",
        icon: "bg-[#ff9a8b]/[.26] text-[#a34e43]",
        progress: "bg-[linear-gradient(90deg,#d66b59,#ff9a8b)]",
    },

    aqua: {
        card: "border-[#cde7f0] bg-[linear-gradient(125deg,#f6fcff,#dcf4fc)]",
        icon: "bg-[#a1e8ff]/[.43] text-[#22677c]",
        progress: "bg-[linear-gradient(90deg,#238ca8,#a1e8ff)]",
    },

    gold: {
        card: "border-[#f0e0ba] bg-[linear-gradient(125deg,#fffdf5,#fff0cb)]",
        icon: "bg-[#fecf6a]/[.32] text-[#8a641d]",
        progress: "bg-[linear-gradient(90deg,#d58b25,#fecf6a)]",
    },

    peach: {
        card: "border-[#f1dbcd] bg-[linear-gradient(125deg,#fffaf6,#ffe7d7)]",
        icon: "bg-[#ffc3a0]/[.33] text-[#9b5837]",
        progress: "bg-[linear-gradient(90deg,#d66b59,#ffc3a0)]",
    },
};

// ============================================================
// EXECUTIVE FORMATTING HELPERS
// ============================================================

const countFormatter = new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 0,
});

const percentageFormatter = new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 2,
});

function validNumber(
    value: unknown
): number | null {

    const n = num(value);

    return n !== null && n >= 0
        ? n
        : null;
}

function validPercentage(
    value: unknown
): number | null {

    const n = validNumber(value);

    return n !== null && n <= 100
        ? n
        : null;
}

function count(value: unknown): string {

    const n = validNumber(value);

    return n === null
        ? "—"
        : countFormatter.format(n);
}

function percentage(value: unknown): string {

    const n = validPercentage(value);

    return n === null
        ? "—"
        : percentageFormatter.format(n) + "%";
}

function monthLabel(value: unknown): string {

    const month = String(value ?? "");

    if (!/^\d{4}-\d{2}$/.test(month)) {
        return month || "—";
    }

    const date = new Date(
        month + "-01T00:00:00Z"
    );

    if (Number.isNaN(date.getTime())) {
        return month;
    }

    return date.toLocaleDateString("en-GB", {
        month: "short",
        year: "numeric",
        timeZone: "UTC",
    });
}

function niceCountMax(values: number[]): number {

    const maximum = Math.max(1, ...values);

    const rawStep = Math.max(
        1,
        maximum / 4
    );

    const magnitude = Math.pow(
        10,
        Math.floor(Math.log10(rawStep))
    );

    const step =
        (
            [1, 2, 2.5, 5, 10].find(
                (n) => n * magnitude >= rawStep
            ) ?? 10
        ) * magnitude;

    return Math.ceil(step) * 4;
}

// ============================================================
// KPI ICONS
// ============================================================

type MetricIcon =
    | "company"
    | "ship"
    | "crew"
    | "learning"
    | "completion"
    | "assessment";

const iconPaths: Record<MetricIcon, ReactNode> = {

    company: (
        <>
            <path d="M3 21h18M5 21V4h11v17M16 10h4v11" />
            <path d="M8 8h4M8 12h4M8 16h4" />
        </>
    ),

    ship: (
        <>
            <path d="M12 2v4M6 12V6h12v6M12 9l9 4-3 5H6l-3-5 9-4Z" />
            <path d="M2 21c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2 2-2 4-2" />
        </>
    ),

    crew: (
        <>
            <circle cx="9" cy="7" r="3" />
            <path d="M3 20v-2a6 6 0 0 1 12 0v2M16 4a3 3 0 0 1 0 6M17 14a5 5 0 0 1 4 5v1" />
        </>
    ),

    learning: (
        <path d="M12 6 3 3v16l9 3 9-3V3l-9 3Zm0 0v16" />
    ),

    completion: (
        <>
            <circle cx="12" cy="12" r="9" />
            <path d="m8 12 3 3 5-6" />
        </>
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
};

function MetricGlyph({
    name,
}: {
    name: MetricIcon;
}) {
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
            {iconPaths[name]}
        </svg>
    );
}

// ============================================================
// EXECUTIVE KPI CARDS
// ============================================================

export type ExecutiveMetric = {
    key: string;
    title: string;
    icon: MetricIcon;
    rate?: boolean;
    tone: "coral" | "aqua";
    tint?: "gold" | "peach";
};

export function ExecutiveKPIs({
    data,
    metrics,
}: {
    data: Row;
    metrics: ExecutiveMetric[];
}) {
    return (
        <div className="grid grid-cols-1 gap-3.5 [@container_fmi-executive_(min-width:421px)]:grid-cols-2 [@container_fmi-executive_(min-width:721px)]:grid-cols-3">

            {metrics.map((metric) => {

                const tone =
                    kpiTones[metric.tint ?? metric.tone];

                const value = metric.rate
                    ? validPercentage(data[metric.key])
                    : validNumber(data[metric.key]);

                return (
                    <article
                        key={metric.key}
                        className={`${executiveCardBase} ${tone.card} relative flex min-h-[112px] flex-col justify-between gap-2 overflow-hidden shadow-[0_2px_7px_rgba(30,50,70,0.045)] [@container_fmi-executive_(min-width:421px)]:min-h-[132px]`}
                    >

                        {/* KPI Title and Icon */}
                        <div className="flex items-center justify-between gap-3">

                            <span className="text-base font-semibold leading-snug text-slate-700">
                                {metric.title}
                            </span>

                            <span
                                className={`grid h-10 w-10 shrink-0 place-items-center rounded-[9px] ${tone.icon}`}
                            >
                                <MetricGlyph
                                    name={metric.icon}
                                />
                            </span>

                        </div>

                        {/* KPI Value */}
                        <div className="break-words text-[clamp(27px,2.8vw,36px)] font-[680] leading-[1.1] tracking-[-0.045em] [overflow-wrap:anywhere]">
                            {metric.rate
                                ? percentage(value)
                                : count(value)}
                        </div>

                        {/* Percentage Progress Bar */}
                        {metric.rate && value !== null && (
                            <div
                                className="h-1.5 w-full overflow-hidden rounded-full bg-[#eaf0f5]"
                                role="meter"
                                aria-label={metric.title}
                                aria-valuemin={0}
                                aria-valuemax={100}
                                aria-valuenow={value}
                            >
                                <span
                                    className={`block h-full rounded-full ${tone.progress}`}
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
// EXECUTIVE EMPTY STATE
// ============================================================

function Empty({
    children,
}: {
    children: ReactNode;
}) {
    return (
        <div className="grid min-h-40 flex-1 place-items-center p-5 text-center text-[13px] text-[#627489]">
            {children}
        </div>
    );
}

// ============================================================
// MONTHLY VERTICAL BAR CHART
// ============================================================

export type BarSeries = {
    key: string;
    label: string;
    color: string;
    lightColor: string;
};

export function MonthlyBarChart({
    title,
    data,
    series,
    percent = false,
}: {
    title: string;
    data: Row[];
    series: BarSeries[];
    percent?: boolean;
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

    const readValue = percent
        ? validPercentage
        : validNumber;

    const values = visible.flatMap((row) =>
        series
            .map((item) => readValue(row[item.key]))
            .filter((n): n is number => n !== null)
    );

    const maximum = percent
        ? 100
        : niceCountMax(values);

    const ticks = [
        1,
        0.75,
        0.5,
        0.25,
        0,
    ];

    return (
        <section className={`${executivePanel} flex flex-col`}>

            {/* Chart Heading and Period Selector */}
            <div className={executiveHeader}>

                <h3>{title}</h3>

                <select
                    value={period}
                    onChange={(event) =>
                        setPeriod(event.target.value)
                    }
                    aria-label={`${title} reporting period`}
                    className="max-w-full cursor-pointer rounded-[7px] border border-[#dce5ed] bg-white px-[9px] py-[7px] text-[11px] text-[#42576b] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[#087f83]"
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
                <Empty>
                    No activity reported for this view.
                </Empty>
            ) : (
                <>

                    {/* Chart Area */}
                    <div className="flex-1 overflow-x-auto px-0.5 pb-0.5 pt-[23px]">

                        <div
                            className="grid grid-cols-[39px_minmax(0,1fr)] grid-rows-[190px_auto] gap-x-2 [@container_fmi-executive_(min-width:421px)]:grid-cols-[48px_minmax(0,1fr)] [@container_fmi-executive_(min-width:421px)]:grid-rows-[230px_auto] [@container_fmi-executive_(min-width:421px)]:gap-x-3"
                            style={{
                                minWidth: Math.max(
                                    250,
                                    visible.length *
                                    (series.length > 1 ? 92 : 68) +
                                    48
                                ),
                            }}
                        >

                            {/* Y Axis */}
                            <div
                                className="relative text-[11px] text-[#627489] [&>span]:absolute [&>span]:right-0 [&>span]:-translate-y-1/2 [&>span]:whitespace-nowrap"
                                aria-hidden="true"
                            >
                                {ticks.map((tick) => (
                                    <span
                                        key={tick}
                                        style={{
                                            top: `${(1 - tick) * 100}%`,
                                        }}
                                    >
                                        {percent
                                            ? `${maximum * tick}%`
                                            : count(maximum * tick)}
                                    </span>
                                ))}
                            </div>

                            {/* Plot Area */}
                            <div className="relative min-w-0">

                                {/* Horizontal Grid Lines */}
                                <div
                                    className="pointer-events-none absolute inset-0 [&>i]:absolute [&>i]:left-0 [&>i]:right-0 [&>i]:border-t [&>i]:border-[#e5ebf1]"
                                    aria-hidden="true"
                                >
                                    {ticks.map((tick) => (
                                        <i
                                            key={tick}
                                            style={{
                                                top: `${(1 - tick) * 100}%`,
                                            }}
                                        />
                                    ))}
                                </div>

                                {/* Monthly Bar Groups */}
                                <div className="absolute inset-0 flex items-stretch">

                                    {visible.map((row, index) => (
                                        <div
                                            key={`${String(row.month)}-${index}`}
                                            className="flex min-w-0 flex-1 items-stretch justify-center gap-[7px] px-1.5"
                                        >

                                            {series.map((item) => {

                                                const value = readValue(
                                                    row[item.key]
                                                );

                                                const display = percent
                                                    ? percentage(value)
                                                    : count(value);

                                                return (
                                                    <div
                                                        key={item.key}
                                                        className={`flex w-full min-w-0 items-end justify-center ${
                                                            series.length === 1
                                                                ? "max-w-[74px]"
                                                                : "max-w-[52px]"
                                                        }`}
                                                    >

                                                        {value === null ? (
                                                            <span
                                                                className="mb-[3px] text-xs text-[#94a3b8]"
                                                                title={`${item.label}: No data`}
                                                            >
                                                                —
                                                            </span>
                                                        ) : (
                                                            <div
                                                                className="group relative w-full rounded-t-[5px] hover:saturate-[1.15] hover:brightness-[1.06] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[#087f83]"
                                                                style={{
                                                                    background:
                                                                        `linear-gradient(180deg, ${item.lightColor}, ${item.color})`,

                                                                    height:
                                                                        `${(value / maximum) * 100}%`,

                                                                    boxShadow:
                                                                        value === 0
                                                                            ? `0 -2px 0 ${item.color}`
                                                                            : undefined,
                                                                }}
                                                                role="img"
                                                                aria-label={`${monthLabel(row.month)}, ${item.label}: ${display}`}
                                                                title={`${monthLabel(row.month)} · ${item.label}: ${display}`}
                                                                tabIndex={0}
                                                            >
                                                                {/* Bar Value */}
                                                                <span
                                                                    className={`absolute left-1/2 -top-[21px] z-[1] -translate-x-1/2 whitespace-nowrap text-[11px] font-[650] text-[#30475e] ${
                                                                        visible.length > 6
                                                                            ? "opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100"
                                                                            : ""
                                                                    }`}
                                                                >
                                                                    {display}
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

                            {/* X Axis Spacer */}
                            <div aria-hidden="true" />

                            {/* X Axis Labels */}
                            <div className="flex items-start pb-[3px] pt-3 text-[11px] text-[#627489] [&>span]:min-w-0 [&>span]:flex-1 [&>span]:whitespace-nowrap [&>span]:text-center">
                                {visible.map((row, index) => (
                                    <span
                                        key={`${String(row.month)}-${index}`}
                                    >
                                        {monthLabel(row.month)}
                                    </span>
                                ))}
                            </div>

                        </div>

                    </div>

                    {/* Chart Legend */}
                    <div className="mt-5 flex flex-wrap justify-center gap-x-[18px] gap-y-2.5 text-[11px] text-[#53677c] [&>span]:flex [&>span]:items-center [&>span]:gap-1.5 [&_i]:inline-block [&_i]:h-[9px] [&_i]:w-[9px] [&_i]:rounded-sm">
                        {series.map((item) => (
                            <span key={item.key}>
                                <i
                                    style={{
                                        backgroundColor: item.color,
                                    }}
                                />

                                {item.label}
                            </span>
                        ))}
                    </div>

                    {/* Chart Footnote */}
                    <p className={executiveFootnote}>
                        {visible.length} reported{" "}
                        {visible.length === 1
                            ? "month"
                            : "months"}.
                        Missing months are not shown.
                    </p>

                </>
            )}

        </section>
    );
}

// ============================================================
// CREW READINESS DISTRIBUTION
// Original readiness colours retained
// ============================================================

const readinessStatuses = [
    {
        key: "ready",
        label: "Ready",
        color: "#16856b",
    },
    {
        key: "conditionally_ready",
        label: "Conditionally ready",
        color: "#d58b25",
    },
    {
        key: "not_ready",
        label: "Not ready",
        color: "#d55155",
    },
    {
        key: "unassessed",
        label: "Unassessed",
        color: "#8193aa",
    },
];

export function CrewReadiness({
    data,
}: {
    data: Row;
}) {

    const items = readinessStatuses.map((item) => ({
        ...item,
        value: validNumber(data[item.key]),
    }));

    const complete = items.every(
        (item) => item.value !== null
    );

    const total = items.reduce(
        (sum, item) => sum + (item.value ?? 0),
        0
    );

    const hasData = items.some(
        (item) => item.value !== null
    );

    const showShares =
        complete && total > 0;

    let offset = 0;

    const circumference =
        2 * Math.PI * 78;

    return (
        <section className={`${executivePanel} flex flex-col [container-type:inline-size] [container-name:fmi-readiness]`}>

            <div className={executiveHeader}>
                <h3>Crew readiness distribution</h3>
            </div>

            {!hasData ? (
                <Empty>
                    No readiness records available.
                </Empty>
            ) : (
                <div className="grid min-h-[270px] flex-1 grid-cols-1 content-center items-center justify-center gap-[22px] py-1.5 [@container_fmi-readiness_(min-width:511px)]:grid-cols-[minmax(0,0.9fr)_minmax(0,1.2fr)] [@container_fmi-readiness_(min-width:511px)]:py-0">

                    {/* Donut Chart */}
                    <div className="relative aspect-square w-full max-w-[205px] justify-self-center [@container_fmi-readiness_(min-width:511px)]:max-w-[245px] [&>svg]:block [&>svg]:h-full [&>svg]:w-full">

                        <svg
                            viewBox="0 0 200 200"
                            role="img"
                            aria-label={items
                                .map(
                                    (item) =>
                                        `${item.label}: ${count(item.value)}`
                                )
                                .join(", ")}
                        >

                            {/* Background Circle */}
                            <circle
                                cx="100"
                                cy="100"
                                r="78"
                                fill="none"
                                stroke="#eef2f6"
                                strokeWidth="25"
                            />

                            {/* Donut Segments */}
                            {showShares &&
                                items.map((item) => {

                                    const length =
                                        (item.value! / total) *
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
                                            fill="none"
                                            stroke={item.color}
                                            strokeWidth="25"
                                            strokeDasharray={`${length} ${
                                                circumference - length
                                            }`}
                                            strokeDashoffset={dashOffset}
                                            transform="rotate(-90 100 100)"
                                        >
                                            <title>
                                                {item.label}:{" "}
                                                {count(item.value)}
                                            </title>
                                        </circle>
                                    );
                                })}

                        </svg>

                        {/* Total Crew */}
                        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-[3px] [&>strong]:text-[clamp(22px,2.3vw,32px)] [&>strong]:font-bold [&>strong]:tracking-[-0.04em] [&>span]:text-[11px] [&>span]:text-[#627489]">

                            <strong>
                                {complete
                                    ? count(total)
                                    : "—"}
                            </strong>

                            <span>Total crew</span>

                        </div>

                    </div>

                    {/* Readiness Details */}
                    <div className="grid min-w-0 gap-[18px]">

                        {items.map((item) => {

                            const share =
                                showShares && item.value !== null
                                    ? (item.value / total) * 100
                                    : null;

                            return (
                                <div
                                    className="min-w-0"
                                    key={item.key}
                                >

                                    <div className="mb-[7px] grid grid-cols-[minmax(0,1fr)_auto_49px] items-center gap-[9px] [&>strong]:text-right [&>strong]:text-[13px] [&>strong]:font-[650]">

                                        <span className="flex items-center gap-[7px] text-xs leading-[1.35] text-[#445970] [&>i]:h-2 [&>i]:w-2 [&>i]:shrink-0 [&>i]:rounded-full">

                                            <i
                                                style={{
                                                    background: item.color,
                                                }}
                                            />

                                            {item.label}

                                        </span>

                                        <strong>
                                            {count(item.value)}
                                        </strong>

                                        <span className="text-right text-[11px] text-[#627489]">
                                            {share === null
                                                ? "—"
                                                : percentage(share)}
                                        </span>

                                    </div>

                                    {/* Readiness Progress Bar */}
                                    <div
                                        className="h-[5px] w-full overflow-hidden rounded-full bg-[#eaf0f5] [&>span]:block [&>span]:h-full [&>span]:rounded-full"
                                        aria-hidden="true"
                                    >
                                        {share !== null && (
                                            <span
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

                    </div>

                </div>
            )}

            

        </section>
    );
}

// ============================================================
// OUTSTANDING TRAINING BY CATEGORY
// ============================================================

export function TrainingGaps({
    data,
}: {
    data: Row[];
}) {

    const ranked = data
        .map((row) => ({
            name: String(row.category ?? "Unspecified"),
            value: validNumber(row.outstanding),
        }))
        .sort(
            (a, b) =>
                (b.value ?? -1) -
                (a.value ?? -1)
        );

    const values = ranked
        .map((item) => item.value)
        .filter(
            (value): value is number =>
                value !== null
        );

    const maximum = Math.max(
        1,
        ...values
    );

    return (
        <section className={`${executivePanel} flex flex-col`}>

            <div className={executiveHeader}>
                <h3>Outstanding training by category</h3>
            </div>

            {!values.length ? (
                <Empty>
                    No training gap data available.
                </Empty>
            ) : (
                <div className="grid max-h-[355px] gap-3.5 overflow-y-auto py-px pr-2">

                    {ranked.map((item, index) => (
                        <div
                            className="min-w-0"
                            key={`${item.name}-${index}`}
                        >

                            {/* Category Label and Count */}
                            <div className="mb-1.5 flex items-end justify-between gap-2.5 text-xs text-[#445970] [&>span]:[overflow-wrap:anywhere] [&>strong]:whitespace-nowrap [&>strong]:font-[650] [&>strong]:text-[#243b52]">

                                <span>{item.name}</span>

                                <strong>
                                    {count(item.value)}
                                </strong>

                            </div>

                            {/* Gradient Bar */}
                            <div
                                className="h-[7px] w-full overflow-hidden rounded-full bg-[#eaf0f5] [&>span]:block [&>span]:h-full [&>span]:rounded-full [&>span]:bg-[linear-gradient(90deg,#d66b59,#ffc3a0)]"
                                aria-hidden="true"
                            >
                                {item.value !== null && (
                                    <span
                                        style={{
                                            width: `${
                                                (item.value / maximum) * 100
                                            }%`,
                                        }}
                                    />
                                )}
                            </div>

                        </div>
                    ))}

                </div>
            )}

        </section>
    );
}

// ============================================================
// CURRENT VS PREVIOUS MONTH COMPARISON
// ============================================================

export function MonthComparison({
    data,
}: {
    data: Row;
}) {

    if (data.available === false) {
        return null;
    }

    const current = obj(data.current);

    const previous = obj(data.previous);

    const records = [
        current,
        previous,
    ].filter(
        (row) => typeof row.month === "string"
    );

    const tableClass =
        "w-full min-w-[620px] border-separate border-spacing-0 text-left text-[13px] " +
        "[&_th]:px-[15px] [&_th]:py-[13px] " +
        "[&_td]:px-[15px] [&_td]:py-[13px] " +
        "[&_thead_th]:whitespace-nowrap " +
        "[&_thead_th]:bg-[#f3f6f9] " +
        "[&_thead_th]:text-right " +
        "[&_thead_th]:text-[11px] " +
        "[&_thead_th]:font-semibold " +
        "[&_thead_th]:text-[#53677b] " +
        "[&_thead_th:first-child]:rounded-l-md " +
        "[&_thead_th:first-child]:text-left " +
        "[&_thead_th:last-child]:rounded-r-md " +
        "[&_tbody_tr:not(:last-child)>*]:border-b " +
        "[&_tbody_tr:not(:last-child)>*]:border-[#e8eef3] " +
        "[&_tbody_th]:whitespace-nowrap " +
        "[&_tbody_th]:font-medium " +
        "[&_tbody_th>strong]:block " +
        "[&_tbody_th>strong]:font-[650] " +
        "[&_tbody_th>span]:mt-1 " +
        "[&_tbody_th>span]:block " +
        "[&_tbody_th>span]:text-[11px] " +
        "[&_tbody_th>span]:text-[#627489] " +
        "[&_td]:text-right [&_td]:text-[#30475e]";

    return (
        <section className={executivePanel}>

            <div className={`${executiveHeader} !mb-3`}>
                <h3>
                    Current vs previous calendar month
                </h3>
            </div>

            {!records.length ? (
                <Empty>
                    No monthly comparison available.
                </Empty>
            ) : (
                <>

                    <div className="overflow-x-auto">

                        <table className={tableClass}>

                            <thead>
                                <tr>
                                    <th scope="col">
                                        Month
                                    </th>

                                    <th scope="col">
                                        Training completions
                                    </th>

                                    <th scope="col">
                                        Evaluated assessments
                                    </th>

                                    <th scope="col">
                                        Passed assessments
                                    </th>

                                    <th scope="col">
                                        Assessment pass rate
                                    </th>
                                </tr>
                            </thead>

                            <tbody>
                                {records.map((row, index) => (
                                    <tr key={String(row.month)}>

                                        <th scope="row">

                                            <strong>
                                                {monthLabel(row.month)}
                                            </strong>

                                            <span>
                                                {index === 0 &&
                                                    row === current
                                                    ? "Current month"
                                                    : "Previous month"}
                                            </span>

                                        </th>

                                        <td>
                                            {count(
                                                row.training_completions
                                            )}
                                        </td>

                                        <td>
                                            {count(
                                                row.evaluated_assessments
                                            )}
                                        </td>

                                        <td>
                                            {count(
                                                row.passed_assessments
                                            )}
                                        </td>

                                        <td className="!font-[650] !text-[#0b7180]">
                                            {percentage(
                                                row.assessment_pass_rate
                                            )}
                                        </td>

                                    </tr>
                                ))}
                            </tbody>

                        </table>

                    </div>

                    <p className={executiveFootnote}>
                        The current calendar month may be incomplete.
                    </p>

                </>
            )}

        </section>
    );
}