
import type { ReactNode } from "react";
import {
    MapPin,
    Settings,
    FileText,
    GitBranch,
    AlertTriangle,
    ShieldAlert,
    Wrench,
    Paperclip,
    Bell,
    ClipboardList,
    Clock3,
    //Tag,
    CalendarDays,
} from "lucide-react";

import type { Incident } from "./IncidentOverview";

type ExtendedDetails = NonNullable<Incident["details"]> & {
    incident_categories?: unknown;
    event_chronology?: string | null;
    event_utc_offset?: string | null;
    operating_conditions?: string | null;
    incident_categories_json?: unknown;
    actual_impacts?: unknown;
    potential_impacts?: unknown;
    actual_effects_description?: string | null;
    credible_worst_outcome?: string | null;
    ongoing_dangers?: string | null;
    immediate_correction?: string | null;
    notifications?: unknown;
    evidence_items?: unknown;
    capa_actions?: unknown;
    contributing_conditions?: string | null;
    fleet_bulletin_lms_training_reference?: string | null;
};

type SiteIncident = Omit<Incident, "details"> & {
    details?: ExtendedDetails | null;
};

interface Props {
    incident: SiteIncident;
}

const textValue = (
    value: unknown,
    fallback = "Not specified"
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

const formatDate = (value?: string | null) => {
    if (!value) return "Date not recorded";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "Date not recorded";

    return new Intl.DateTimeFormat("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    }).format(date);
};

const toItems = (value: unknown): string[] => {
    if (value === null || value === undefined || value === "") {
        return [];
    }

    let parsed = value;

    // Support JSONB values that an API may serialize as strings.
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
                    record.impact ??
                    record.category ??
                    record.value;

                if (typeof candidate === "string" ||
                    typeof candidate === "number") {
                    return String(candidate).trim();
                }

                return "";
            }

            return "";
        })
        .filter(Boolean);
};

