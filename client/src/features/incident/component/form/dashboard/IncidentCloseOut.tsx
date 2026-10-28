
import type { ReactNode } from "react";
import {
    AlertTriangle,
    CheckCircle2,
    FileSearch,
    ClipboardCheck,
    ShieldCheck,
    Wrench,
    Search,
    BookOpen,
    FileText,
    Camera,
    Activity,
    Users,
    LockKeyhole,
    Settings
} from "lucide-react";

import type { Incident } from "./IncidentOverview";

type CloseOutDetails = NonNullable<Incident["details"]> & {
    direct_cause?: string | null;
    contributing_conditions?: string | null;
    immediate_correction?: string | null;
    ongoing_dangers?: string | null;
    evidence_items?: unknown;
    event_chronology?: string | null;
    operating_conditions?: string | null;
    vdr_cctv_recording_window?: string | null;
    rca_method?: string | null;
    capa_actions?: unknown;
    pms_work_order_references?: string | null;
    purchase_requisition_references?: string | null;
    master_approval?: string | null;
    safety_officer_approval?: string | null;
    vessel_manager_approval?: string | null;
    marine_manager_approval?: string | null;
    marine_standards_approval?: string | null;
    action_effectiveness_status?: string | null;
    fleet_learning_status?: string | null;
    closure_justification?: string | null;
    fleet_bulletin_lms_training_reference?: string | null;
};

type CloseOutIncident = Omit<Incident, "details"> & {
    details?: CloseOutDetails | null;
    visible_to_ship_only?: boolean | null;
    lesson_learned?: string | null;
};

interface Props {
    incident: CloseOutIncident;
}

