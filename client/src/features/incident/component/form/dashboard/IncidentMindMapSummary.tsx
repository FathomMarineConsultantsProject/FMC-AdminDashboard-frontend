
import type { ReactNode } from "react";
import {
    CalendarDays,
    MapPin,
    AlertTriangle,
    Wrench,
    Search,
    FileSearch,
    Clock3,
    Activity,
    //ShieldAlert,
    GitBranch,
} from "lucide-react";

import type { Incident } from "./IncidentOverview";

type MindMapDetails = NonNullable<Incident["details"]> & {
    vessel_name_snapshot?: string | null;
    asset_identifier?: string | null;
    event_utc_offset?: string | null;
    event_chronology?: string | null;
    direct_cause?: string | null;
    contributing_conditions?: string | null;
    rca_method?: string | null;
    evidence_items?: unknown;
    actual_impacts?: unknown;
    potential_impacts?: unknown;
    credible_worst_outcome?: string | null;
    pms_work_order_references?: string | null;
    purchase_requisition_references?: string | null;
    vdr_cctv_recording_window?: string | null;
    immediate_correction?: string | null;
};

type MindMapIncident = Omit<Incident, "details"> & {
    details?: MindMapDetails | null;
};

interface Props {
    incident: MindMapIncident;
}

const textValue = (
    value: unknown,
    fallback = "Not recorded"
): string => {
    if (value === null || value === undefined) return fallback;

    if (typeof value === "string") {
        return value.trim() || fallback;
    }

    if (typeof value === "number" || typeof value === "boolean") {
        return String(value);
    }

    return fallback;
};

const hasValue = (value: unknown): boolean => {
    if (value === null || value === undefined) return false;

    if (typeof value === "string") return value.trim().length > 0;

    if (Array.isArray(value)) return value.length > 0;

    if (typeof value === "object") {
        return Object.keys(value as object).length > 0;
    }

    return true;
};

const getReportingInterval = (
    occurredAt?: string | null,
    reportedAt?: string | null
): number | null => {
    if (!occurredAt || !reportedAt) return null;

    const start = new Date(occurredAt).getTime();
    const end = new Date(reportedAt).getTime();

    if (
        !Number.isFinite(start) ||
        !Number.isFinite(end) ||
        end < start
    ) {
        return null;
    }

    return Math.round((end - start) / 60_000);
};

const formatDateTime = (value?: string | null): string => {
    if (!value) return "Not recorded";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "Not recorded";

    return new Intl.DateTimeFormat("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
    }).format(date);
};

const toItems = (value: unknown): string[] => {
    if (value === null || value === undefined || value === "") {
        return [];
    }

    let parsed = value;

    if (typeof parsed === "string") {
        try {
            parsed = JSON.parse(parsed);
        } catch {
            return typeof parsed === "string"
                ? parsed
                    .split(/\r?\n/)
                    .map((item: string) => item.trim())
                    .filter(Boolean)
                : [];
        }
    }

    const values = Array.isArray(parsed) ? parsed : [parsed];

    return values
        .map((item) => {
            if (typeof item === "string" || typeof item === "number") {
                return String(item).trim();
            }

            if (item && typeof item === "object") {
                const record = item as Record<string, unknown>;

                const candidate =
                    record.label ??
                    record.name ??
                    record.title ??
                    record.description ??
                    record.value;

                return typeof candidate === "string" ||
                    typeof candidate === "number"
                    ? String(candidate).trim()
                    : "";
            }

            return "";
        })
        .filter(Boolean);
};

function Panel({
    title,
    subtitle,
    icon,
    children,
    className = "",
}: {
    title: string;
    subtitle?: string;
    icon: ReactNode;
    children: ReactNode;
    className?: string;
}) {
    return (
        <section
            className={`min-w-0 rounded-2xl border border-[#dce8f2] bg-white p-4 sm:p-5 ${className}`}
        >
            <div className="mb-4 flex items-start gap-3">
                <div className="shrink-0 rounded-xl bg-sky-50 p-2.5 text-sky-700">
                    {icon}
                </div>

                <div className="min-w-0">
                    <h2 className="text-base font-bold text-[#102c48] sm:text-lg">
                        {title}
                    </h2>

                    {subtitle && (
                        <p className="mt-1 text-sm leading-5 text-slate-500">
                            {subtitle}
                        </p>
                    )}
                </div>
            </div>

            {children}
        </section>
    );
}