const countRecords = (value: unknown): number => {
    if (value === null || value === undefined || value === "") return 0;

    if (typeof value === "string") {
        try {
            return countRecords(JSON.parse(value));
        } catch {
            return value.trim() ? 1 : 0;
        }
    }

    if (Array.isArray(value)) return value.length;

    if (typeof value === "object") {
        return Object.keys(value as object).length;
    }

    return 0;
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

function InfoRow({
    label,
    children,
}: {
    label: string;
    children: ReactNode;
}) {
    return (
        <div className="grid grid-cols-1 gap-1 border-b border-slate-100 px-3 py-2.5 sm:grid-cols-[145px_minmax(0,1fr)] sm:gap-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                {label}
            </p>

            <div className="min-w-0 break-words text-sm leading-5 text-[#203d59]">
                {children}
            </div>
        </div>
    );
}

function InfoCard({
    label,
    value,
    icon,
    tone = "blue",
    subtitle,
}: {
    label: string;
    value: string;
    icon: ReactNode;
    tone?: "teal" | "blue";
    subtitle?: string;
}) {
    return (
        <div
            className={`min-w-0 rounded-xl border p-3 sm:p-4 ${tone === "teal"
                ? "border-teal-100 bg-teal-50/70"
                : "border-blue-100 bg-blue-50/70"
                }`}
        >
            <div className="flex items-start gap-3">
                <div
                    className={`shrink-0 rounded-full bg-white/80 p-2 ${tone === "teal" ? "text-teal-600" : "text-blue-600"
                        }`}
                >
                    {icon}
                </div>

                <div className="min-w-0">
                    <p
                        className={`text-[11px] font-bold uppercase tracking-wide ${tone === "teal" ? "text-teal-700" : "text-blue-700"
                            }`}
                    >
                        {label}
                    </p>

                    <p className="mt-1 break-words text-sm font-bold text-[#102c48] sm:text-base">
                        {value}
                    </p>

                    {subtitle && (
                        <p className="mt-1 break-words text-xs leading-5 text-slate-600">
                            {subtitle}
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
}

function DataList({
    items,
    emptyMessage,
}: {
    items: string[];
    emptyMessage: string;
}) {
    if (items.length === 0) {
        return (
            <p className="text-sm text-slate-500">{emptyMessage}</p>
        );
    }

    return (
        <ul className="space-y-2">
            {items.map((item, index) => (
                <li
                    key={`${item}-${index}`}
                    className="flex items-start gap-2 text-sm leading-5 text-[#203d59]"
                >
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-sky-500" />
                    <span className="break-words">{item}</span>
                </li>
            ))}
        </ul>
    );
}

function RecordCount({
    label,
    count,
    icon,
    tone,
}: {
    label: string;
    count: number;
    icon: ReactNode;
    tone: "teal" | "orange" | "blue";
}) {
    const colorClasses = {
        teal: "bg-teal-50 text-teal-700",
        orange: "bg-orange-50 text-orange-700",
        blue: "bg-blue-50 text-blue-700",
    };

    return (
        <div className="flex min-w-0 items-center gap-3 rounded-xl border border-slate-100 bg-white p-3">
            <div className={`shrink-0 rounded-full p-2 ${colorClasses[tone]}`}>
                {icon}
            </div>

            <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    {label}
                </p>

                <p className="mt-1 text-sm font-bold text-[#102c48]">
                    {count > 0
                        ? `${count} ${count === 1 ? "record" : "records"}`
                        : "None recorded"}
                </p>
            </div>
        </div>
    );
}

export default function IncidentSiteConsequences({
    incident,
}: Props) {
    const details = incident.details;

    const incidentCategories = toItems(details?.incident_categories);
    const actualImpacts = toItems(details?.actual_impacts);
    const potentialImpacts = toItems(details?.potential_impacts);

    const incidentDate = formatDate(
        incident.occurred_at || incident.reported_at
    );

    const recordedEvent = textValue(
        incident.title,
        textValue(incident.incident_type, "Incident details unavailable")
    );

    const immediateAction =
        incident.immediate_action || details?.immediate_correction;

    const evidenceCount = countRecords(details?.evidence_items);
    const notificationCount = countRecords(details?.notifications);
    const capaCount = countRecords(details?.capa_actions);

    return (
        <main className="min-h-screen bg-[#f6f9fc] px-4 py-6 text-slate-900 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-[1500px] space-y-4">

                {/* HEADER */}
                <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div>
                        <p className="text-xs font-bold uppercase tracking-[0.2em] text-teal-600">
                            03 / Site &amp; Consequence Mapping
                        </p>

                        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#102c48] sm:text-4xl">
                            Where the incident occurred
                        </h1>

                        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-500 sm:text-base">
                            Recorded location, affected equipment and potential
                            consequences based on incident details.
                        </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-3 rounded-xl border border-[#dce8f2] bg-white p-3">
                        <div className="rounded-full bg-teal-50 p-2 text-teal-600">
                            <CalendarDays size={23} />
                        </div>

                        <div>
                            <p className="text-sm font-bold uppercase text-[#102c48]">
                                {incidentDate}
                            </p>

                            <p className="mt-1 text-xs text-slate-500">
                                Incident date
                            </p>
                        </div>
                    </div>
                </header>

                {/* MAIN TWO-COLUMN LAYOUT */}
                <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[1.03fr_0.97fr]">

                    {/* LEFT COLUMN */}
                    <div className="min-w-0 space-y-3">

                        {/* LOCATION & ASSET */}
                        <Panel
                            title="Location & affected asset"
                            subtitle="Information from the incident record. Fields may be empty if not provided."
                            icon={<MapPin size={24} />}
                        >
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                <InfoCard
                                    label="Location on ship"
                                    value={textValue(incident.location_on_ship)}
                                    subtitle={
                                        details?.vessel_name_snapshot
                                            ? `Vessel: ${details.vessel_name_snapshot}`
                                            : "Vessel name not specified"
                                    }
                                    icon={<MapPin size={22} />}
                                    tone="teal"
                                />

                                <InfoCard
                                    label="Affected asset"
                                    value={textValue(details?.asset_identifier)}
                                    subtitle={
                                        details?.flag_or_managing_company
                                            ? `Flag / company: ${details.flag_or_managing_company}`
                                            : "Asset details from incident record"
                                    }
                                    icon={<Settings size={22} />}
                                    tone="blue"
                                />
                            </div>
                        </Panel>

                        {/* INCIDENT SUMMARY */}
                        <Panel
                            title="Incident summary"
                            subtitle="Key details from the incident record."
                            icon={<FileText size={24} />}
                        >
                            <div className="overflow-hidden rounded-xl border border-slate-200">
                                <InfoRow label="Incident type">
                                    {textValue(incident.incident_type)}
                                </InfoRow>

                                <InfoRow label="Title">
                                    {textValue(incident.title)}
                                </InfoRow>

                                <InfoRow label="Description">
                                    <p className="whitespace-pre-line">
                                        {textValue(incident.description)}
                                    </p>
                                </InfoRow>

                                <InfoRow label="Incident categories">
                                    {incidentCategories.length > 0 ? (
                                        <div className="flex flex-wrap gap-2">
                                            {incidentCategories.map((category, index) => (
                                                <span
                                                    key={`${category}-${index}`}
                                                    className="rounded-lg border border-sky-100 bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-800"
                                                >
                                                    {category}
                                                </span>
                                            ))}
                                        </div>
                                    ) : (
                                        "Not specified"
                                    )}
                                </InfoRow>

                                <InfoRow label="Event UTC offset">
                                    {textValue(details?.event_utc_offset)}
                                </InfoRow>

                                <InfoRow label="Event chronology">
                                    {hasChronology(details?.event_chronology) ? (
                                        <p className="whitespace-pre-line">
                                            {details?.event_chronology}
                                        </p>
                                    ) : (
                                        "No event chronology recorded."
                                    )}
                                </InfoRow>
                            </div>
                        </Panel>

                        {/* SUPPORTING INFORMATION */}
                        <Panel
                            title="Supporting information"
                            subtitle="Additional context available in the incident record."
                            icon={<Paperclip size={24} />}
                        >
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                                <RecordCount
                                    label="Evidence items"
                                    count={evidenceCount}
                                    icon={<FileText size={21} />}
                                    tone="teal"
                                />

                                <RecordCount
                                    label="Notifications"
                                    count={notificationCount}
                                    icon={<Bell size={21} />}
                                    tone="orange"
                                />

                                <RecordCount
                                    label="CAPA actions"
                                    count={capaCount}
                                    icon={<ClipboardList size={21} />}
                                    tone="blue"
                                />
                            </div>
                        </Panel>
                    </div>

                    {/* RIGHT COLUMN */}
                    <div className="min-w-0 space-y-3">

                        {/* CONSEQUENCE PATHWAY */}
                        <Panel
                            title="Operational consequence pathway"
                            subtitle="From the recorded event to potential consequences. Based on available information."
                            icon={<GitBranch size={24} />}
                        >
                            <div className="space-y-2">
                                <div className="rounded-xl border border-teal-100 bg-teal-50/70 p-4">
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="min-w-0">
                                            <p className="text-[11px] font-bold uppercase tracking-wide text-teal-700">
                                                Recorded incident
                                            </p>

                                            <p className="mt-1 break-words font-bold text-[#102c48]">
                                                {recordedEvent}
                                            </p>

                                            <p className="mt-1 text-sm leading-5 text-slate-600">
                                                {textValue(
                                                    incident.description,
                                                    "No incident description recorded."
                                                )}
                                            </p>
                                        </div>

                                        <span className="shrink-0 rounded-full bg-teal-100 px-3 py-1 text-xs font-semibold text-teal-800">
                                            {textValue(incident.status, "Unknown")}
                                        </span>
                                    </div>
                                </div>

                                <div className="flex justify-center">
                                    <span className="text-xl text-sky-600">↓</span>
                                </div>

                                <div className="rounded-xl border border-blue-100 bg-blue-50/70 p-4">
                                    <p className="text-[11px] font-bold uppercase tracking-wide text-blue-700">
                                        Actual impacts recorded
                                    </p>

                                    <div className="mt-2">
                                        <DataList
                                            items={actualImpacts}
                                            emptyMessage="No actual impacts recorded."
                                        />
                                    </div>

                                    {details?.actual_effects_description && (
                                        <p className="mt-3 border-t border-blue-100 pt-3 text-sm leading-5 text-slate-600">
                                            {details.actual_effects_description}
                                        </p>
                                    )}
                                </div>

                                <div className="flex justify-center">
                                    <span className="text-xl text-sky-600">↓</span>
                                </div>

                                <div className="rounded-xl border border-orange-100 bg-orange-50/70 p-4">
                                    <p className="text-[11px] font-bold uppercase tracking-wide text-orange-700">
                                        Potential impacts
                                    </p>

                                    <div className="mt-2">
                                        <DataList
                                            items={potentialImpacts}
                                            emptyMessage="No potential impacts recorded."
                                        />
                                    </div>

                                    <div className="mt-3 border-t border-orange-100 pt-3">
                                        <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                                            Credible worst outcome
                                        </p>

                                        <p className="mt-1 whitespace-pre-line text-sm leading-5 text-slate-700">
                                            {textValue(details?.credible_worst_outcome)}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </Panel>

                        {/* RISK & RECOVERY */}
                        <Panel
                            title="Risk & recovery"
                            subtitle="Recorded investigation details and response actions."
                            icon={<ShieldAlert size={24} />}
                        >
                            <div className="space-y-4">

                                <div>
                                    <div className="mb-3 flex items-center gap-2 text-orange-700">
                                        <AlertTriangle size={21} />

                                        <h3 className="font-bold">
                                            Investigation considerations
                                        </h3>
                                    </div>

                                    <div className="rounded-xl border border-orange-100 bg-orange-50/60 p-4">
                                        <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                                            Recorded root-cause assessment
                                        </p>

                                        <p className="mt-1 break-words text-sm font-semibold text-[#102c48]">
                                            {textValue(incident.root_cause)}
                                        </p>

                                        <div className="my-3 border-t border-orange-100" />

                                        <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                                            Contributing conditions
                                        </p>

                                        <p className="mt-1 whitespace-pre-line text-sm leading-5 text-slate-700">
                                            {textValue(details?.contributing_conditions)}
                                        </p>

                                        <p className="mt-3 text-xs leading-5 text-slate-500">
                                            Recorded statements are not necessarily confirmed causes.
                                        </p>
                                    </div>
                                </div>

                                <div>
                                    <div className="mb-3 flex items-center gap-2 text-teal-700">
                                        <Wrench size={21} />

                                        <h3 className="font-bold">
                                            Response and recovery actions
                                        </h3>
                                    </div>

                                    <div className="space-y-2">
                                        <ActionRow
                                            label="Immediate action"
                                            value={immediateAction}
                                            tone="teal"
                                        />

                                        <ActionRow
                                            label="Corrective action"
                                            value={incident.corrective_action}
                                            tone="blue"
                                        />

                                        <ActionRow
                                            label="Preventive action"
                                            value={incident.preventive_action}
                                            tone="violet"
                                        />
                                    </div>
                                </div>

                                {details?.ongoing_dangers && (
                                    <div className="rounded-xl border border-orange-100 bg-orange-50 p-3">
                                        <p className="text-xs font-bold uppercase tracking-wide text-orange-800">
                                            Ongoing dangers
                                        </p>

                                        <p className="mt-1 whitespace-pre-line text-sm leading-5 text-slate-700">
                                            {details.ongoing_dangers}
                                        </p>
                                    </div>
                                )}

                                {details?.operating_conditions && (
                                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                                        <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                                            Operating conditions
                                        </p>

                                        <p className="mt-1 whitespace-pre-line text-sm leading-5 text-slate-700">
                                            {details.operating_conditions}
                                        </p>
                                    </div>
                                )}
                            </div>
                        </Panel>
                    </div>
                </div>

                {/* FOOTER */}
                {/* <footer className="flex flex-col justify-between gap-2 border-t border-slate-200 pt-4 text-xs text-slate-500 sm:flex-row">
                    <p>
                        This section is generated from the available incident record.
                    </p>

                    <p>
                        Reference: {textValue(incident.reference_code)}
                    </p>
                </footer> */}
            </div>
        </main>
    );
}

function hasChronology(value?: string | null): boolean {
    return Boolean(value?.trim());
}

function ActionRow({
    label,
    value,
    tone,
}: {
    label: string;
    value?: string | null;
    tone: "teal" | "blue" | "violet";
}) {
    const tones = {
        teal: "bg-teal-50 border-teal-100",
        blue: "bg-blue-50 border-blue-100",
        violet: "bg-violet-50 border-violet-100",
    };

    return (
        <div
            className={`grid grid-cols-1 overflow-hidden rounded-lg border sm:grid-cols-[145px_minmax(0,1fr)] ${tones[tone]}`}
        >
            <div className="flex items-center gap-2 p-3">
                <Clock3 size={15} className="shrink-0 text-slate-500" />

                <p className="text-xs font-bold uppercase tracking-wide text-slate-600">
                    {label}
                </p>
            </div>

            <p className="border-t border-white/80 p-3 text-sm leading-5 text-[#203d59] sm:border-l sm:border-t-0">
                {textValue(value)}
            </p>
        </div>
    );
}
