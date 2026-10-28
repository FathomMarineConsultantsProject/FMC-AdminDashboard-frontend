
import {
    AlertTriangle,
    Tag,
    MapPin,
    CalendarDays,
    Clock3,
    FileText,
    List,
    UserRound,
    Ship,
    Building2,
    Users,
    Code2,
    Settings,
    TrendingUp,
    CheckCircle2,
} from "lucide-react";

interface IncidentDetails {
    incident_id?: string;
    vessel_name_snapshot?: string | null;
    asset_identifier?: string | null;
    flag_or_managing_company?: string | null;
    reporter_name_snapshot?: string | null;
    department?: string | null;
    event_utc_offset?: string | null;
    event_chronology?: string | null;
    direct_cause?: string | null;
    contributing_conditions?: string | null;
    immediate_correction?: string | null;
    master_notified_at?: string | null;
    stabilized_at?: string | null;
    closure_justification?: string | null;
    actual_impacts?: unknown;
    potential_impacts?: unknown;
}

export interface Incident {
    incident_id: string;
    reference_code?: string | null;
    title?: string | null;
    description?: string | null;
    incident_type?: string | null;
    severity?: string | null;
    priority?: string | null;
    location_on_ship?: string | null;
    root_cause?: string | null;
    immediate_action?: string | null;
    corrective_action?: string | null;
    preventive_action?: string | null;
    status?: string | null;
    occurred_at?: string | null;
    reported_at?: string | null;
    closed_at?: string | null;
    created_at?: string | null;
    updated_at?: string | null;
    company_id?: string | null;
    ship_id?: number | string | null;
    reported_by_user_id?: number | null;
    details?: IncidentDetails | null;
}

interface IncidentOverviewProps {
    incident: Incident;
}

const valueOr = (
    value: string | number | null | undefined,
    fallback = "Not specified"
) => {
    if (value === null || value === undefined || String(value).trim() === "") {
        return fallback;
    }

    return String(value);
};

const formatDate = (value?: string | null) => {
    if (!value) return "Not recorded";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "Not recorded";

    return new Intl.DateTimeFormat("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    }).format(date);
};

const formatTime = (value?: string | null) => {
    if (!value) return "Not recorded";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "Not recorded";

    return new Intl.DateTimeFormat("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
    }).format(date);
};

const formatDateTime = (value?: string | null) => {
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

    return Math.round((end - start) / 60000);
};