function MindNode({
    label,
    value,
    description,
    tone = "blue",
    icon,
    className = "",
}: {
    label: string;
    value: string;
    description?: string;
    tone?: "blue" | "teal" | "orange" | "gray";
    icon: ReactNode;
    className?: string;
}) {
    const colors = {
        blue: "border-blue-100 bg-blue-50/80 text-blue-700",
        teal: "border-teal-100 bg-teal-50/80 text-teal-700",
        orange: "border-orange-100 bg-orange-50/80 text-orange-700",
        gray: "border-slate-200 bg-slate-50 text-slate-600",
    };

    return (
        <article
            className={`relative z-10 min-w-0 rounded-xl border p-3 shadow-sm ${colors[tone]} ${className}`}
        >
            <div className="flex items-start gap-2">
                <div className="shrink-0 rounded-lg bg-white/80 p-2">
                    {icon}
                </div>

                <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-wide">
                        {label}
                    </p>

                    <p className="mt-1 break-words text-sm font-bold leading-5 text-[#173752]">
                        {value}
                    </p>

                    {description && (
                        <p className="mt-1 break-words text-xs leading-4 text-slate-600">
                            {description}
                        </p>
                    )}
                </div>
            </div>
        </article>
    );
}

function KpiCard({
    label,
    value,
    icon,
}: {
    label: string;
    value: string;
    icon: ReactNode;
}) {
    return (
        <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-3">
            <div className="flex items-center gap-2 text-sky-700">
                {icon}
                <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                    {label}
                </p>
            </div>

            <p className="mt-2 break-words text-xl font-bold text-[#173752]">
                {value}
            </p>
        </div>
    );
}

