
import type { ReactNode } from "react";
import {
    AlertTriangle,
    CalendarDays,
    Clock3,
    FileText,
    List,
    Lightbulb,
} from "lucide-react";

import type { Incident } from "./IncidentOverview";

interface IncidentReconstructionProps {
    incident: Incident;
}

const formatDate = (value?: string | null): string => {
    if (!value) return "Not recorded";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "Not recorded";

    return new Intl.DateTimeFormat("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    }).format(date);
};

const formatTime = (value?: string | null): string => {
    if (!value) return "Not recorded";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "Not recorded";

    return new Intl.DateTimeFormat("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
    }).format(date);
};

// const formatDateTime = (value?: string | null): string => {
//     if (!value) return "Not recorded";

//     const date = new Date(value);

//     if (Number.isNaN(date.getTime())) return "Not recorded";

//     return new Intl.DateTimeFormat("en-GB", {
//         day: "2-digit",
//         month: "short",
//         year: "numeric",
//         hour: "2-digit",
//         minute: "2-digit",
//         hourCycle: "h23",
//     }).format(date);
// };

const hasValue = (value: unknown): boolean => {
    if (value === null || value === undefined) return false;

    if (typeof value === "string") {
        return value.trim().length > 0;
    }

    if (Array.isArray(value)) {
        return value.length > 0;
    }

    if (typeof value === "object") {
        return Object.keys(value as object).length > 0;
    }

    return true;
};

