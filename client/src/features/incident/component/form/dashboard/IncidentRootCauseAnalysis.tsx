
import type { ReactNode } from "react";
import {
    //AlertTriangle,
    Search,
    FileSearch,
    ClipboardCheck,
    ShieldAlert,
    GitBranch,
    //Wrench,
} from "lucide-react";

import type { Incident } from "./IncidentOverview";

type RCADetails = NonNullable<Incident["details"]> & {
    rca_method?: string | null;
    investigation_leads?: string | null;
    operating_conditions?: string | null;
    evidence_items?: unknown;
    vdr_cctv_recording_window?: string | null;
    pms_work_order_references?: string | null;
    purchase_requisition_references?: string | null;
    event_chronology?: string | null;
    closure_justification?: string | null;
};

type RCAIncident = Omit<Incident, "details"> & {
    details?: RCADetails | null;
};

interface Props {
    incident: RCAIncident;
}

const display = (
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

function getItems(value: unknown): string[] {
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

                const value =
                    record.label ??
                    record.name ??
                    record.title ??
                    record.description ??
                    record.value;

                return typeof value === "string" ||
                    typeof value === "number"
                    ? String(value).trim()
                    : "";
            }

            return "";
        })
        .filter(Boolean);
}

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

// function DataCard({
//     label,
//     value,
//     description,
//     highlighted = false,
// }: {
//     label: string;
//     value: string;
//     description?: string;
//     highlighted?: boolean;
// }) {
//     return (
//         <div
//             className={`min-w-0 rounded-xl border p-3 ${highlighted
//                     ? "border-orange-200 bg-orange-50"
//                     : "border-slate-200 bg-slate-50"
//                 }`}
//         >
//             <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
//                 {label}
//             </p>

//             <p
//                 className={`mt-2 break-words text-sm font-semibold leading-5 ${highlighted ? "text-orange-800" : "text-[#183752]"
//                     }`}
//             >
//                 {value}
//             </p>

//             {description && (
//                 <p className="mt-1 break-words text-xs leading-5 text-slate-500">
//                     {description}
//                 </p>
//             )}
//         </div>
//     );
// }

function WhyCard({
    number,
    question,
    answer,
    isUnknown = false,
}: {
    number: number;
    question: string;
    answer: string;
    isUnknown?: boolean;
}) {
    return (
        <article
            className={`min-w-0 rounded-xl border p-3 ${isUnknown
                ? "border-orange-200 bg-orange-50/70"
                : "border-slate-200 bg-slate-50"
                }`}
        >
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#183e58] text-sm font-bold text-white">
                {number}
            </span>

            <h3 className="mt-3 text-sm font-bold leading-5 text-[#102c48]">
                {question}
            </h3>

            <p className="mt-3 break-words text-xs leading-5 text-slate-600">
                {answer}
            </p>
        </article>
    );
}

