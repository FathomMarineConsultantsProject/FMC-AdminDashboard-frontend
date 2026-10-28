
import type { ReactNode } from "react";
import {
    AlertTriangle,
    ClipboardList,
    Wrench,
    ShieldCheck,
    Settings,
} from "lucide-react";

import type { Incident } from "./IncidentOverview";

type CapaRecord = {
    action_id?: string | number;
    id?: string | number;
    action_code?: string;
    code?: string;
    action_type?: string;
    type?: string;
    title?: string;
    description?: string;
    action?: string;
    action_evidence_needed?: string;
    proposed_owner?: string;
    owner?: string;
    assigned_to_name?: string;
    completion_gate?: string;
    due_at?: string;
    status?: string;
    source_status?: string;
    completion_evidence?: unknown;
    verified_at?: string;
};

type CapaDetails = NonNullable<Incident["details"]> & {
    capa_actions?: unknown;
    immediate_correction?: string | null;
    pms_work_order_references?: string | null;
    purchase_requisition_references?: string | null;
    action_effectiveness_status?: string | null;
    fleet_learning_status?: string | null;
    evidence_items?: unknown;
};

type CapaIncident = Omit<Incident, "details"> & {
    details?: CapaDetails | null;
};

type ActionRow = {
    id: string;
    category: string;
    description: string;
    owner: string;
    gate: string;
    status: string;
    source: string;
};

const text = (
    value: unknown,
    fallback = "Not specified"
): string => {
    if (value === null || value === undefined) return fallback;

    if (typeof value === "string") {
        return value.trim() || fallback;
    }

    if (typeof value === "number") {
        return String(value);
    }

    return fallback;
};

function parseCapaActions(value: unknown): CapaRecord[] {
    if (value === null || value === undefined || value === "") {
        return [];
    }

    let parsed = value;

    if (typeof parsed === "string") {
        try {
            parsed = JSON.parse(parsed);
        } catch {
            // Some installations may store a plain text action.
            return parsed.trim()
                ? [{ description: parsed.trim() }]
                : [];
        }
    }

    if (Array.isArray(parsed)) {
        return parsed.filter(
            (item): item is CapaRecord =>
                typeof item === "object" && item !== null
        );
    }

    if (typeof parsed === "object" && parsed !== null) {
        const record = parsed as Record<string, unknown>;

        // Also support a JSONB object shaped like { actions: [...] }.
        if (Array.isArray(record.actions)) {
            return record.actions.filter(
                (item): item is CapaRecord =>
                    typeof item === "object" && item !== null
            );
        }

        if (Array.isArray(record.items)) {
            return record.items.filter(
                (item): item is CapaRecord =>
                    typeof item === "object" && item !== null
            );
        }

        if (
            record.description ||
            record.action ||
            record.title ||
            record.action_evidence_needed
        ) {
            return [record as CapaRecord];
        }
    }

    return [];
}

function hasValue(value: unknown): boolean {
    if (value === null || value === undefined) return false;
    if (typeof value === "string") return value.trim().length > 0;
    if (Array.isArray(value)) return value.length > 0;
    if (typeof value === "object") {
        return Object.keys(value as object).length > 0;
    }
    return true;
}

function getActionDescription(action: CapaRecord): string {
    return text(
        action.action_evidence_needed ??
        action.description ??
        action.action ??
        action.title,
        "Action description not specified"
    );
}

