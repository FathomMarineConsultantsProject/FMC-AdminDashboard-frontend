
import type { ReactNode } from "react";
import {
    AlertTriangle,
    ClipboardCheck,
    ShieldCheck,
    Wrench,
    Search,
    Users,
    //FileSearch,
    CheckCircle2,
    GitBranch,
    ClipboardList,
    //Settings,
} from "lucide-react";

import type { Incident } from "./IncidentOverview";

type ActionRecord = {
    action_id?: string | number;
    action_code?: string;
    code?: string;
    action_type?: string;
    title?: string;
    description?: string;
    action?: string;
    action_evidence_needed?: string;
    owner?: string;
    proposed_owner?: string;
    assigned_to?: string | number;
    assigned_to_name?: string;
    status?: string;
    completion_gate?: string;
    due_at?: string;
    completion_evidence?: unknown;
    verified_at?: string;
};

type ActionDetails = NonNullable<Incident["details"]> & {
    immediate_correction?: string | null;
    investigation_leads?: string | null;
    capa_actions?: unknown;
    evidence_items?: unknown;
    pms_work_order_references?: string | null;
    purchase_requisition_references?: string | null;
    fleet_bulletin_lms_training_reference?: string | null;
    master_approval?: string | null;
    safety_officer_approval?: string | null;
    vessel_manager_approval?: string | null;
    marine_manager_approval?: string | null;
    marine_standards_approval?: string | null;
    action_effectiveness_status?: string | null;
    fleet_learning_status?: string | null;
    closure_justification?: string | null;
    direct_cause?: string | null;
    contributing_conditions?: string | null;
};

type ActionIncident = Omit<Incident, "details"> & {
    details?: ActionDetails | null;
};

interface Props {
    incident: ActionIncident;
}

