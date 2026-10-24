
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "@/config/axios";

type IncidentRecord = Record<string, any>;

interface DetailField {
    key: string;
    label: string;
}

interface DetailSection {
    title: string;
    fields: DetailField[];
}

const sections: DetailSection[] = [
    {
        title: "Report Details",
        fields: [
            { key: "vessel_name_snapshot", label: "Vessel Name" },
            { key: "asset_identifier", label: "Asset Identifier" },
            {
                key: "flag_or_managing_company",
                label: "Flag / Managing Company",
            },
            { key: "reporter_name_snapshot", label: "Reporter Name" },
            { key: "reporter_rank", label: "Reporter Rank" },
            { key: "department", label: "Department" },
            { key: "event_utc_offset", label: "Event UTC Offset" },
            { key: "event_chronology", label: "Event Chronology" },
            { key: "operating_conditions", label: "Operating Conditions" },
        ],
    },
    {
        title: "Event & Impacts",
        fields: [
            { key: "incident_categories", label: "Incident Categories" },
            { key: "actual_impacts", label: "Actual Impacts" },
            { key: "potential_impacts", label: "Potential Impacts" },
            { key: "injury_classification", label: "Injury Classification" },
            {
                key: "operational_delay_hours",
                label: "Operational Delay (Hours)",
            },
            {
                key: "actual_effects_description",
                label: "Actual Effects Description",
            },
            {
                key: "credible_worst_outcome",
                label: "Credible Worst Outcome",
            },
        ],
    },
    {
        title: "Response & Alerts",
        fields: [
            { key: "master_notified_at", label: "Master Notified At" },
            { key: "stabilized_at", label: "Stabilized At" },
            { key: "ongoing_dangers", label: "Ongoing Dangers" },
            { key: "emt_convened_status", label: "EMT Convened Status" },
            {
                key: "external_statements_review_status",
                label: "External Statements Review Status",
            },
            { key: "notifications", label: "Notifications" },
        ],
    },
    {
        title: "Evidence & Root Cause Analysis",
        fields: [
            { key: "evidence_items", label: "Evidence Items" },
            {
                key: "vdr_cctv_recording_window",
                label: "VDR / CCTV Recording Window",
            },
            { key: "investigation_leads", label: "Investigation Leads" },
            { key: "rca_method", label: "RCA Method" },
            { key: "direct_cause", label: "Direct Cause" },
            {
                key: "contributing_conditions",
                label: "Contributing Conditions",
            },
        ],
    },
    {
        title: "Corrective Actions & PMS Links",
        fields: [
            { key: "immediate_correction", label: "Immediate Correction" },
            { key: "capa_actions", label: "CAPA Actions" },
            {
                key: "pms_work_order_references",
                label: "PMS Work Order References",
            },
            {
                key: "purchase_requisition_references",
                label: "Purchase Requisition References",
            },
            { key: "car_reference", label: "CAR Reference" },
            { key: "safety_meeting_at", label: "Safety Meeting At" },
            {
                key: "safety_meeting_minutes_reference",
                label: "Safety Meeting Minutes Reference",
            },
            {
                key: "fleet_bulletin_lms_training_reference",
                label: "Fleet Bulletin / LMS Training Reference",
            },
        ],
    },
    {
        title: "Review & Closure",
        fields: [
            { key: "master_approval", label: "Master Approval" },
            {
                key: "safety_officer_approval",
                label: "Safety Officer Approval",
            },
            {
                key: "vessel_manager_approval",
                label: "Vessel Manager Approval",
            },
            {
                key: "marine_manager_approval",
                label: "Marine Manager Approval",
            },
            {
                key: "marine_standards_approval",
                label: "Marine Standards Approval",
            },
            {
                key: "action_effectiveness_status",
                label: "Action Effectiveness Status",
            },
            {
                key: "fleet_learning_status",
                label: "Fleet Learning Status",
            },
            {
                key: "closure_justification",
                label: "Closure Justification",
            },
        ],
    },
];

const excludedCostKeys = new Set([
    "estimated_cost",
    "actual_cost",
    "currency",
    "cost",
    "costs",
    "cost_section",
]);

function formatFieldLabel(key: string): string {
    return key
        .replace(/_/g, " ")
        .replace(/\b\w/g, (character) => character.toUpperCase());
}

function formatPrimitive(value: unknown): string {
    if (value === null || value === undefined || value === "") {
        return "Not provided";
    }

    if (typeof value === "boolean") {
        return value ? "Yes" : "No";
    }

    return String(value);
}