function Panel({
    title,
    subtitle,
    icon,
    children,
}: {
    title: string;
    subtitle?: string;
    icon: ReactNode;
    children: ReactNode;
}) {
    return (
        <section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
            <div className="mb-4 flex items-start gap-3">
                <div className="shrink-0 rounded-xl bg-sky-50 p-2.5 text-sky-700">
                    {icon}
                </div>

                <div>
                    <h2 className="text-lg font-bold text-[#102c48]">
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

function SummaryCard({
    eyebrow,
    title,
    description,
    source,
    tone,
    icon,
}: {
    eyebrow: string;
    title: string;
    description: string;
    source: string;
    tone: "teal" | "orange" | "blue";
    icon: ReactNode;
}) {
    const styles = {
        teal: {
            card: "border-teal-200 bg-teal-50/70",
            icon: "bg-teal-100 text-teal-700",
            label: "text-teal-700",
            badge: "bg-teal-100 text-teal-800",
        },
        orange: {
            card: "border-orange-200 bg-orange-50/70",
            icon: "bg-orange-100 text-orange-700",
            label: "text-orange-700",
            badge: "bg-orange-100 text-orange-800",
        },
        blue: {
            card: "border-blue-200 bg-blue-50/70",
            icon: "bg-blue-100 text-blue-700",
            label: "text-blue-700",
            badge: "bg-blue-100 text-blue-800",
        },
    }[tone];

    return (
        <article className={`min-w-0 rounded-xl border p-4 ${styles.card}`}>
            <div className="flex items-center gap-2">
                <div className={`rounded-lg p-2 ${styles.icon}`}>
                    {icon}
                </div>

                <p className={`text-[10px] font-bold uppercase tracking-[0.15em] ${styles.label}`}>
                    {eyebrow}
                </p>
            </div>

            <h3 className="mt-3 text-base font-bold text-[#102c48]">
                {title}
            </h3>

            <p className="mt-2 whitespace-pre-line break-words text-sm leading-5 text-slate-700">
                {description}
            </p>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                <span className={`rounded-md px-2 py-1 text-[10px] font-semibold ${styles.badge}`}>
                    {source}
                </span>

                <span className="text-[10px] text-slate-500">
                    Verify completion
                </span>
            </div>
        </article>
    );
}

export default function IncidentCapaActions({
    incident,
}: {
    incident: CapaIncident;
}) {
    const details = incident.details;

    const immediateAction =
        incident.immediate_action ||
        details?.immediate_correction;

    const correctiveAction = incident.corrective_action;
    const preventiveAction = incident.preventive_action;

    const capaActions = parseCapaActions(details?.capa_actions);

    const baseRows: ActionRow[] = [
        {
            id: "IR-01",
            category: "Immediate",
            description: text(
                immediateAction,
                "No immediate action recorded"
            ),
            owner: "Not specified",
            gate: "Not specified",
            status: "Completion not established",
            source: hasValue(immediateAction)
                ? "Incident record"
                : "Not specified",
        },
        {
            id: "CR-01",
            category: "Corrective",
            description: text(
                correctiveAction,
                "No corrective action recorded"
            ),
            owner: "Not specified",
            gate: "Not specified",
            status: "Completion not established",
            source: hasValue(correctiveAction)
                ? "Incident record"
                : "Not specified",
        },
        {
            id: "PR-01",
            category: "Preventive",
            description: text(
                preventiveAction,
                "No preventive action recorded"
            ),
            owner: "Not specified",
            gate: "Not specified",
            status: "Completion not established",
            source: hasValue(preventiveAction)
                ? "Incident record"
                : "Not specified",
        },
    ];

    const capaRows: ActionRow[] = capaActions.map((action, index) => ({
        id: text(
            action.action_code ?? action.code ?? action.action_id ?? action.id,
            `CAPA-${String(index + 1).padStart(2, "0")}`
        ),
        category: text(action.action_type ?? action.type, "CAPA"),
        description: getActionDescription(action),
        owner: text(action.proposed_owner ?? action.owner ?? action.assigned_to_name),
        gate: text(action.completion_gate ?? action.due_at),
        status: text(action.status ?? action.source_status),
        source: "capa_actions JSONB",
    }));

    const allRows = [...baseRows, ...capaRows];

    const verifiedActions = capaActions.filter((action) => {
        const status = text(action.status ?? action.source_status, "")
            .toLowerCase();

        return (
            ["verified", "closed", "completed"].includes(status) &&
            (hasValue(action.completion_evidence) ||
                hasValue(action.verified_at))
        );
    }).length;

    const effectivenessStatus = text(
        details?.action_effectiveness_status,
        "Not recorded"
    );

    const fleetLearningStatus = text(
        details?.fleet_learning_status,
        "Not recorded"
    );

    const hasRecordedActions = allRows.some(
        (row) => row.source !== "Not specified"
    );

    return (
        <main className="min-h-screen bg-[#f6f9fc] px-4 py-6 text-slate-900 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-[1500px] space-y-4">

                {/* HEADER */}
                <header className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                    <div>
                        <p className="text-xs font-bold uppercase tracking-[0.2em] text-teal-700">
                            05 / Corrective &amp; Preventive Action
                        </p>

                        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#102c48] sm:text-4xl">
                            Contain · Repair · Prevent recurrence
                        </h1>

                        <p className="mt-2 text-sm leading-6 text-slate-500">
                            Action details from the incident record. Assignments and
                            completion gates appear only when recorded.
                        </p>
                    </div>

                    <div className="flex items-start gap-3 rounded-xl border border-orange-200 bg-orange-50 p-3">
                        <AlertTriangle
                            size={21}
                            className="mt-0.5 shrink-0 text-orange-700"
                        />

                        <div>
                            <p className="text-sm font-bold text-orange-800">
                                {verifiedActions > 0
                                    ? `${verifiedActions} explicitly verified CAPA action${verifiedActions === 1 ? "" : "s"}`
                                    : "Verified completion not established"}
                            </p>

                            <p className="mt-1 text-xs leading-5 text-slate-600">
                                Based on action details and evidence available in the API response.
                            </p>
                        </div>
                    </div>
                </header>

                {/* THREE ACTION CARDS */}
                <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                    <SummaryCard
                        eyebrow="Immediate response"
                        title="Contain"
                        description={text(
                            immediateAction,
                            "No immediate response recorded."
                        )}
                        source={hasValue(immediateAction) ? "From incident record" : "Not specified"}
                        tone="teal"
                        icon={<Wrench size={22} />}
                    />

                    <SummaryCard
                        eyebrow="Corrective action"
                        title="Restore integrity"
                        description={text(
                            correctiveAction,
                            "No corrective action recorded."
                        )}
                        source={hasValue(correctiveAction) ? "From incident record" : "Not specified"}
                        tone="orange"
                        icon={<Settings size={22} />}
                    />

                    <SummaryCard
                        eyebrow="Preventive action"
                        title="Prevent recurrence"
                        description={text(
                            preventiveAction,
                            "No preventive action recorded."
                        )}
                        source={hasValue(preventiveAction) ? "From incident record" : "Not specified"}
                        tone="blue"
                        icon={<ShieldCheck size={22} />}
                    />
                </section>

                {/* ACTION REGISTER */}
                <Panel
                    title="Action register"
                    subtitle="Actions taken from the incident fields and CAPA JSONB. Identifiers shown here are display labels unless stored in the source data."
                    icon={<ClipboardList size={24} />}
                >
                    <div className="overflow-x-auto rounded-xl border border-slate-200">
                        <table className="w-full min-w-[850px] border-collapse text-left text-sm">
                            <thead>
                                <tr className="bg-[#edf3f7] text-[10px] uppercase tracking-wide text-slate-600">
                                    <th className="px-3 py-3 font-bold">ID</th>
                                    <th className="px-3 py-3 font-bold">Action / Evidence needed</th>
                                    <th className="px-3 py-3 font-bold">Proposed owner</th>
                                    <th className="px-3 py-3 font-bold">Completion gate</th>
                                    <th className="px-3 py-3 font-bold">Source status</th>
                                </tr>
                            </thead>

                            <tbody>
                                {allRows.map((row, index) => (
                                    <tr
                                        key={`${row.id}-${index}`}
                                        className="border-t border-slate-200 even:bg-slate-50/80"
                                    >
                                        <td className="px-3 py-3 align-top">
                                            <span className="inline-flex rounded-md bg-slate-100 px-2 py-1 text-xs font-bold text-[#173e59]">
                                                {row.id}
                                            </span>
                                        </td>

                                        <td className="max-w-md px-3 py-3 align-top">
                                            <p className="font-semibold text-[#183752]">
                                                {row.category} action
                                            </p>

                                            <p className="mt-1 whitespace-pre-line break-words text-xs leading-5 text-slate-600">
                                                {row.description}
                                            </p>
                                        </td>

                                        <td className="px-3 py-3 align-top text-xs text-slate-600">
                                            {row.owner}
                                        </td>

                                        <td className="px-3 py-3 align-top text-xs text-slate-600">
                                            {row.gate}
                                        </td>

                                        <td className="px-3 py-3 align-top">
                                            <span
                                                className={`inline-block max-w-40 rounded-md px-2 py-1 text-[10px] font-semibold ${row.source === "Not specified"
                                                        ? "bg-slate-100 text-slate-600"
                                                        : row.status === "verified"
                                                            ? "bg-teal-100 text-teal-800"
                                                            : "bg-orange-50 text-orange-800"
                                                    }`}
                                            >
                                                {row.source === "Not specified"
                                                    ? row.source
                                                    : row.source === "Incident record"
                                                        ? row.status
                                                        : `${row.source}: ${row.status}`}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {!hasRecordedActions && (
                        <p className="mt-3 text-sm text-slate-500">
                            No action descriptions were returned for this incident.
                        </p>
                    )}

                    <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                            <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                                Action effectiveness
                            </p>

                            <p className="mt-1 break-words text-sm font-semibold text-[#183752]">
                                {effectivenessStatus}
                            </p>
                        </div>

                        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                            <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                                Fleet learning
                            </p>

                            <p className="mt-1 break-words text-sm font-semibold text-[#183752]">
                                {fleetLearningStatus}
                            </p>
                        </div>
                    </div>
                </Panel>

                {/* SAFETY CONTROL */}
                <section className="flex items-start gap-3 rounded-xl border border-orange-200 bg-orange-50 p-4">
                    <AlertTriangle
                        size={23}
                        className="mt-0.5 shrink-0 text-orange-700"
                    />

                    <div>
                        <h2 className="text-sm font-bold text-orange-900">
                            Safety control
                        </h2>

                        <p className="mt-1 text-sm leading-6 text-orange-900/80">
                            Follow vessel-specific approved procedures and risk
                            assessments. Isolation, draining, disassembly, reassembly
                            and testing must follow approved methods. Reinstatement
                            authority must be assigned.
                        </p>
                    </div>
                </section>

                <footer className="border-t border-slate-200 pt-4 text-xs leading-5 text-slate-500">
                    Displayed actions are sourced from the incident record. Proposed
                    owners, deadlines, completion gates and verified outcomes are not
                    inferred when they are absent.
                </footer>
            </div>
        </main>
    );
}