function KpiCard({
    icon: Icon,
    label,
    value,
    subtitle,
    tone = "blue",
}: {
    icon: React.ElementType;
    label: string;
    value: string;
    subtitle?: string;
    tone?: "blue" | "teal" | "orange" | "red";
}) {
    const tones = {
        blue: "border-blue-100 bg-blue-50/70 text-blue-700",
        teal: "border-teal-100 bg-teal-50/80 text-teal-700",
        orange: "border-orange-100 bg-orange-50/80 text-orange-700",
        red: "border-red-100 bg-red-50/80 text-red-700",
    };

    return (
        <div
            className={`min-w-0 rounded-2xl border p-5 ${tones[tone]}`}
        >
            <div className="flex items-start gap-3">
                <div className="rounded-xl bg-white/80 p-2.5">
                    <Icon size={25} strokeWidth={2.2} />
                </div>

                <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium opacity-90">{label}</p>

                    <p className="mt-2 break-words text-xl font-bold leading-tight text-slate-900">
                        {value}
                    </p>

                    {subtitle && (
                        <p className="mt-1 text-sm leading-5 text-slate-600">
                            {subtitle}
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
}

function Panel({
    title,
    icon: Icon,
    children,
    className = "",
}: {
    title: string;
    icon: React.ElementType;
    children: React.ReactNode;
    className?: string;
}) {
    return (
        <section
            className={`min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm ${className}`}
        >
            <div className="mb-5 flex items-center gap-3">
                <div className="rounded-xl bg-sky-50 p-2 text-sky-600">
                    <Icon size={23} strokeWidth={2.2} />
                </div>

                <h2 className="text-lg font-bold tracking-tight text-slate-900">
                    {title}
                </h2>
            </div>

            {children}
        </section>
    );
}

export default function IncidentOverview({
    incident,
}: IncidentOverviewProps) {
    const details = incident.details;

    const reportingInterval = getReportingInterval(
        incident.occurred_at,
        incident.reported_at
    );

    const location = valueOr(incident.location_on_ship);

    const locationSubtitle = valueOr(
        details?.asset_identifier,
        ""
    );

    const immediateResponse =
        incident.immediate_action ||
        details?.immediate_correction;

    const rootCause = valueOr(incident.root_cause);

    const directCause = valueOr(details?.direct_cause);

    const contributingConditions = valueOr(
        details?.contributing_conditions
    );

    const status = valueOr(incident.status, "Unknown")
        .replaceAll("_", " ")
        .toUpperCase();

    const severity = valueOr(incident.severity, "Unknown")
        .replaceAll("_", " ")
        .toUpperCase();

    return (
        <main className="min-h-screen bg-[#f6f9fc] px-4 py-6 text-slate-900 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-[1500px] space-y-5">

                {/* HEADER */}
                <header className="flex flex-col justify-between gap-5 lg:flex-row lg:items-start">
                    <div className="min-w-0">
                        <p className="text-xs font-bold uppercase tracking-[0.24em] text-teal-600">
                            Incident Investigation · Management Visual Report
                        </p>

                        <h1 className="mt-2 break-words text-3xl font-extrabold tracking-tight text-[#102c48] sm:text-4xl">
                            {valueOr(incident.title, "Untitled Incident")}
                        </h1>

                        <p className="mt-2 text-base text-slate-500">
                            {location}
                            {locationSubtitle ? ` — ${locationSubtitle}` : ""}
                        </p>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:min-w-[450px]">
                        <div className="rounded-2xl border border-slate-200 bg-white p-5">
                            <p className="text-sm font-medium text-slate-500">
                                Reference Code
                            </p>

                            <p className="mt-1 break-all text-lg font-bold text-[#102c48]">
                                {valueOr(incident.reference_code)}
                            </p>

                            <p className="mt-2 text-xs text-slate-500">
                                Created: {formatDateTime(incident.created_at)}
                            </p>

                            <p className="mt-1 text-xs text-slate-500">
                                Last updated: {formatDateTime(incident.updated_at)}
                            </p>
                        </div>

                        <div className="rounded-2xl border border-orange-100 bg-orange-50/80 p-5">
                            <div className="flex items-start gap-3">
                                <div className="rounded-xl bg-orange-100 p-2.5 text-orange-700">
                                    <FileText size={25} />
                                </div>

                                <div>
                                    <p className="text-sm text-slate-600">Status</p>

                                    <p className="mt-1 text-xl font-extrabold text-orange-800">
                                        {status}
                                    </p>

                                    {incident.closed_at && (
                                        <p className="mt-2 text-xs text-slate-500">
                                            Closed: {formatDateTime(incident.closed_at)}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </header>

                {/* KPI CARDS */}
                <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
                    <KpiCard
                        icon={AlertTriangle}
                        label="Incident Severity"
                        value={severity}
                        subtitle={`Priority: ${valueOr(incident.priority, "Not specified")}`}
                        tone="red"
                    />

                    <KpiCard
                        icon={Tag}
                        label="Incident Type"
                        value={valueOr(incident.incident_type)}
                        tone="teal"
                    />

                    <KpiCard
                        icon={MapPin}
                        label="Location on Ship"
                        value={location}
                        subtitle={locationSubtitle || undefined}
                        tone="blue"
                    />

                    <KpiCard
                        icon={CalendarDays}
                        label="Occurred At"
                        value={formatDateTime(incident.occurred_at)}
                        subtitle={
                            details?.event_utc_offset
                                ? `Recorded UTC offset: ${details.event_utc_offset}`
                                : "Time zone: not specified"
                        }
                        tone="orange"
                    />

                    <KpiCard
                        icon={Clock3}
                        label="Reported At"
                        value={formatDateTime(incident.reported_at)}
                        subtitle={
                            reportingInterval !== null
                                ? `${reportingInterval} min after occurrence`
                                : "Reporting interval unavailable"
                        }
                        tone="blue"
                    />
                </section>

                {/* TIMELINE + INCIDENT DESCRIPTION */}
                <section className="grid grid-cols-1 gap-4 xl:grid-cols-[1.2fr_1fr]">

                    {/* EVENT TIMELINE */}
                    <Panel
                        title="What happened, and when"
                        icon={Clock3}
                    >
                        <div className="grid grid-cols-2 gap-x-4 gap-y-8 pt-2 sm:grid-cols-4">
                            {[
                                {
                                    label: "Occurrence",
                                    time: formatTime(incident.occurred_at),
                                    date: formatDate(incident.occurred_at),
                                    description: "Incident occurred",
                                    recorded: Boolean(incident.occurred_at),
                                },
                                {
                                    label: "Reported",
                                    time: formatTime(incident.reported_at),
                                    date: formatDate(incident.reported_at),
                                    description: "Incident logged",
                                    recorded: Boolean(incident.reported_at),
                                },
                                {
                                    label: "Master notified",
                                    time: formatTime(details?.master_notified_at),
                                    date: details?.master_notified_at
                                        ? formatDate(details.master_notified_at)
                                        : "Timestamp unavailable",
                                    description: "Notification",
                                    recorded: Boolean(details?.master_notified_at),
                                },
                                {
                                    label: "Stabilized",
                                    time: formatTime(details?.stabilized_at),
                                    date: details?.stabilized_at
                                        ? formatDate(details.stabilized_at)
                                        : "Timestamp unavailable",
                                    description: "Containment",
                                    recorded: Boolean(details?.stabilized_at),
                                },
                            ].map((event, index) => (
                                <div
                                    key={event.label}
                                    className="relative min-w-0 text-center"
                                >
                                    <p className="text-sm font-bold text-[#173752]">
                                        {event.time}
                                    </p>

                                    <p className="mt-1 text-xs text-slate-500">
                                        {event.date}
                                    </p>

                                    {/* Timeline connector */}
                                    <div className="relative my-4 flex items-center justify-center">
                                        {index < 3 && (
                                            <div
                                                className={`absolute left-1/2 top-1/2 h-1 w-full ${index === 0 && event.recorded
                                                        ? "bg-teal-500"
                                                        : "bg-slate-200"
                                                    }`}
                                            />
                                        )}

                                        <span
                                            className={`relative z-10 h-7 w-7 rounded-full border-4 border-white ring-2 ${event.recorded
                                                    ? "bg-teal-500 ring-teal-500"
                                                    : "border-dashed bg-white ring-slate-300"
                                                }`}
                                        />
                                    </div>

                                    <p className="text-sm font-bold text-slate-900">
                                        {event.label}
                                    </p>

                                    <p className="mt-1 text-xs leading-5 text-slate-500">
                                        {event.recorded
                                            ? event.description
                                            : "Not recorded"}
                                    </p>
                                </div>
                            ))}
                        </div>

                        <div className="mt-8 rounded-xl bg-teal-50 px-4 py-4 text-center">
                            <div className="flex items-center justify-center gap-2 text-teal-700">
                                <Clock3 size={22} />

                                <span className="font-bold">
                                    {reportingInterval !== null
                                        ? `${reportingInterval} MINUTES REPORTING INTERVAL`
                                        : "REPORTING INTERVAL UNAVAILABLE"}
                                </span>
                            </div>

                            <p className="mt-1 text-xs text-slate-600">
                                Calculated from the recorded occurrence and reporting timestamps.
                            </p>
                        </div>

                        {details?.event_chronology && (
                            <div className="mt-4 border-t border-slate-100 pt-4">
                                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                                    Event chronology
                                </p>

                                <p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-700">
                                    {details.event_chronology}
                                </p>
                            </div>
                        )}
                    </Panel>

                    {/* INCIDENT DESCRIPTION */}
                    <Panel
                        title="Brief description"
                        icon={List}
                    >
                        <p className="whitespace-pre-line text-sm leading-7 text-slate-700 sm:text-base">
                            {valueOr(
                                incident.description,
                                "No incident description has been recorded."
                            )}
                        </p>

                        <div className="my-5 border-t border-slate-200" />

                        <div className="grid grid-cols-1 gap-x-5 gap-y-5 sm:grid-cols-2">
                            {[
                                {
                                    icon: Code2,
                                    label: "Reference Code",
                                    value: valueOr(incident.reference_code),
                                },
                                {
                                    icon: UserRound,
                                    label: "Reported By",
                                    value: valueOr(
                                        details?.reporter_name_snapshot
                                    ),
                                },
                                {
                                    icon: Ship,
                                    label: "Vessel",
                                    value: valueOr(
                                        details?.vessel_name_snapshot
                                    ),
                                },
                                {
                                    icon: Users,
                                    label: "Department",
                                    value: valueOr(details?.department),
                                },
                                {
                                    icon: Building2,
                                    label: "Company ID",
                                    value: valueOr(incident.company_id),
                                },
                                {
                                    icon: FileText,
                                    label: "Priority",
                                    value: valueOr(incident.priority),
                                },
                            ].map((item) => {
                                const Icon = item.icon;

                                return (
                                    <div
                                        key={item.label}
                                        className="flex min-w-0 items-start gap-3"
                                    >
                                        <div className="rounded-xl bg-slate-100 p-2.5 text-sky-800">
                                            <Icon size={20} />
                                        </div>

                                        <div className="min-w-0">
                                            <p className="text-sm font-medium text-slate-600">
                                                {item.label}
                                            </p>

                                            <p className="mt-1 break-words text-sm font-semibold text-slate-900">
                                                {item.value}
                                            </p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </Panel>
                </section>

                {/* RESPONSE + ASSESSMENT + NEXT ACTIONS */}
                <section className="grid grid-cols-1 gap-4 xl:grid-cols-[1.1fr_1.1fr_0.85fr]">

                    {/* IMMEDIATE RESPONSE */}
                    <section className="rounded-2xl border border-teal-200 bg-teal-50/70 p-5">
                        <div className="mb-4 flex items-center gap-3">
                            <div className="rounded-xl bg-teal-100 p-2.5 text-teal-700">
                                <Settings size={24} />
                            </div>

                            <h2 className="text-lg font-bold text-[#123955]">
                                Immediate response
                            </h2>
                        </div>

                        <p className="whitespace-pre-line text-sm leading-7 text-slate-700 sm:text-base">
                            {valueOr(
                                immediateResponse,
                                "No immediate response has been recorded."
                            )}
                        </p>

                        <div className="mt-5 flex items-center gap-2 text-xs text-teal-800">
                            <CheckCircle2 size={16} />

                            <span>
                                Source: incident record
                            </span>
                        </div>
                    </section>

                    {/* CURRENT ASSESSMENT */}
                    <section className="rounded-2xl border border-orange-200 bg-orange-50/70 p-5">
                        <div className="mb-4 flex items-center gap-3">
                            <div className="rounded-xl bg-orange-100 p-2.5 text-orange-700">
                                <AlertTriangle size={24} />
                            </div>

                            <div>
                                <h2 className="text-lg font-bold text-orange-800">
                                    Current assessment
                                </h2>

                                <p className="mt-1 text-xs text-orange-700">
                                    Recorded assessment — verification status must be established
                                </p>
                            </div>
                        </div>

                        <div>
                            <p className="text-sm font-semibold text-slate-700">
                                Root Cause
                            </p>

                            <p className="mt-1 whitespace-pre-line break-words font-bold text-orange-800">
                                {rootCause}
                            </p>
                        </div>

                        <div className="my-5 border-t border-orange-200" />

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div>
                                <p className="text-sm font-semibold text-slate-700">
                                    Direct Cause
                                </p>

                                <p className="mt-1 break-words text-sm text-slate-600">
                                    {directCause}
                                </p>
                            </div>

                            <div>
                                <p className="text-sm font-semibold text-slate-700">
                                    Contributing Conditions
                                </p>

                                <p className="mt-1 break-words text-sm text-slate-600">
                                    {contributingConditions}
                                </p>
                            </div>
                        </div>
                    </section>

                    {/* NEXT ACTIONS */}
                    <section className="rounded-2xl border border-blue-200 bg-blue-50/70 p-5">
                        <div className="mb-4 flex items-center gap-3">
                            <div className="rounded-xl bg-blue-100 p-2.5 text-sky-700">
                                <TrendingUp size={24} />
                            </div>

                            <h2 className="text-lg font-bold text-[#123955]">
                                Next actions
                            </h2>
                        </div>

                        <div>
                            <p className="text-sm font-bold text-slate-900">
                                Corrective Action
                            </p>

                            <p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-600">
                                {valueOr(incident.corrective_action)}
                            </p>
                        </div>

                        <div className="my-5 border-t border-blue-200" />

                        <div>
                            <p className="text-sm font-bold text-slate-900">
                                Preventive Action
                            </p>

                            <p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-600">
                                {valueOr(incident.preventive_action)}
                            </p>
                        </div>

                        {details?.closure_justification && (
                            <>
                                <div className="my-5 border-t border-blue-200" />

                                <p className="text-sm font-bold text-slate-900">
                                    Closure Justification
                                </p>

                                <p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-600">
                                    {details.closure_justification}
                                </p>
                            </>
                        )}
                    </section>
                </section>

                {/* FOOTER */}
                {/* <footer className="flex flex-col justify-between gap-2 border-t border-slate-200 pt-4 text-xs text-slate-500 sm:flex-row sm:items-center">
                    <p>
                        Incident report generated from the recorded incident data.
                    </p>

                    <p>
                        Reference: {valueOr(incident.reference_code)}
                    </p>
                </footer> */}
            </div>
        </main>
    );
}