const display = (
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

const hasValue = (value: unknown): boolean => {
    if (value === null || value === undefined) return false;
    if (typeof value === "string") return value.trim().length > 0;
    if (Array.isArray(value)) return value.length > 0;

    if (typeof value === "object") {
        return Object.keys(value as object).length > 0;
    }

    return true;
};

function parseActions(value: unknown): ActionRecord[] {
    if (value === null || value === undefined || value === "") {
        return [];
    }

    let parsed = value;

    if (typeof parsed === "string") {
        try {
            parsed = JSON.parse(parsed);
        } catch {
            // Support legacy CAPA data stored as plain text.
            return parsed.trim()
                ? [{ description: parsed.trim() }]
                : [];
        }
    }

    if (Array.isArray(parsed)) {
        return parsed.filter(
            (item): item is ActionRecord =>
                typeof item === "object" && item !== null
        );
    }

    if (typeof parsed === "object" && parsed !== null) {
        const record = parsed as Record<string, unknown>;

        if (Array.isArray(record.actions)) {
            return record.actions.filter(
                (item): item is ActionRecord =>
                    typeof item === "object" && item !== null
            );
        }

        if (Array.isArray(record.items)) {
            return record.items.filter(
                (item): item is ActionRecord =>
                    typeof item === "object" && item !== null
            );
        }

        if (
            record.description ||
            record.action ||
            record.title ||
            record.action_evidence_needed
        ) {
            return [record as ActionRecord];
        }
    }

    return [];
}

function SectionPanel({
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

function StrategyNode({
    eyebrow,
    title,
    description,
    icon,
    tone = "blue",
}: {
    eyebrow: string;
    title: string;
    description: string;
    icon: ReactNode;
    tone?: "blue" | "teal" | "orange" | "gray";
}) {
    const tones = {
        blue: "border-blue-200 bg-blue-50/80",
        teal: "border-teal-200 bg-teal-50/80",
        orange: "border-orange-200 bg-orange-50/80",
        gray: "border-slate-200 bg-slate-50",
    };

    const iconTones = {
        blue: "text-blue-700",
        teal: "text-teal-700",
        orange: "text-orange-700",
        gray: "text-slate-600",
    };

    return (
        <article
            className={`relative z-10 min-w-0 rounded-xl border p-3 ${tones[tone]}`}
        >
            <div className={`flex items-center gap-2 ${iconTones[tone]}`}>
                {icon}

                <p className="text-[10px] font-bold uppercase tracking-wide">
                    {eyebrow}
                </p>
            </div>

            <h3 className="mt-2 break-words text-sm font-bold leading-5 text-[#183752]">
                {title}
            </h3>

            <p className="mt-1 break-words text-xs leading-5 text-slate-600">
                {description}
            </p>
        </article>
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
            <p className="text-xs font-bold uppercase tracking-wide text-sky-700">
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

function ApprovalRow({
    label,
    value,
}: {
    label: string;
    value: unknown;
}) {
    const recorded = hasValue(value);

    return (
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 py-2 last:border-0">
            <span className="text-sm text-slate-600">{label}</span>

            <span
                className={`max-w-[60%] break-words text-right text-sm font-semibold ${recorded ? "text-slate-800" : "text-slate-400"
                    }`}
            >
                {display(value)}
            </span>
        </div>
    );
}

export default function IncidentMindMapActions({
    incident,
}: Props) {
    const details = incident.details;
    const capaActions = parseActions(details?.capa_actions);

    const immediateAction =
        incident.immediate_action ||
        details?.immediate_correction;

    const correctiveAction = incident.corrective_action;
    const preventiveAction = incident.preventive_action;

    const owners = capaActions
        .map((action) =>
            action.proposed_owner ??
            action.owner ??
            action.assigned_to_name
        )
        .filter(hasValue)
        .map((value) => String(value).trim());

    const distinctOwners = [...new Set(owners)];

    const rcaRecorded = hasValue(incident.root_cause);
    // const correctiveRecorded = hasValue(correctiveAction);
    // const preventiveRecorded = hasValue(preventiveAction);

    const effectiveness = details?.action_effectiveness_status;
    const fleetLearning = details?.fleet_learning_status;

    const repairEvidenceRecorded =
        hasValue(details?.pms_work_order_references) ||
        hasValue(details?.purchase_requisition_references) ||
        hasValue(details?.evidence_items);

    const approvalFields = [
        ["Master", details?.master_approval],
        ["Safety officer", details?.safety_officer_approval],
        ["Vessel manager", details?.vessel_manager_approval],
        ["Marine manager", details?.marine_manager_approval],
        ["Marine standards", details?.marine_standards_approval],
    ] as const;

    return (
        <main className="min-h-screen bg-[#f6f9fc] px-4 py-6 text-slate-900 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-[1500px] space-y-4">

                {/* HEADER */}
                <header className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                    <div>
                        <p className="text-xs font-bold uppercase tracking-[0.2em] text-teal-700">
                            07 / Mind Map Actions
                        </p>

                        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[#102c48] sm:text-3xl">
                            Mind Map · RCA, corrective action, and prevention pathway
                        </h1>

                        <p className="mt-2 text-sm leading-6 text-slate-500">
                            A visual action workflow showing how this incident should
                            progress from containment to verified closure.
                        </p>
                    </div>

                    <span className="self-start rounded-lg border border-orange-200 bg-orange-50 px-3 py-2 text-xs font-semibold text-orange-800">
                        Follow-up and verification
                    </span>
                </header>

                <section className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[1.2fr_0.95fr]">

                    {/* LEFT: ACTION MIND MAP */}
                    <SectionPanel
                        title="Incident action map"
                        subtitle="Actions and responsibilities derived from the incident record."
                        icon={<GitBranch size={24} />}
                    >
                        <div className="relative overflow-hidden rounded-xl border border-slate-100 bg-[#f7fafc] p-3 sm:p-4">

                            {/* Connectors only express workflow relationships. */}
                            <svg
                                viewBox="0 0 900 570"
                                preserveAspectRatio="none"
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-0 hidden h-full w-full md:block"
                            >
                                <g
                                    fill="none"
                                    stroke="#8eabbc"
                                    strokeWidth="2"
                                >
                                    <line x1="450" y1="285" x2="450" y2="90" />
                                    <line x1="450" y1="285" x2="150" y2="240" />
                                    <line x1="450" y1="285" x2="750" y2="240" />
                                    <line x1="450" y1="285" x2="150" y2="475" />
                                    <line x1="450" y1="285" x2="750" y2="475" />
                                </g>
                                <g fill="#0d9fa6" stroke="#ffffff" strokeWidth="2">
                                    <circle cx="450" cy="90" r="6" />
                                    <circle cx="150" cy="240" r="6" />
                                    <circle cx="750" cy="240" r="6" />
                                    <circle cx="150" cy="475" r="6" />
                                    <circle cx="750" cy="475" r="6" />
                                </g>
                            </svg>

                            <div className="relative z-10 grid grid-cols-1 gap-3 md:grid-cols-3 md:items-center">

                                {/* Top: immediate / corrective action */}
                                <StrategyNode
                                    eyebrow="Immediate / corrective action"
                                    title="Restore integrity"
                                    description={display(
                                        correctiveAction || immediateAction,
                                        "No immediate or corrective action recorded."
                                    )}
                                    icon={<Wrench size={18} />}
                                    tone="teal"
                                />

                                {/* Left: assignment and governance */}
                                <StrategyNode
                                    eyebrow="Assignment / governance"
                                    title="Investigate and assign"
                                    description={
                                        distinctOwners.length > 0
                                            ? `Recorded owner(s): ${distinctOwners.join(", ")}`
                                            : display(
                                                details?.investigation_leads,
                                                "Investigation leads and action owners not specified."
                                            )
                                    }
                                    icon={<Users size={18} />}
                                    tone="blue"
                                />

                                {/* Centre */}
                                <div className="flex min-h-36 min-w-0 flex-col items-center justify-center rounded-2xl border border-[#23465f] bg-[#183e58] p-4 text-center text-white shadow-md">
                                    <p className="text-[10px] font-semibold uppercase tracking-wider text-teal-200">
                                        {display(incident.reference_code, "Incident")}
                                    </p>

                                    <h3 className="mt-2 break-words text-lg font-bold">
                                        Control strategy
                                    </h3>

                                    <p className="mt-2 text-sm font-semibold">
                                        Contain · Repair · Prevent
                                    </p>

                                    <p className="mt-2 text-xs leading-5 text-slate-200">
                                        {display(incident.status, "Status not recorded")}
                                    </p>
                                </div>

                                {/* Right: RCA */}
                                <StrategyNode
                                    eyebrow="Confirm RCA"
                                    title="Establish the cause"
                                    description={
                                        rcaRecorded
                                            ? `Recorded hypothesis: ${incident.root_cause}`
                                            : "No root-cause statement recorded."
                                    }
                                    icon={<Search size={18} />}
                                    tone="orange"
                                />

                                {/* Bottom: repair proof */}
                                <StrategyNode
                                    eyebrow="Prove the repair"
                                    title="Test and verify"
                                    description={
                                        repairEvidenceRecorded
                                            ? "Supporting evidence or maintenance references are recorded. Verify that they prove the repair."
                                            : "Repair and test evidence references are not recorded."
                                    }
                                    icon={<ClipboardCheck size={18} />}
                                    tone="blue"
                                />

                                {/* Bottom: prevention */}
                                <StrategyNode
                                    eyebrow="Preventive action"
                                    title="Prevent recurrence"
                                    description={display(
                                        preventiveAction,
                                        "No preventive action recorded."
                                    )}
                                    icon={<ShieldCheck size={18} />}
                                    tone="teal"
                                />
                            </div>
                        </div>

                        <p className="mt-3 text-xs leading-5 text-slate-500">
                            Connector lines illustrate the follow-up workflow; they do not
                            prove that work has been completed or that the root cause is
                            confirmed.
                        </p>
                    </SectionPanel>

                    {/* RIGHT COLUMN */}
                    <div className="space-y-4">

                        {/* ACTION FLOW */}
                        <SectionPanel
                            title="Action flow"
                            subtitle="Progress through the investigation using recorded evidence."
                            icon={<ClipboardList size={23} />}
                            className="border-teal-100 bg-teal-50/30"
                        >
                            <div className="space-y-4">
                                <div className="flex items-start gap-3">
                                    <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-teal-500" />

                                    <p className="text-sm leading-5 text-slate-700">
                                        <strong>Step 1:</strong> Make safe and record containment.
                                        {" "}
                                        <span className="text-slate-500">
                                            {display(immediateAction)}
                                        </span>
                                    </p>
                                </div>

                                <div className="flex items-start gap-3">
                                    <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-orange-500" />

                                    <p className="text-sm leading-5 text-slate-700">
                                        <strong>Step 2:</strong> Prove the repair through
                                        approved testing and recorded evidence.
                                        {" "}
                                        <span className="text-slate-500">
                                            {repairEvidenceRecorded
                                                ? "References recorded; verification still required."
                                                : "Test evidence not recorded."}
                                        </span>
                                    </p>
                                </div>

                                <div className="flex items-start gap-3">
                                    <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-slate-400" />

                                    <p className="text-sm leading-5 text-slate-700">
                                        <strong>Step 3:</strong> Confirm RCA and strengthen
                                        prevention.
                                        {" "}
                                        <span className="text-slate-500">
                                            {hasValue(fleetLearning)
                                                ? `Fleet learning: ${fleetLearning}`
                                                : "Fleet learning status not recorded."}
                                        </span>
                                    </p>
                                </div>
                            </div>
                        </SectionPanel>

                        {/* CLOSE-OUT GATES */}
                        <SectionPanel
                            title="Close-out gates"
                            subtitle="Each gate requires appropriate evidence. The current schema does not store separate gate statuses."
                            icon={<CheckCircle2 size={23} />}
                        >
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                <GateCard
                                    number={1}
                                    title="Area safe"
                                    description={
                                        hasValue(immediateAction)
                                            ? "Immediate response is recorded; safety verification is still required."
                                            : "Record and verify safe containment."
                                    }
                                    status="Verification required"
                                />

                                <GateCard
                                    number={2}
                                    title="Repair proved"
                                    description={
                                        hasValue(effectiveness)
                                            ? `Effectiveness status: ${effectiveness}`
                                            : "No dedicated repair test result is available in the supplied fields."
                                    }
                                    status="Verify evidence"
                                />

                                <GateCard
                                    number={3}
                                    title="Cause established"
                                    description={
                                        rcaRecorded
                                            ? "A cause statement exists; formal confirmation is not independently tracked."
                                            : "Root cause has not been recorded."
                                    }
                                    status="Confirmation required"
                                />

                                <GateCard
                                    number={4}
                                    title="Prevention assigned"
                                    description={
                                        distinctOwners.length > 0
                                            ? `Recorded owner(s): ${distinctOwners.join(", ")}`
                                            : "No assigned action owner found in the available fields."
                                    }
                                    status={
                                        distinctOwners.length > 0
                                            ? "Review assignment"
                                            : "Owner not specified"
                                    }
                                />
                            </div>
                        </SectionPanel>

                        {/* GOVERNANCE & APPROVALS */}
                        <SectionPanel
                            title="Assignment & governance"
                            subtitle="Approval values returned by the existing incident API."
                            icon={<Users size={23} />}
                        >
                            <div>
                                {approvalFields.map(([label, value]) => (
                                    <ApprovalRow
                                        key={label}
                                        label={label}
                                        value={value}
                                    />
                                ))}
                            </div>
                        </SectionPanel>

                        {/* MANAGEMENT REMINDER */}
                        <section className="rounded-2xl border border-orange-200 bg-orange-50/70 p-4">
                            <div className="flex items-start gap-3">
                                <div className="shrink-0 rounded-xl bg-orange-100 p-2.5 text-orange-700">
                                    <AlertTriangle size={22} />
                                </div>

                                <div>
                                    <h2 className="text-sm font-bold text-orange-900">
                                        Management reminder
                                    </h2>

                                    <p className="mt-2 text-sm leading-5 text-orange-900/80">
                                        Keep the incident open until required repair evidence is
                                        reviewed, the root cause is supported by evidence, and
                                        preventive actions are assigned and recorded. Follow
                                        vessel-specific approved procedures and authorize
                                        reinstatement appropriately.
                                    </p>
                                </div>
                            </div>
                        </section>
                    </div>
                </section>

                {/* FOOTER */}
                {/* <footer className="flex flex-col justify-between gap-2 border-t border-slate-200 pt-4 text-xs leading-5 text-slate-500 sm:flex-row">
                    <p>
                        Workflow status is derived from available records. It is not a
                        substitute for formal review or approval.
                    </p>

                    <p>
                        Reference: {display(incident.reference_code)}
                    </p>
                </footer> */}
            </div>
        </main>
    );
}