const displayValue = (
    value: unknown,
    fallback = "Not specified"
): string => {
    if (!hasValue(value)) return fallback;

    if (typeof value === "string" || typeof value === "number") {
        return String(value);
    }

    return JSON.stringify(value);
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
            className={`min-w-0 rounded-2xl border border-[#d9e6ef] bg-white p-5 ${className}`}
        >
            <div className="mb-6 flex items-start gap-3">
                <div className="shrink-0 rounded-full bg-sky-50 p-3 text-sky-600">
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

function TimelineEvent({
    index,
    label,
    timestamp,
    description,
    isRecorded,
    isLast,
}: {
    index: number;
    label: string;
    timestamp?: string | null;
    description: string;
    isRecorded: boolean;
    isLast: boolean;
}) {
    return (
        <div className="relative min-w-0 text-center">
            <p
                className={`min-h-10 text-xs font-bold uppercase tracking-wide sm:text-sm ${isRecorded ? "text-teal-700" : "text-slate-500"
                    }`}
            >
                {label}
            </p>

            <p className="mt-2 text-base font-bold text-[#173752]">
                {isRecorded ? formatTime(timestamp) : "Not recorded"}
            </p>

            <p className="mt-1 text-xs text-slate-500">
                {isRecorded ? formatDate(timestamp) : "—"}
            </p>

            <div className="relative my-4 flex h-7 items-center justify-center">
                {index > 0 && (
                    <div
                        className={`absolute right-1/2 top-1/2 h-1 w-full -translate-y-1/2 ${isRecorded ? "bg-teal-500" : "bg-slate-200"
                            }`}
                    />
                )}

                {!isLast && (
                    <div
                        className={`absolute left-1/2 top-1/2 h-1 w-full -translate-y-1/2 ${isRecorded ? "bg-teal-500" : "bg-slate-200"
                            }`}
                    />
                )}

                <span
                    className={`relative z-10 block h-6 w-6 rounded-full border-2 ${isRecorded
                            ? "border-teal-500 bg-teal-500 ring-4 ring-teal-50"
                            : "border-dashed border-sky-700 bg-white"
                        }`}
                />
            </div>

            <p className="text-sm font-bold text-[#102c48]">{label}</p>

            <p className="mt-2 break-words text-xs leading-5 text-slate-600 sm:text-sm">
                {description}
            </p>
        </div>
    );
}

export default function IncidentReconstruction({
    incident,
}: IncidentReconstructionProps) {
    const details = incident.details;

    const occurredAt = incident.occurred_at;
    const reportedAt = incident.reported_at;
    const masterNotifiedAt = details?.master_notified_at;
    const stabilizedAt = details?.stabilized_at;

    const interval = getReportingInterval(occurredAt, reportedAt);

    const events = [
        {
            label: "Leakage / Occurrence",
            timestamp: occurredAt,
            isRecorded: hasValue(occurredAt),
            description: displayValue(
                incident.description || incident.title,
                "Incident details not recorded."
            ),
        },
        {
            label: "Report",
            timestamp: reportedAt,
            isRecorded: hasValue(reportedAt),
            description: hasValue(reportedAt)
                ? "Incident report timestamp recorded."
                : "No report timestamp recorded.",
        },
        {
            label: "Master notified",
            timestamp: masterNotifiedAt,
            isRecorded: hasValue(masterNotifiedAt),
            description: hasValue(masterNotifiedAt)
                ? "Notification timestamp recorded."
                : "No timestamp recorded.",
        },
        {
            label: "Stabilized",
            timestamp: stabilizedAt,
            isRecorded: hasValue(stabilizedAt),
            description: hasValue(stabilizedAt)
                ? "Stabilization timestamp recorded."
                : "No timestamp recorded.",
        },
    ];

    const knownTimes = events.filter(
        (event) => event.isRecorded
    ).length;

    const coverage = (knownTimes / events.length) * 100;

    // Recommendations are derived from missing data.
    // They are suggestions, not stored actions or completed work.
    const recommendations: string[] = [];

    if (!hasValue(masterNotifiedAt)) {
        recommendations.push(
            "Record the master-notification time if it can be verified."
        );
    }

    if (!hasValue(stabilizedAt)) {
        recommendations.push(
            "Record the stabilization or containment time if available."
        );
    }

    if (!hasValue(details?.event_chronology)) {
        recommendations.push(
            "Document the event chronology with verified times."
        );
    }

    if (
        !hasValue(details?.actual_impacts) ||
        !hasValue(details?.potential_impacts)
    ) {
        recommendations.push(
            "Review and record actual and potential impacts."
        );
    }

    if (!hasValue(incident.root_cause)) {
        recommendations.push(
            "Record the root-cause assessment after reviewing the evidence."
        );
    } else {
        recommendations.push(
            "Verify the recorded root-cause assessment against investigation evidence."
        );
    }

    const visibleRecommendations = recommendations.slice(0, 4);

    const displayDate = occurredAt || reportedAt;

    return (
        <main className="min-h-screen bg-[#f6f9fc] px-4 py-6 text-slate-900 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-[1500px] space-y-4">

                {/* PAGE HEADER */}
                <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div>
                        <p className="text-xs font-bold uppercase tracking-[0.22em] text-teal-600">
                            02 / Time Intelligence
                        </p>

                        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#102c48] sm:text-4xl">
                            Incident reconstruction
                        </h1>

                        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-500 sm:text-base">
                            Separate known event times from untimed response actions and
                            future investigation steps.
                        </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-3 self-start rounded-xl border border-[#d9e6ef] bg-white p-3">
                        <div className="rounded-lg bg-teal-50 p-2 text-teal-600">
                            <CalendarDays size={24} />
                        </div>

                        <div>
                            <p className="text-sm font-bold uppercase text-[#102c48]">
                                {formatDate(displayDate)}
                            </p>

                            <p className="mt-1 rounded-md bg-sky-50 px-2 py-1 text-center text-xs font-semibold text-sky-800">
                                {interval === null
                                    ? "Interval unavailable"
                                    : `${interval} min elapsed`}
                            </p>
                        </div>
                    </div>
                </header>

                {/* TIMELINE + COVERAGE */}
                <section className="grid grid-cols-1 gap-4 xl:grid-cols-[1.8fr_1fr]">

                    {/* VERIFIED TIMESTAMPS */}
                    <Panel
                        title="Verified from incident record"
                        subtitle='Key timestamps available in the database. Missing timestamps are shown as "Not recorded".'
                        icon={<FileText size={25} />}
                    >
                        <div className="grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-4">
                            {events.map((event, index) => (
                                <TimelineEvent
                                    key={event.label}
                                    index={index}
                                    label={event.label}
                                    timestamp={event.timestamp}
                                    description={event.description}
                                    isRecorded={event.isRecorded}
                                    isLast={index === events.length - 1}
                                />
                            ))}
                        </div>

                        <div className="mt-7 rounded-xl bg-teal-50 px-4 py-4 text-center">
                            <div className="flex flex-wrap items-center justify-center gap-2 text-teal-700">
                                <Clock3 size={23} />

                                <span className="font-bold">
                                    {interval === null
                                        ? "REPORTING INTERVAL UNAVAILABLE"
                                        : `${interval} MINUTE${interval === 1 ? "" : "S"} REPORTING INTERVAL`}
                                </span>
                            </div>

                            <p className="mt-1 text-xs leading-5 text-slate-600">
                                {interval === null
                                    ? "A valid occurrence and report timestamp are both required."
                                    : "Calculated from the occurrence and report timestamps."}
                            </p>
                        </div>

                        {hasValue(details?.event_chronology) && (
                            <div className="mt-5 border-t border-slate-100 pt-4">
                                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                                    Recorded event chronology
                                </p>

                                <p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-700">
                                    {details?.event_chronology}
                                </p>
                            </div>
                        )}
                    </Panel>

                    {/* TIME DATA COVERAGE */}
                    <Panel
                        title="Time data coverage"
                        subtitle="Availability of the four key timestamps."
                        icon={<FileText size={25} />}
                    >
                        <div className="flex flex-col items-center gap-6 py-2 sm:flex-row sm:items-center sm:justify-center">
                            <div
                                role="img"
                                aria-label={`${knownTimes} of ${events.length} timestamps recorded`}
                                className="relative h-36 w-36 shrink-0 rounded-full"
                                style={{
                                    background: `conic-gradient(#0fa5a5 0% ${coverage}%, #dbe7f0 ${coverage}% 100%)`,
                                }}
                            >
                                <div className="absolute inset-[17px] flex flex-col items-center justify-center rounded-full bg-white">
                                    <span className="text-4xl font-extrabold text-[#102c48]">
                                        {knownTimes}
                                    </span>

                                    <span className="mt-1 text-xs text-slate-500">
                                        of {events.length} known
                                    </span>
                                </div>
                            </div>

                            <div className="w-full space-y-4">
                                {events.map((event) => (
                                    <div
                                        key={event.label}
                                        className="flex items-start gap-3 text-sm"
                                    >
                                        <span
                                            className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${event.isRecorded
                                                    ? "bg-teal-500"
                                                    : "bg-slate-400"
                                                }`}
                                        />

                                        <div className="min-w-0">
                                            <p className="text-slate-600">
                                                {event.label}:{" "}
                                                <span className="font-bold text-[#102c48]">
                                                    {event.isRecorded
                                                        ? formatTime(event.timestamp)
                                                        : "Not recorded"}
                                                </span>
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <p className="mt-5 text-xs leading-5 text-slate-500">
                            This indicator counts recorded timestamps. It is not a measure
                            of investigation completion or response performance.
                        </p>
                    </Panel>
                </section>

                {/* EVENT SEQUENCE */}
                <Panel
                    title="Event sequence — fact vs. time not recorded"
                    subtitle="The sequence is based on available incident timestamps. Untimed events are not assigned invented times."
                    icon={<List size={25} />}
                >
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
                        {events.map((event, index) => (
                            <div
                                key={event.label}
                                className={`min-w-0 rounded-xl border p-4 ${event.isRecorded
                                        ? index === 0
                                            ? "border-teal-200 bg-teal-50/70"
                                            : "border-blue-100 bg-blue-50/70"
                                        : "border-slate-200 bg-slate-50"
                                    }`}
                            >
                                <p
                                    className={`text-xs font-bold uppercase tracking-wider ${event.isRecorded
                                            ? "text-teal-700"
                                            : "text-slate-500"
                                        }`}
                                >
                                    {String(index + 1).padStart(2, "0")} ·{" "}
                                    {event.isRecorded
                                        ? formatTime(event.timestamp)
                                        : "Not recorded"}
                                </p>

                                <h3 className="mt-3 text-base font-bold text-[#102c48]">
                                    {index === 0
                                        ? displayValue(incident.incident_type || incident.title, "Incident occurred")
                                        : index === 1
                                            ? "Incident reported"
                                            : index === 2
                                                ? "Master notified"
                                                : "Stabilized / contained"}
                                </h3>

                                <p className="mt-2 whitespace-pre-line break-words text-sm leading-6 text-slate-600">
                                    {event.description}
                                </p>
                            </div>
                        ))}
                    </div>
                </Panel>

                {/* ROOT CAUSE + NEXT STEPS */}
                <section className="grid grid-cols-1 gap-4 xl:grid-cols-[1.2fr_1fr]">

                    {/* CURRENT CAUSE ASSESSMENT */}
                    <section className="rounded-2xl border border-orange-200 bg-orange-50/70 p-5 sm:p-6">
                        <div className="mb-5 flex items-start gap-3">
                            <div className="rounded-full bg-orange-100 p-3 text-orange-700">
                                <AlertTriangle size={25} />
                            </div>

                            <div>
                                <h2 className="text-lg font-bold text-orange-800">
                                    Current cause assessment
                                </h2>

                                <p className="mt-1 text-sm text-slate-600">
                                    Based on the information in the incident record.
                                </p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                            <div className="min-w-0">
                                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                                    Root cause — recorded statement
                                </p>

                                <p className="mt-2 break-words font-bold text-orange-800">
                                    {displayValue(incident.root_cause)}
                                </p>
                            </div>

                            <div className="min-w-0 border-t border-orange-200 pt-4 sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0">
                                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                                    Direct cause
                                </p>

                                <p className="mt-2 break-words text-sm text-slate-700">
                                    {displayValue(details?.direct_cause)}
                                </p>
                            </div>

                            <div className="border-t border-orange-200 pt-4 sm:col-span-2">
                                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                                    Contributing conditions
                                </p>

                                <p className="mt-2 whitespace-pre-line break-words text-sm leading-6 text-slate-700">
                                    {displayValue(details?.contributing_conditions)}
                                </p>
                            </div>
                        </div>

                        <p className="mt-5 rounded-lg bg-white/70 p-3 text-xs leading-5 text-slate-600">
                            The available fields do not independently establish whether
                            the cause is confirmed. Treat this statement as provisional
                            until investigation evidence confirms it.
                        </p>
                    </section>

                    {/* RECOMMENDED NEXT STEPS */}
                    <section className="rounded-2xl border border-teal-200 bg-teal-50/70 p-5 sm:p-6">
                        <div className="mb-5 flex items-start gap-3">
                            <div className="rounded-full bg-teal-100 p-3 text-teal-700">
                                <Lightbulb size={25} />
                            </div>

                            <div>
                                <h2 className="text-lg font-bold text-[#102c48]">
                                    Time-sensitive next move
                                </h2>

                                <p className="mt-1 text-sm text-slate-600">
                                    Suggested follow-up based on available data.
                                </p>
                            </div>
                        </div>

                        <ul className="space-y-4">
                            {visibleRecommendations.map((recommendation) => (
                                <li
                                    key={recommendation}
                                    className="flex items-start gap-3 text-sm leading-6 text-slate-700"
                                >
                                    <span className="mt-2 h-2.5 w-2.5 shrink-0 rounded-full bg-teal-500" />

                                    <span>{recommendation}</span>
                                </li>
                            ))}
                        </ul>

                        <p className="mt-5 border-t border-teal-200 pt-4 text-xs leading-5 text-slate-500">
                            Recommendations are generated for display. They do not update
                            the incident record or confirm that an action was completed.
                        </p>
                    </section>
                </section>

                {/* FOOTER */}
                {/* <footer className="flex flex-col justify-between gap-2 border-t border-slate-200 pt-4 text-xs text-slate-500 sm:flex-row">
                    <p>
                        Timestamps shown from the incident API response.
                    </p>

                    <p>
                        Reference: {displayValue(incident.reference_code)}
                    </p>
                </footer> */}
            </div>
        </main>
    );
}