function isEmpty(value: unknown): boolean {
    return (
        value === null ||
        value === undefined ||
        value === "" ||
        (Array.isArray(value) && value.length === 0)
    );
}

/**
 * Renders primitive values, arrays, and JSONB objects in a readable format.
 * Objects are displayed as labeled fields rather than raw JSON.
 */
function StructuredValue({
    value,
}: {
    value: unknown;
}) {
    if (isEmpty(value)) {
        return <span className="text-gray-400">Not provided</span>;
    }

    if (typeof value !== "object") {
        return (
            <span className="whitespace-pre-wrap break-words">
                {formatPrimitive(value)}
            </span>
        );
    }

    if (Array.isArray(value)) {
        const containsObjects = value.some(
            (item) => item !== null && typeof item === "object"
        );

        if (!containsObjects) {
            return (
                <ul className="list-disc space-y-1 pl-5">
                    {value.map((item, index) => (
                        <li key={index} className="break-words">
                            <StructuredValue value={item} />
                        </li>
                    ))}
                </ul>
            );
        }

        return (
            <div className="space-y-3">
                {value.map((item, index) => (
                    <div
                        key={index}
                        className="rounded-lg border border-gray-200 bg-gray-50 p-3"
                    >
                        <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
                            Entry {index + 1}
                        </p>
                        <StructuredValue value={item} />
                    </div>
                ))}
            </div>
        );
    }

    const entries = Object.entries(
        value as Record<string, unknown>
    ).filter(([key]) => !excludedCostKeys.has(key.toLowerCase()));

    if (entries.length === 0) {
        return <span className="text-gray-400">Not provided</span>;
    }

    return (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {entries.map(([key, item]) => (
                <div key={key} className="min-w-0">
                    <p className="mb-1 text-xs font-medium uppercase tracking-wide text-gray-500">
                        {formatFieldLabel(key)}
                    </p>

                    <div className="break-words text-sm leading-6 text-gray-800">
                        <StructuredValue value={item} />
                    </div>
                </div>
            ))}
        </div>
    );
}

function formatDateValue(value: unknown): string {
    if (!value) return "Not provided";

    const date = new Date(String(value));

    if (Number.isNaN(date.getTime())) {
        return String(value);
    }

    return date.toLocaleString();
}

function getIncidentRecord(payload: any): IncidentRecord {
    const record =
        payload?.incident ??
        payload?.data?.incident ??
        payload?.data ??
        payload;

    return record && typeof record === "object" ? record : {};
}

function getIncidentDetails(record: IncidentRecord): IncidentRecord {
    const details =
        record.details ??
        record.incident_details ??
        record.incident_report_details ??
        {};

    // Also support APIs returning the detail record as an array.
    if (Array.isArray(details)) {
        return details[0] ?? {};
    }

    return details && typeof details === "object" ? details : {};
}