export default function IncidentMindMapSummary({
    incident,
}: Props) {
    const details = incident.details;

    const interval = getReportingInterval(
        incident.occurred_at,
        incident.reported_at
    );

    const actualImpacts = toItems(details?.actual_impacts);
    const potentialImpacts = toItems(details?.potential_impacts);
    const evidenceItems = toItems(details?.evidence_items);

    const immediateActions = [
        incident.immediate_action,
        details?.immediate_correction,
    ].filter(hasValue);

    // Count populated immediate-action fields, not completed tasks.
    const immediateActionFields = new Set(
        immediateActions.map((value) => String(value).trim())
    ).size;

    const locationRecorded = hasValue(incident.location_on_ship);

    const causeStatement = textValue(
        incident.root_cause,
        "No root-cause statement recorded"
    );

    const location = textValue(incident.location_on_ship);
    const asset = textValue(details?.asset_identifier);

    const evidenceGaps: string[] = [];

    if (evidenceItems.length === 0) {
        evidenceGaps.push("No evidence items listed in the record.");
    }

    if (!hasValue(details?.pms_work_order_references)) {
        evidenceGaps.push("No PMS work-order reference recorded.");
    }

    if (!hasValue(details?.vdr_cctv_recording_window)) {
        evidenceGaps.push("No VDR/CCTV recording window recorded.");
    }

    const quickRead = [
        {
            label: "Event",
            text: `${textValue(incident.incident_type, "Incident")} — ${textValue(incident.title)}`,
            tone: "teal",
        },
        {
            label: "Why",
            text: causeStatement,
            tone: "orange",
        },
        {
            label: "Time span",
            text:
                interval !== null
                    ? `Occurrence to report: ${interval} minutes.`
                    : "Reporting interval cannot be calculated from available timestamps.",
            tone: "gray",
        },
    ] as const;

    return (
        <main className="min-h-screen bg-[#f6f9fc] px-4 py-6 text-slate-900 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-[1500px] space-y-4">

                {/* HEADER */}
                <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div>
                        <p className="text-xs font-bold uppercase tracking-[0.2em] text-teal-600">
                            06 / Mind Map Summary
                        </p>

                        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[#102c48] sm:text-3xl">
                            Mind Map · What happened, when, where, and why
                        </h1>

                        <p className="mt-2 text-sm leading-6 text-slate-500">
                            A visual summary connecting the event, timeline, location,
                            cause hypothesis and evidence gaps.
                        </p>
                    </div>

                    <span className="self-start rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600">
                        Management review
                    </span>
                </header>

                <section className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[1.2fr_0.95fr]">

                    {/* LEFT: MIND MAP */}
                    <Panel
                        title="Incident mind map"
                        subtitle="Recorded information and unknowns, connected for a quick visual review."
                        icon={<GitBranch size={24} />}
                    >
                        <div className="relative overflow-hidden rounded-xl border border-slate-100 bg-[#f9fbfd] p-3 sm:p-4">

                            {/* Connector lines are decorative. They represent relationships
                  between information categories, not verified causation. */}
                            <svg
                                viewBox="0 0 900 420"
                                preserveAspectRatio="none"
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-0 hidden h-full w-full md:block"
                            >
                                <g
                                    stroke="#94afc1"
                                    strokeWidth="2"
                                    fill="none"
                                >
                                    <line x1="450" y1="210" x2="165" y2="65" />
                                    <line x1="450" y1="210" x2="735" y2="65" />
                                    <line x1="450" y1="210" x2="165" y2="210" />
                                    <line x1="450" y1="210" x2="735" y2="210" />
                                    <line x1="450" y1="210" x2="165" y2="355" />
                                    <line x1="450" y1="210" x2="735" y2="355" />
                                </g>
                                <g fill="#0f9f9d" stroke="#ffffff" strokeWidth="2">
                                    <circle cx="165" cy="65" r="6" />
                                    <circle cx="735" cy="65" r="6" />
                                    <circle cx="165" cy="210" r="6" />
                                    <circle cx="735" cy="210" r="6" />
                                    <circle cx="165" cy="355" r="6" />
                                    <circle cx="735" cy="355" r="6" />
                                </g>
                            </svg>

                            <div className="relative z-10 grid grid-cols-1 gap-3 md:grid-cols-3 md:grid-rows-3 md:items-center">

                                <MindNode
                                    label="When"
                                    value={formatDateTime(incident.occurred_at)}
                                    description={
                                        interval !== null
                                            ? `Reported ${formatDateTime(incident.reported_at)} · ${interval} min interval`
                                            : `Reported ${formatDateTime(incident.reported_at)}`
                                    }
                                    tone="teal"
                                    icon={<CalendarDays size={18} />}
                                    className="md:col-start-1 md:row-start-1"
                                />

                                <MindNode
                                    label="Where"
                                    value={location}
                                    description={`Asset: ${asset}`}
                                    tone="blue"
                                    icon={<MapPin size={18} />}
                                    className="md:col-start-3 md:row-start-1"
                                />

                                <MindNode
                                    label="Evidence gaps"
                                    value={
                                        evidenceGaps.length > 0
                                            ? `${evidenceGaps.length} missing recorded references`
                                            : `${evidenceItems.length} evidence item(s) listed`
                                    }
                                    description={
                                        evidenceGaps.slice(0, 2).join(" ")
                                        || "Evidence references are listed in the record."
                                    }
                                    tone="gray"
                                    icon={<FileSearch size={18} />}
                                    className="md:col-start-1 md:row-start-2"
                                />

                                <div className="relative z-20 flex min-h-32 min-w-0 flex-col items-center justify-center rounded-2xl border border-[#23465f] bg-[#183e58] p-4 text-center text-white shadow-md md:col-start-2 md:row-start-2">
                                    <p className="text-[10px] font-semibold uppercase tracking-wider text-teal-200">
                                        {textValue(incident.reference_code, "Incident")}
                                    </p>

                                    <h3 className="mt-2 break-words text-lg font-bold leading-6">
                                        {textValue(incident.title, "Untitled incident")}
                                    </h3>

                                    <p className="mt-2 text-xs text-slate-200">
                                        {textValue(incident.incident_type)} ·{" "}
                                        {textValue(incident.severity)}
                                    </p>
                                </div>

                                <MindNode
                                    label="Impact / risk"
                                    value={`${actualImpacts.length} actual · ${potentialImpacts.length} potential impact entries`}
                                    description={textValue(
                                        details?.credible_worst_outcome,
                                        "Credible worst outcome not recorded."
                                    )}
                                    tone="orange"
                                    icon={<AlertTriangle size={18} />}
                                    className="md:col-start-3 md:row-start-2"
                                />

                                <MindNode
                                    label="What was done"
                                    value={
                                        immediateActionFields > 0
                                            ? `${immediateActionFields} recorded action field(s)`
                                            : "No immediate action recorded"
                                    }
                                    description={textValue(
                                        incident.immediate_action ||
                                        details?.immediate_correction
                                    )}
                                    tone="teal"
                                    icon={<Wrench size={18} />}
                                    className="md:col-start-1 md:row-start-3"
                                />

                                <MindNode
                                    label="Why · current RCA"
                                    value={causeStatement}
                                    description={
                                        hasValue(details?.direct_cause)
                                            ? `Direct cause: ${details?.direct_cause}`
                                            : "Direct cause not recorded; confirmation not established."
                                    }
                                    tone="orange"
                                    icon={<Search size={18} />}
                                    className="md:col-start-3 md:row-start-3"
                                />
                            </div>
                        </div>

                        <p className="mt-3 text-xs leading-5 text-slate-500">
                            Connector lines organize the summary only. They do not prove
                            causation. Empty evidence references identify missing recorded
                            information, not necessarily missing physical evidence.
                        </p>
                    </Panel>

                    {/* RIGHT: QUICK READ, KPIs, LEGEND */}
                    <div className="space-y-4">

                        <Panel
                            title="Quick read"
                            subtitle="A concise summary generated from the incident fields."
                            icon={<Activity size={23} />}
                            className="border-teal-100 bg-teal-50/30"
                        >
                            <div className="space-y-4">
                                {quickRead.map((item) => (
                                    <div
                                        key={item.label}
                                        className="flex items-start gap-3"
                                    >
                                        <span
                                            className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${item.tone === "teal"
                                                ? "bg-teal-500"
                                                : item.tone === "orange"
                                                    ? "bg-orange-500"
                                                    : "bg-slate-400"
                                                }`}
                                        />

                                        <p className="break-words text-sm leading-5 text-slate-700">
                                            <strong>{item.label}:</strong> {item.text}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </Panel>

                        <Panel
                            title="Visual KPIs"
                            subtitle="Calculated from recorded incident fields."
                            icon={<Clock3 size={23} />}
                        >
                            <div className="grid grid-cols-2 gap-3">
                                <KpiCard
                                    label="Reporting interval"
                                    value={
                                        interval !== null ? `${interval} min` : "N/A"
                                    }
                                    icon={<Clock3 size={16} />}
                                />

                                <KpiCard
                                    label="Severity / priority"
                                    value={textValue(
                                        incident.severity,
                                        textValue(incident.priority, "N/A")
                                    )}
                                    icon={<AlertTriangle size={16} />}
                                />

                                <KpiCard
                                    label="Location recorded"
                                    value={locationRecorded ? "Yes" : "No"}
                                    icon={<MapPin size={16} />}
                                />

                                <KpiCard
                                    label="Action fields populated"
                                    value={String(immediateActionFields)}
                                    icon={<Wrench size={16} />}
                                />
                            </div>
                        </Panel>

                        <Panel
                            title="Branch legend"
                            subtitle="How to interpret the mind map."
                            icon={<GitBranch size={23} />}
                            className="border-orange-100 bg-orange-50/30"
                        >
                            <div className="flex flex-wrap gap-2">
                                <span className="rounded-full bg-teal-100 px-3 py-1.5 text-xs font-semibold text-teal-800">
                                    Recorded information
                                </span>

                                <span className="rounded-full bg-orange-100 px-3 py-1.5 text-xs font-semibold text-orange-800">
                                    Cause hypothesis
                                </span>

                                <span className="rounded-full bg-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700">
                                    Unknown / evidence gap
                                </span>
                            </div>

                            <p className="mt-3 text-xs leading-5 text-slate-600">
                                Use this page for a fast management review before examining
                                the detailed root-cause analysis and corrective actions.
                            </p>
                        </Panel>
                    </div>
                </section>

                <footer className="border-t border-slate-200 pt-4 text-xs leading-5 text-slate-500">
                    Mind map generated from the available incident record. Suspected
                    causes remain hypotheses until supported by investigation evidence.
                </footer>
            </div>
        </main>
    );
}