export default function IncidentRootCauseAnalysis({
    incident,
}: Props) {
    const details = incident.details;

    const rootCause = display(incident.root_cause);
    const directCause = display(details?.direct_cause);
    const contributingConditions = display(
        details?.contributing_conditions
    );
    const operatingConditions = display(
        details?.operating_conditions
    );
    const investigationLeads = display(
        details?.investigation_leads
    );
    const rcaMethod = display(details?.rca_method);
    const chronology = display(details?.event_chronology);

    const evidenceItems = getItems(details?.evidence_items);

    const pmsReferences = display(
        details?.pms_work_order_references
    );

    const vdrWindow = display(
        details?.vdr_cctv_recording_window
    );

    const purchaseReferences = display(
        details?.purchase_requisition_references
    );

    const closureJustification = display(
        details?.closure_justification
    );

    const description = display(incident.description);
    const immediateAction = display(
        incident.immediate_action || details?.immediate_correction
    );

    /*
     * These cards are investigation prompts, not assertions
     * that a particular causal sequence has been proven.
     */
    const whyItems = [
        {
            question: "What happened?",
            answer:
                description !== "Not recorded"
                    ? description
                    : display(incident.title, "Incident description unavailable"),
        },
        {
            question: "What direct cause is recorded?",
            answer: directCause,
        },
        {
            question: "What conditions may have contributed?",
            answer: contributingConditions,
        },
        {
            question: "What evidence is available?",
            answer:
                evidenceItems.length > 0
                    ? evidenceItems.join("; ")
                    : "No evidence items recorded in the incident details.",
        },
        {
            question: "Has the root cause been confirmed?",
            answer:
                "Confirmation status is not available as a dedicated field in the supplied API response. Verify against inspection and supporting records.",
        },
    ];

    const causeBranches = [
        {
            label: "DIRECT CAUSE",
            value: directCause,
        },
        {
            label: "CONTRIBUTING CONDITIONS",
            value: contributingConditions,
        },
        {
            label: "OPERATING CONDITIONS",
            value: operatingConditions,
        },
        {
            label: "INVESTIGATION LEADS",
            value: investigationLeads,
        },
        {
            label: "EVIDENCE",
            value:
                evidenceItems.length > 0
                    ? evidenceItems.join(", ")
                    : "Not recorded",
        },
        {
            label: "MAINTENANCE RECORDS",
            value: pmsReferences,
        },
    ];

    const followUpItems = [
        {
            label: "Evidence items",
            value:
                evidenceItems.length > 0
                    ? evidenceItems.join("; ")
                    : "No evidence items recorded.",
        },
        {
            label: "VDR / CCTV window",
            value: vdrWindow,
        },
        {
            label: "PMS work-order references",
            value: pmsReferences,
        },
        {
            label: "Purchase references",
            value: purchaseReferences,
        },
        {
            label: "Recorded RCA method",
            value: rcaMethod,
        },
        {
            label: "Event chronology",
            value: chronology,
        },
    ];

    return (
        <main className="min-h-screen bg-[#f6f9fc] px-4 py-6 text-slate-900 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-[1500px] space-y-4">

                {/* PAGE HEADER */}
                <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div>
                        <p className="text-xs font-bold uppercase tracking-[0.2em] text-teal-600">
                            04 / Root Cause Analysis
                        </p>

                        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[#102c48] sm:text-3xl">
                            Cause hypothesis, not yet a finding
                        </h1>

                        <p className="mt-2 text-sm leading-6 text-slate-500">
                            A structured, evidence-led investigation: what is
                            recorded, what remains unknown, and what to review next.
                        </p>
                    </div>

                    <span className="self-start rounded-lg border border-orange-200 bg-orange-50 px-4 py-3 text-xs font-bold uppercase tracking-wide text-orange-800">
                        Root cause · confirmation not established
                    </span>
                </header>

                {/* FISHBONE-STYLE ANALYSIS + EVIDENCE CONFIDENCE */}
                <section className="grid grid-cols-1 gap-4 xl:grid-cols-[2fr_0.9fr]">

                    <Panel
                        title="Cause-and-effect investigation"
                        subtitle="Investigation branches use the fields recorded in this incident. They do not establish causal relationships."
                        icon={<GitBranch size={24} />}
                    >
                        {/* Visual spine */}
                        <div className="overflow-hidden rounded-xl border border-slate-100 bg-slate-50 p-3 sm:p-4">
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                                {causeBranches.slice(0, 3).map((branch) => (
                                    <div key={branch.label} className="min-w-0">
                                        <div className="min-h-[94px] border-b-2 border-[#7994a7] pb-3">
                                            <p className="text-[10px] font-bold tracking-wide text-[#173e59]">
                                                {branch.label}
                                            </p>

                                            <p className="mt-2 break-words text-xs leading-5 text-slate-600">
                                                {branch.value}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="relative my-4 flex h-9 items-center">
                                <div className="h-[3px] w-full bg-[#55768d]" />

                                <div className="absolute right-0 flex h-0 w-0 items-center justify-center border-y-[15px] border-l-[25px] border-y-transparent border-l-[#e8795b]" />
                            </div>

                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                                {causeBranches.slice(3).map((branch) => (
                                    <div key={branch.label} className="min-w-0">
                                        <div className="min-h-[94px] border-t-2 border-[#7994a7] pt-3">
                                            <p className="text-[10px] font-bold tracking-wide text-[#173e59]">
                                                {branch.label}
                                            </p>

                                            <p className="mt-2 break-words text-xs leading-5 text-slate-600">
                                                {branch.value}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="mt-4 rounded-lg border border-orange-200 bg-orange-50 p-3">
                                <p className="text-xs font-bold uppercase tracking-wide text-orange-700">
                                    Recorded root-cause statement
                                </p>

                                <p className="mt-1 break-words text-sm font-semibold text-orange-900">
                                    {rootCause}
                                </p>

                                <p className="mt-1 text-xs leading-5 text-orange-800">
                                    A recorded statement is not proof that the physical
                                    failure mechanism has been verified.
                                </p>
                            </div>
                        </div>
                    </Panel>

                    {/* EVIDENCE CONFIDENCE */}
                    <Panel
                        title="Evidence confidence"
                        subtitle="What can be stated from the available response."
                        icon={<ShieldAlert size={24} />}
                        className="bg-orange-50/40"
                    >
                        <div className="space-y-4">
                            <div>
                                <p className="text-sm font-bold text-[#102c48]">
                                    Recorded information
                                </p>

                                <div className="mt-2 flex items-start gap-2">
                                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-teal-600" />

                                    <p className="text-sm leading-5 text-slate-600">
                                        <strong>Incident:</strong>{" "}
                                        {display(incident.title)}
                                    </p>
                                </div>

                                <div className="mt-2 flex items-start gap-2">
                                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-teal-600" />

                                    <p className="text-sm leading-5 text-slate-600">
                                        <strong>Immediate response:</strong>{" "}
                                        {immediateAction}
                                    </p>
                                </div>
                            </div>

                            <div className="border-t border-orange-200 pt-4">
                                <p className="text-sm font-bold text-orange-800">
                                    Cause statement
                                </p>

                                <p className="mt-2 text-sm leading-5 text-slate-600">
                                    {rootCause}
                                </p>
                            </div>

                            <div className="border-t border-orange-200 pt-4">
                                <p className="text-sm font-bold text-slate-700">
                                    What remains unknown
                                </p>

                                <ul className="mt-2 space-y-2 text-sm leading-5 text-slate-600">
                                    <li>
                                        • Whether the root cause is confirmed.
                                    </li>
                                    <li>
                                        • Whether the direct cause has been established.
                                    </li>
                                    <li>
                                        • Whether supporting evidence is sufficient.
                                    </li>
                                </ul>
                            </div>
                        </div>
                    </Panel>
                </section>

                {/* FIVE WHYS */}
                <Panel
                    title="5-Whys investigation trail"
                    subtitle="Follow the evidence and stop where the supplied record no longer supports an answer."
                    icon={<Search size={24} />}
                >
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
                        {whyItems.map((item, index) => (
                            <WhyCard
                                key={item.question}
                                number={index + 1}
                                question={item.question}
                                answer={item.answer}
                                isUnknown={
                                    item.answer === "Not recorded" ||
                                    index === 4
                                }
                            />
                        ))}
                    </div>
                </Panel>

                {/* CONFIRMATION TESTS + SYSTEMIC INVESTIGATION */}
                <section className="grid grid-cols-1 gap-4 xl:grid-cols-2">

                    <Panel
                        title="Confirmation evidence"
                        subtitle="Evidence and references already available in the incident record."
                        icon={<ClipboardCheck size={24} />}
                        className="border-teal-200 bg-teal-50/30"
                    >
                        <div className="space-y-3">
                            {followUpItems.slice(0, 3).map((item) => (
                                <div
                                    key={item.label}
                                    className="border-b border-teal-100 pb-3 last:border-0"
                                >
                                    <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                                        {item.label}
                                    </p>

                                    <p className="mt-1 break-words text-sm leading-5 text-slate-700">
                                        {item.value}
                                    </p>
                                </div>
                            ))}
                        </div>

                        <p className="mt-3 text-xs leading-5 text-slate-500">
                            This panel reports available references; it does not
                            indicate that tests have been completed or passed.
                        </p>
                    </Panel>

                    <Panel
                        title="Systemic investigation"
                        subtitle="Review records that may help identify recurring or underlying causes."
                        icon={<FileSearch size={24} />}
                        className="bg-slate-50/70"
                    >
                        <div className="space-y-3">
                            {followUpItems.slice(3).map((item) => (
                                <div
                                    key={item.label}
                                    className="border-b border-slate-200 pb-3 last:border-0"
                                >
                                    <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                                        {item.label}
                                    </p>

                                    <p className="mt-1 break-words text-sm leading-5 text-slate-700">
                                        {item.value}
                                    </p>
                                </div>
                            ))}

                            <div>
                                <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                                    Closure justification
                                </p>

                                <p className="mt-1 break-words text-sm leading-5 text-slate-700">
                                    {closureJustification}
                                </p>
                            </div>
                        </div>
                    </Panel>
                </section>

                {/* FOOTER */}
                {/* <footer className="flex flex-col justify-between gap-2 border-t border-slate-200 pt-4 text-xs text-slate-500 sm:flex-row">
                    <p>
                        Root-cause hypotheses must not be presented as confirmed
                        findings without supporting evidence.
                    </p>

                    <p>
                        Reference: {display(incident.reference_code)}
                    </p>
                </footer> */}
            </div>
        </main>
    );
}