export default function IncidentDetails() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    const [incident, setIncident] = useState<IncidentRecord | null>(null);
    const [details, setDetails] = useState<IncidentRecord>({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [expandedSections, setExpandedSections] = useState<string[]>([
        "Report Details",
    ]);

    useEffect(() => {
        let active = true;

        async function fetchIncident() {
            if (!id) {
                setError("Incident ID is missing.");
                setLoading(false);
                return;
            }

            try {
                setLoading(true);
                setError("");

                const response = await api.get(`/incidents/${id}`);
                const record = getIncidentRecord(response.data);
                const detailRecord = getIncidentDetails(record);

                if (!active) return;

                setIncident(record);
                setDetails(detailRecord);
            } catch (err: any) {
                if (!active) return;

                setError(
                    err?.response?.data?.message ||
                    err?.message ||
                    "Failed to load incident details."
                );
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        }

        fetchIncident();

        return () => {
            active = false;
        };
    }, [id]);

    function toggleSection(title: string) {
        setExpandedSections((current) =>
            current.includes(title)
                ? current.filter((section) => section !== title)
                : [...current, title]
        );
    }

    if (loading) {
        return (
            <div className="flex min-h-64 items-center justify-center">
                <p className="text-gray-600">Loading incident details...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="mx-auto max-w-6xl space-y-4 p-6">
                <button
                    type="button"
                    onClick={() => navigate("/incidents")}
                    className="rounded-lg border border-gray-300 px-4 py-2 text-sm hover:bg-gray-50"
                >
                    ← Back to Incidents
                </button>

                <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
                    {error}
                </div>
            </div>
        );
    }

    if (!incident) {
        return (
            <div className="p-6 text-gray-600">
                Incident not found.
            </div>
        );
    }

    const summaryFields: DetailField[] = [
        { key: "reference_code", label: "Reference Code" },
        { key: "incident_type", label: "Incident Type" },
        { key: "severity", label: "Severity" },
        { key: "priority", label: "Priority" },
        { key: "status", label: "Status" },
        { key: "location_on_ship", label: "Location" },
        { key: "occurred_at", label: "Occurred At" },
        { key: "reported_at", label: "Reported At" },
        { key: "closed_at", label: "Closed At" },
        { key: "immediate_action", label: "Immediate Action" },
        { key: "root_cause", label: "Root Cause" },
        { key: "lesson_learned", label: "Lesson Learned" },
        { key: "corrective_action", label: "Corrective Action" },
        { key: "preventive_action", label: "Preventive Action" },
        { key: "visible_to_ship_only", label: "Visible to Ship Only" },
    ];

    function renderSummaryValue(key: string, value: unknown) {
        if (key.endsWith("_at")) {
            return formatDateValue(value);
        }

        return formatPrimitive(value);
    }

    const visibleDetails = Object.fromEntries(
        Object.entries(details).filter(
            ([key]) => !excludedCostKeys.has(key.toLowerCase())
        )
    );

    return (
        <div className="mx-auto max-w-6xl space-y-6 p-4 md:p-6">
            {/* Navigation */}
            <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                    type="button"
                    onClick={() => navigate("/incidents")}
                    className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium hover:bg-gray-50"
                >
                    ← Back to Incidents
                </button>

                {/* <button
                    type="button"
                    onClick={() => navigate(`/incidents/${id}/dashboard`)}
                    className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
                >
                    View AI Dashboard
                </button> */}
            </div>

            {/* Incident Header */}
            <header className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                        <p className="text-sm text-gray-500">
                            {incident.reference_code || "Incident Details"}
                        </p>

                        <h1 className="mt-1 text-2xl font-bold text-gray-900">
                            {incident.title || "Untitled Incident"}
                        </h1>

                        <div className="mt-3 text-sm leading-6 text-gray-600">
                            <StructuredValue value={incident.description} />
                        </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        {[
                            { label: "Status", value: incident.status },
                            { label: "Severity", value: incident.severity },
                            { label: "Priority", value: incident.priority },
                        ].map(({ label, value }) => (
                            <span
                                key={label}
                                className="rounded-full bg-gray-100 px-3 py-1 text-sm text-gray-700"
                            >
                                <strong>{label}:</strong> {formatPrimitive(value)}
                            </span>
                        ))}
                    </div>
                </div>
            </header>

            {/* Incident Summary */}
            <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                <h2 className="mb-4 text-lg font-semibold text-gray-900">
                    Incident Summary
                </h2>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {summaryFields.map(({ key, label }) => (
                        <div key={key} className="min-w-0">
                            <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
                                {label}
                            </p>

                            <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-6 text-gray-900">
                                {renderSummaryValue(key, incident[key])}
                            </p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Six Incident Detail Sections */}
            <div className="space-y-3">
                {sections.map((section) => {
                    const isExpanded = expandedSections.includes(section.title);

                    return (
                        <section
                            key={section.title}
                            className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm"
                        >
                            <button
                                type="button"
                                onClick={() => toggleSection(section.title)}
                                aria-expanded={isExpanded}
                                className="flex w-full items-center justify-between gap-3 bg-gray-50 px-4 py-4 text-left transition hover:bg-gray-100"
                            >
                                <h2 className="font-semibold text-gray-900">
                                    {section.title}
                                </h2>

                                <span
                                    aria-hidden="true"
                                    className="text-xl text-gray-500"
                                >
                                    {isExpanded ? "−" : "+"}
                                </span>
                            </button>

                            {isExpanded && (
                                <div className="grid grid-cols-1 gap-x-6 gap-y-5 border-t border-gray-100 p-4 md:grid-cols-2">
                                    {section.fields.map(({ key, label }) => (
                                        <div key={key} className="min-w-0">
                                            <p className="mb-1 text-xs font-medium uppercase tracking-wide text-gray-500">
                                                {label}
                                            </p>

                                            <div className="text-sm leading-6 text-gray-900">
                                                <StructuredValue value={visibleDetails[key]} />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </section>
                    );
                })}
            </div>
        </div>
    );
}