const display = (
    value: unknown,
    fallback = "Not supplied"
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

const parseItems = (value: unknown): unknown[] => {
    if (value === null || value === undefined || value === "") {
        return [];
    }

    let parsed = value;

    if (typeof parsed === "string") {
        try {
            parsed = JSON.parse(parsed);
        } catch {
            return typeof parsed === "string" && parsed.trim()
                ? [parsed.trim()]
                : [];
        }
    }

    if (Array.isArray(parsed)) return parsed;

    if (typeof parsed === "object") {
        const obj = parsed as Record<string, unknown>;

        if (Array.isArray(obj.items)) return obj.items;
        if (Array.isArray(obj.actions)) return obj.actions;
        if (Array.isArray(obj.files)) return obj.files;

        return [parsed];
    }

    return [];
};

const formatDate = (value?: string | null): string => {
    if (!value) return "Not supplied";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "Not supplied";

    return new Intl.DateTimeFormat("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    }).format(date);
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
            className={`min-w-0 rounded-2xl border border-[#dce7ef] bg-white p-4 sm:p-5 ${className}`}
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

function GateCard({
    number,
    title,
    description,
    status,
}: {
    number: number;
    title: string;
    description: string;
    status: string;
}) {
    return (
        <article className="min-w-0 rounded-xl border border-slate-200 bg-slate-50 p-3">
            <p className="text-[10px] font-bold uppercase tracking-wide text-teal-700">
                Gate {number}
            </p>

            <h3 className="mt-1 text-sm font-bold text-[#183752]">
                {title}
            </h3>

            <p className="mt-2 text-xs leading-5 text-slate-600">
                {description}
            </p>

            <span className="mt-3 inline-block max-w-full break-words rounded-md bg-orange-100 px-2 py-1 text-[10px] font-semibold text-orange-800">
                {status}
            </span>
        </article>
    );
}

function EvidenceCard({
    number,
    title,
    description,
    icon,
    tone = "blue",
}: {
    number: string;
    title: string;
    description: string;
    icon: ReactNode;
    tone?: "blue" | "teal" | "orange";
}) {
    const tones = {
        blue: "border-blue-100 bg-blue-50/50",
        teal: "border-teal-100 bg-teal-50/50",
        orange: "border-orange-100 bg-orange-50/50",
    };

    const iconTones = {
        blue: "text-blue-700",
        teal: "text-teal-700",
        orange: "text-orange-700",
    };

    return (
        <article className={`min-w-0 rounded-xl border p-3 ${tones[tone]}`}>
            <div className="flex items-start gap-2">
                <span className={`text-xl font-light ${iconTones[tone]}`}>
                    {number}
                </span>

                <div className={`mt-1 ${iconTones[tone]}`}>
                    {icon}
                </div>
            </div>

            <h3 className="mt-2 text-sm font-bold text-[#183752]">
                {title}
            </h3>

            <p className="mt-1 break-words text-xs leading-5 text-slate-600">
                {description}
            </p>
        </article>
    );
}

function StatusRow({
    label,
    value,
    emphasize = false,
}: {
    label: string;
    value: string;
    emphasize?: boolean;
}) {
    return (
        <div className="grid grid-cols-[minmax(105px,0.8fr)_minmax(0,1.6fr)] items-start gap-3 py-2">
            <p className="text-[10px] font-bold uppercase tracking-wide text-slate-500">
                {label}
            </p>

            <p
                className={`break-words text-sm ${emphasize
                    ? "rounded-md bg-sky-50 px-2 py-1 font-semibold text-sky-800"
                    : "text-slate-700"
                    }`}
            >
                {value}
            </p>
        </div>
    );
}

export default function IncidentCloseOut({ incident }: Props) {
    const details = incident.details;

    const evidenceItems = parseItems(details?.evidence_items);
    //const capaActions = parseItems(details?.capa_actions);

    const hasImmediateAction =
        hasValue(incident.immediate_action) ||
        hasValue(details?.immediate_correction);

    const hasRepairReferences =
        hasValue(details?.pms_work_order_references) ||
        hasValue(details?.purchase_requisition_references);

    const hasCauseStatement = hasValue(incident.root_cause);
    const hasPreventiveAction = hasValue(incident.preventive_action);

    const status = display(incident.status, "Unknown")
        .replaceAll("_", " ");

    const caseVisibility =
        typeof incident.visible_to_ship_only === "boolean"
            ? incident.visible_to_ship_only
                ? "Ship-only (Yes)"
                : 'Not ship-only ("No")'
            : "Not supplied";

    const approvals = [
        ["Master", details?.master_approval],
        ["Safety officer", details?.safety_officer_approval],
        ["Vessel manager", details?.vessel_manager_approval],
        ["Marine manager", details?.marine_manager_approval],
        ["Marine standards", details?.marine_standards_approval],
    ] as const;

    const approvalsRecorded = approvals.filter(
        ([, value]) => hasValue(value)
    ).length;

    const closureRecommendation =
        incident.closed_at
            ? "A closure date is recorded. Verify repair evidence, cause confirmation, required approvals, and preventive-action effectiveness before accepting final closure."
            : "Keep the case open until repair/testing evidence is reviewed, the cause is sufficiently established, and preventive measures are assigned and verified.";

    return (
        <main className="min-h-screen bg-[#f6f9fc] px-4 py-6 text-slate-900 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-[1500px] space-y-4">

                {/* HEADER */}
                <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div>
                        <p className="text-xs font-bold uppercase tracking-[0.2em] text-teal-700">
                            08 / Management Close-out
                        </p>

                        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[#102c48] sm:text-3xl">
                            What is needed to close this incident?
                        </h1>

                        <p className="mt-2 text-sm leading-6 text-slate-500">
                            Define release criteria and close-out evidence before
                            declaring the case resolved.
                        </p>
                    </div>

                    <div className="flex items-start gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2">
                        <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-sky-500" />

                        <p className="text-xs font-semibold text-slate-600">
                            Current source status: {status}
                        </p>
                    </div>
                </header>

                <section className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[1.3fr_0.9fr]">

                    {/* LEFT COLUMN */}
                    <div className="min-w-0 space-y-4">

                        {/* FOUR APPROVAL GATES */}
                        <Panel
                            title="Four approval gates"
                            subtitle="Requirements to verify before close-out. These are not independent database status fields."
                            icon={<ShieldCheck size={23} />}
                        >
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                                <GateCard
                                    number={1}
                                    title="Area made safe"
                                    description={
                                        hasImmediateAction
                                            ? "Immediate response recorded. Confirm the area is safe and hazards have been reassessed."
                                            : "Record containment and verify that the area is safe."
                                    }
                                    status="Verification required"
                                />

                                <GateCard
                                    number={2}
                                    title="Repair proved"
                                    description={
                                        hasRepairReferences
                                            ? "Maintenance or purchase references recorded. Review repair and test evidence."
                                            : "Repair references and test results are not established."
                                    }
                                    status="Test result not supplied"
                                />

                                <GateCard
                                    number={3}
                                    title="Cause established"
                                    description={
                                        hasCauseStatement
                                            ? "A root-cause statement exists; independent confirmation is not tracked."
                                            : "A root-cause statement has not been recorded."
                                    }
                                    status="Confirmation required"
                                />

                                <GateCard
                                    number={4}
                                    title="Prevention assigned"
                                    description={
                                        hasPreventiveAction
                                            ? "Preventive action recorded. Confirm assignment and effectiveness."
                                            : "No preventive action description recorded."
                                    }
                                    status="Assignment not verified"
                                />
                            </div>
                        </Panel>

                        {/* EVIDENCE PACK */}
                        <Panel
                            title="Investigation evidence pack"
                            subtitle="Evidence references available in the existing incident record."
                            icon={<FileSearch size={23} />}
                        >
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                                <EvidenceCard
                                    number="01"
                                    title="As-found evidence"
                                    description={
                                        evidenceItems.length > 0
                                            ? `${evidenceItems.length} evidence item(s) recorded. Check whether as-found photos are included.`
                                            : "No evidence items recorded."
                                    }
                                    icon={<Camera size={18} />}
                                    tone="teal"
                                />

                                <EvidenceCard
                                    number="02"
                                    title="Machine / event data"
                                    description={
                                        hasValue(details?.vdr_cctv_recording_window) ||
                                            hasValue(details?.operating_conditions)
                                            ? "Operating conditions or VDR/CCTV recording information is available."
                                            : "Machine readings and recording references not supplied."
                                    }
                                    icon={<Activity size={18} />}
                                />

                                <EvidenceCard
                                    number="03"
                                    title="Maintenance trail"
                                    description={
                                        hasValue(details?.pms_work_order_references)
                                            ? display(details?.pms_work_order_references)
                                            : "No PMS work-order reference recorded."
                                    }
                                    icon={<Wrench size={18} />}
                                    tone="orange"
                                />

                                <EvidenceCard
                                    number="04"
                                    title="Test documentation"
                                    description="No dedicated test-result field was identified in the supplied schema. Check evidence items and work records."
                                    icon={<ClipboardCheck size={18} />}
                                />

                                <EvidenceCard
                                    number="05"
                                    title="Root-cause review"
                                    description={
                                        hasCauseStatement
                                            ? `Recorded cause: ${incident.root_cause}. Confirmation still needs to be established.`
                                            : "Root cause and supporting findings not recorded."
                                    }
                                    icon={<Search size={18} />}
                                    tone="teal"
                                />

                                <EvidenceCard
                                    number="06"
                                    title="Approvals / sign-off"
                                    description={`${approvalsRecorded} of ${approvals.length} approval fields contain a value. This does not establish valid final sign-off.`}
                                    icon={<Users size={18} />}
                                />
                            </div>
                        </Panel>

                        {/* LESSON LEARNED */}
                        <section className="rounded-xl border border-teal-200 bg-teal-50/70 p-4">
                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                <div>
                                    <div className="flex items-center gap-2">
                                        <BookOpen size={17} className="text-teal-700" />

                                        <p className="text-[10px] font-bold uppercase tracking-wide text-teal-800">
                                            Lesson learned · source
                                        </p>
                                    </div>

                                    <p className="mt-2 text-sm leading-5 text-slate-700">
                                        {display(incident.lesson_learned)}
                                    </p>
                                </div>

                                <div>
                                    <div className="flex items-center gap-2">
                                        <ShieldCheck size={17} className="text-teal-700" />

                                        <p className="text-[10px] font-bold uppercase tracking-wide text-teal-800">
                                            Learning loop
                                        </p>
                                    </div>

                                    <p className="mt-2 text-sm leading-5 text-slate-700">
                                        {display(details?.fleet_learning_status)}
                                    </p>

                                    {hasValue(details?.fleet_bulletin_lms_training_reference) && (
                                        <p className="mt-2 break-words text-xs text-slate-600">
                                            Training / bulletin reference:{" "}
                                            {details?.fleet_bulletin_lms_training_reference}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </section>
                    </div>

                    {/* RIGHT COLUMN */}
                    <div className="space-y-4">

                        {/* CLOSE-OUT STATUS */}
                        <Panel
                            title="Close-out status"
                            subtitle="Current status from recorded fields."
                            icon={<FileText size={23} />}
                        >
                            <StatusRow
                                label="Current case"
                                value={status}
                                emphasize
                            />

                            <StatusRow
                                label="Closure date"
                                value={formatDate(incident.closed_at)}
                            />

                            <StatusRow
                                label="Confirmed cause"
                                value={
                                    hasCauseStatement
                                        ? "Cause text recorded; confirmation not tracked"
                                        : "Not supplied"
                                }
                            />

                            <StatusRow
                                label="Test result"
                                value="No dedicated test-result field identified"
                            />

                            <StatusRow
                                label="PMS update"
                                value={
                                    hasRepairReferences
                                        ? `Reference recorded; update not verified`
                                        : "Not supplied / not verified"
                                }
                            />

                            <StatusRow
                                label="Case visibility"
                                value={caseVisibility}
                            />

                            <div className="my-4 border-t border-slate-200" />

                            <div className="flex items-center gap-2">
                                <AlertTriangle size={17} className="text-orange-700" />

                                <h3 className="text-xs font-bold uppercase tracking-wide text-slate-600">
                                    Management decision required
                                </h3>
                            </div>

                            <p className="mt-2 text-sm leading-5 text-slate-600">
                                Review the evidence pack, assign any missing owners,
                                confirm the required approvals and verify that preventive
                                actions are effective.
                            </p>

                            <div className="mt-4 rounded-xl bg-[#183e58] p-4 text-white">
                                <div className="flex items-center gap-2">
                                    <LockKeyhole size={18} className="text-teal-200" />

                                    <h3 className="text-sm font-bold">
                                        Closure recommendation
                                    </h3>
                                </div>

                                <p className="mt-2 text-sm leading-5 text-slate-100">
                                    {closureRecommendation}
                                </p>

                                <p className="mt-3 text-xs leading-5 text-slate-300">
                                    This is a recommendation for management review, not an
                                    automated closure decision.
                                </p>
                            </div>
                        </Panel>

                        {/* APPROVAL REGISTER */}
                        <Panel
                            title="Approval register"
                            subtitle="Values from the existing approval columns."
                            icon={<CheckCircle2 size={23} />}
                        >
                            {approvals.map(([label, value]) => (
                                <StatusRow
                                    key={label}
                                    label={label}
                                    value={display(value)}
                                />
                            ))}
                        </Panel>

                        {/* MAINTENANCE / EFFECTIVENESS */}
                        <Panel
                            title="Effectiveness & references"
                            subtitle="Recorded supporting fields."
                            icon={<Settings size={23} />}
                        >
                            <StatusRow
                                label="Effectiveness"
                                value={display(details?.action_effectiveness_status)}
                            />

                            <StatusRow
                                label="PMS work order"
                                value={display(details?.pms_work_order_references)}
                            />

                            <StatusRow
                                label="Purchase reference"
                                value={display(details?.purchase_requisition_references)}
                            />

                            <StatusRow
                                label="Closure justification"
                                value={display(details?.closure_justification)}
                            />
                        </Panel>
                    </div>
                </section>

                {/* FOOTER */}
                {/* <footer className="flex flex-col justify-between gap-2 border-t border-slate-200 pt-4 text-xs leading-5 text-slate-500 sm:flex-row">
                    <p>
                        Close-out gates reflect required review steps, not independently
                        stored gate statuses.
                    </p>

                    <p>
                        Reference: {display(incident.reference_code)}
                    </p>
                </footer> */}
            </div>
        </main>
    );
}
