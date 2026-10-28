// src/features/incident/component/form/dashboard/IncidentReportDashboard.tsx

import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import {
    Activity,
    AlertCircle,
    CheckCircle2,
    ClipboardCheck,
    FileText,
    GitBranch,
    Lightbulb,
    LoaderCircle,
    MapPin,
    RefreshCw,
    ShieldCheck,
    Target,
} from "lucide-react";

import { getIncidentById } from "@/features/incident/api";

import type { Incident } from "./IncidentOverview";

import IncidentOverview from "./IncidentOverview";
import IncidentReconstruction from "./IncidentReconstruction";
import IncidentSiteConsequences from "./IncidentSiteConsequences";
import IncidentRootCauseAnalysis from "./IncidentRootCauseAnalysis";
import IncidentCapaActions from "./IncidentCapaActions";
import IncidentMindMapSummary from "./IncidentMindMapSummary";
import IncidentMindMapActions from "./IncidentMindMapActions";
import IncidentCloseOut from "./IncidentCloseOut";

/* -------------------------------------------------------------------------- */
/*                                   TYPES                                    */
/* -------------------------------------------------------------------------- */

type DashboardDetails = NonNullable<Incident["details"]> & {
    operating_conditions?: string | null;

    // Incident categories and impact information
    incident_categories?: unknown[];
    actual_impacts?: unknown[];
    potential_impacts?: unknown[];
    notifications?: unknown[];
    evidence_items?: unknown[];

    // Incident consequences
    injury_classification?: string | null;
    operational_delay_hours?: number | string | null;
    actual_effects_description?: string | null;
    credible_worst_outcome?: string | null;

    // Safety and emergency information
    ongoing_dangers?: string | null;
    emt_convened_status?: string | null;
    external_statements_review_status?: string | null;

    // Investigation and root cause analysis
    vdr_cctv_recording_window?: string | null;
    investigation_leads?: string | null;
    rca_method?: string | null;
    immediate_correction?: string | null;

    // Corrective and preventive actions
    capa_actions?: unknown;

    // Maintenance and purchase references
    pms_work_order_references?: string | null;
    purchase_requisition_references?: string | null;
    car_reference?: string | null;

    // Safety meeting and training information
    safety_meeting_at?: string | null;
    safety_meeting_minutes_reference?: string | null;
    fleet_bulletin_lms_training_reference?: string | null;

    // Management approvals
    master_approval?: string | null;
    safety_officer_approval?: string | null;
    vessel_manager_approval?: string | null;
    marine_manager_approval?: string | null;
    marine_standards_approval?: string | null;

    // Effectiveness and organisational learning
    action_effectiveness_status?: string | null;
    fleet_learning_status?: string | null;

    // Vessel, asset and reporter snapshots
    vessel_name_snapshot?: string | null;
    asset_identifier?: string | null;
    flag_or_managing_company?: string | null;
    reporter_name_snapshot?: string | null;
    reporter_rank?: string | null;
    department?: string | null;
    event_utc_offset?: string | null;

    // Incident notification and stabilisation timestamps
    master_notified_at?: string | null;
    stabilized_at?: string | null;

    // Record timestamps
    created_at?: string | null;
    updated_at?: string | null;
};

type IncidentDashboardData = Omit<Incident, "details"> & {
    details?: DashboardDetails | null;
};

type SectionId =
    | "overview"
    | "reconstruction"
    | "consequences"
    | "root-cause"
    | "capa"
    | "summary"
    | "actions"
    | "close-out";

type DashboardSection = {
    id: SectionId;
    number: string;
    label: string;
    description: string;
    icon: typeof FileText;
};

/* -------------------------------------------------------------------------- */
/*                                  SECTIONS                                  */
/* -------------------------------------------------------------------------- */

const sections: DashboardSection[] = [
    {
        id: "overview",
        number: "01",
        label: "Incident Overview",
        description: "Incident details and reporting information",
        icon: FileText,
    },
    {
        id: "reconstruction",
        number: "02",
        label: "Incident Reconstruction",
        description: "Event chronology and operating conditions",
        icon: Activity,
    },
    {
        id: "consequences",
        number: "03",
        label: "Location & Consequences",
        description: "Incident location and actual or potential impacts",
        icon: MapPin,
    },
    {
        id: "root-cause",
        number: "04",
        label: "Root Cause Analysis",
        description: "Direct causes and contributing conditions",
        icon: GitBranch,
    },
    {
        id: "capa",
        number: "05",
        label: "CAPA Actions",
        description: "Corrective and preventive actions",
        icon: ClipboardCheck,
    },
    {
        id: "summary",
        number: "06",
        label: "Investigation Summary",
        description: "Key findings and investigation summary",
        icon: Lightbulb,
    },
    {
        id: "actions",
        number: "07",
        label: "Action Tracking",
        description: "Action owners and effectiveness tracking",
        icon: Target,
    },
    {
        id: "close-out",
        number: "08",
        label: "Close-Out",
        description: "Approvals, closure justification and learning",
        icon: ShieldCheck,
    },
];

/* -------------------------------------------------------------------------- */
/*                               HELPER FUNCTIONS                             */
/* -------------------------------------------------------------------------- */

type UnknownRecord = Record<string, unknown>;

function toRecord(value: unknown): UnknownRecord | null {
    if (
        value !== null &&
        typeof value === "object" &&
        !Array.isArray(value)
    ) {
        return value as UnknownRecord;
    }

    return null;
}

/**
 * Supports common API response shapes, including:
 *
 * { incident_id: "...", ... }
 * { incident: { incident_id: "...", ... } }
 * { data: { incident_id: "...", ... } }
 * { data: { incident: { incident_id: "...", ... } } }
 *
 * The API should still return the incident's actual database fields.
 */
function normalizeIncidentResponse(
    response: unknown
): IncidentDashboardData | null {
    const root = toRecord(response);

    if (!root) {
        return null;
    }

    const data = toRecord(root.data);
    const result = toRecord(root.result);

    const possibleIncidents: Array<UnknownRecord | null> = [
        root,
        toRecord(root.incident),
        data,
        toRecord(data?.incident),
        toRecord(data?.data),
        toRecord(data?.result),
        result,
        toRecord(result?.incident),
        toRecord(result?.data),
    ];

    const incidentRecord = possibleIncidents.find(
        (candidate) =>
            candidate !== null &&
            typeof candidate.incident_id === "string" &&
            candidate.incident_id.trim().length > 0
    );

    if (!incidentRecord) {
        return null;
    }

    const detailsRecord =
        toRecord(incidentRecord.details) ??
        toRecord(incidentRecord.incident_report_details) ??
        toRecord(incidentRecord.detail);

    return {
        ...incidentRecord,
        incident_id: incidentRecord.incident_id as string,
        details: detailsRecord as DashboardDetails | null,
    } as IncidentDashboardData;
}

function getErrorMessage(error: unknown): string {
    if (
        error !== null &&
        typeof error === "object" &&
        "response" in error
    ) {
        const response = toRecord(error.response);
        const responseData = toRecord(response?.data);

        if (typeof responseData?.message === "string") {
            return responseData.message;
        }
    }

    if (error instanceof Error && error.message) {
        return error.message;
    }

    return "Unable to load the incident report. Please try again.";
}

/* -------------------------------------------------------------------------- */
/*                            MAIN DASHBOARD COMPONENT                       */
/* -------------------------------------------------------------------------- */

export default function IncidentReportDashboard() {
    const { id } = useParams<{ id: string }>();

    const [incident, setIncident] =
        useState<IncidentDashboardData | null>(null);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [retryCount, setRetryCount] = useState(0);

    const [activeSection, setActiveSection] =
        useState<SectionId>("overview");

    /* ------------------------------------------------------------------------ */
    /*                            FETCH INCIDENT DATA                          */
    /* ------------------------------------------------------------------------ */

    useEffect(() => {
        let cancelled = false;

        async function fetchIncident() {
            if (!id) {
                setIncident(null);
                setError("Incident ID is missing from the URL.");
                setLoading(false);
                return;
            }

            setLoading(true);
            setError("");

            try {
                const response = await getIncidentById(id);
                const incidentData = normalizeIncidentResponse(response);

                if (!incidentData) {
                    throw new Error(
                        "The API response did not contain a valid incident record."
                    );
                }

                if (!cancelled) {
                    setIncident(incidentData);
                }
            } catch (fetchError: unknown) {
                if (!cancelled) {
                    setIncident(null);
                    setError(getErrorMessage(fetchError));
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        void fetchIncident();

        return () => {
            cancelled = true;
        };
    }, [id, retryCount]);

    /* ------------------------------------------------------------------------ */
    /*                         LOADING AND ERROR STATES                        */
    /* ------------------------------------------------------------------------ */

    if (loading) {
        return (
            <div className="flex min-h-[400px] flex-col items-center justify-center gap-4 px-6">
                <LoaderCircle
                    size={36}
                    className="animate-spin text-emerald-600"
                />

                <div className="text-center">
                    <h2 className="text-base font-semibold text-gray-800">
                        Loading incident report
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                        Retrieving incident details and investigation information...
                    </p>
                </div>
            </div>
        );
    }

    if (error || !incident) {
        return (
            <div className="flex min-h-[400px] items-center justify-center px-4 py-8">
                <div className="w-full max-w-lg rounded-2xl border border-red-200 bg-white p-6 text-center shadow-sm">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50">
                        <AlertCircle size={25} className="text-red-600" />
                    </div>

                    <h2 className="mt-4 text-lg font-semibold text-gray-900">
                        Unable to load incident report
                    </h2>

                    <p className="mt-2 break-words text-sm leading-6 text-gray-600">
                        {error || "The requested incident could not be found."}
                    </p>

                    <button
                        type="button"
                        onClick={() => setRetryCount((count) => count + 1)}
                        className="mt-5 inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2"
                    >
                        <RefreshCw size={16} />
                        Try Again
                    </button>
                </div>
            </div>
        );
    }

    /*
     * IMPORTANT:
     * After the guard above, the incident is guaranteed to be non-null.
     *
     * Using a separate constant also allows TypeScript to retain that
     * non-null type inside renderSection() and other nested functions.
     */
    const loadedIncident = incident;

    /* ------------------------------------------------------------------------ */
    /*                         CURRENT SECTION DETAILS                          */
    /* ------------------------------------------------------------------------ */

    const currentSection =
        sections.find((section) => section.id === activeSection) ??
        sections[0];

    const CurrentSectionIcon = currentSection.icon;

    /* ------------------------------------------------------------------------ */
    /*                        RENDER ACTIVE SECTION                            */
    /* ------------------------------------------------------------------------ */

    function renderSection() {
        switch (activeSection) {
            case "overview":
                return <IncidentOverview incident={loadedIncident} />;

            case "reconstruction":
                return <IncidentReconstruction incident={loadedIncident} />;

            case "consequences":
                return <IncidentSiteConsequences incident={loadedIncident} />;

            case "root-cause":
                return <IncidentRootCauseAnalysis incident={loadedIncident} />;

            case "capa":
                return <IncidentCapaActions incident={loadedIncident} />;

            case "summary":
                return <IncidentMindMapSummary incident={loadedIncident} />;

            case "actions":
                return <IncidentMindMapActions incident={loadedIncident} />;

            // case "close-out":
            //     return <IncidentCloseOut incident={loadedIncident} />;

            // default:
            //     return <IncidentOverview incident={loadedIncident} />;
        }
    }

    /* ------------------------------------------------------------------------ */
    /*                                   UI                                     */
    /* ------------------------------------------------------------------------ */

    return (
        <div className="min-h-screen bg-gray-50/70 p-4 sm:p-6 lg:p-8">
            <div className="mx-auto max-w-[1600px] space-y-6">
                {/* Dashboard header */}
                <header className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7">
                    <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-start">
                        <div className="min-w-0">
                            <div className="mb-3 flex flex-wrap items-center gap-2">
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                                    <CheckCircle2 size={14} />
                                    Investigation Dashboard
                                </span>

                                {/* {loadedIncident.reference_code && (
                                    <span className="rounded-full border border-gray-200 bg-gray-50 px-3 py-1 text-xs font-medium text-gray-600">
                                        Ref: {loadedIncident.reference_code}
                                    </span>
                                )} */}
                            </div>

                            <h1 className="break-words text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
                                {loadedIncident.title || "Incident Investigation"}
                            </h1>

                            <p className="mt-2 max-w-3xl text-sm leading-6 text-gray-500">
                                Review the incident details, reconstruct the event,
                                investigate causes, track corrective actions, and complete
                                the incident close-out.
                            </p>
                        </div>

                        <div className="grid grid-cols-2 gap-3 sm:min-w-[280px]">
                            <div className="rounded-xl border border-gray-200 bg-gray-50 p-3">
                                <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
                                    Status
                                </p>

                                <p className="mt-1 break-words text-sm font-semibold capitalize text-gray-900">
                                    {loadedIncident.status?.replace(/_/g, " ") || "Not specified"}
                                </p>
                            </div>

                            <div className="rounded-xl border border-gray-200 bg-gray-50 p-3">
                                <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
                                    Severity
                                </p>

                                <p className="mt-1 break-words text-sm font-semibold capitalize text-gray-900">
                                    {loadedIncident.severity?.replace(/_/g, " ") ||
                                        "Not specified"}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Secondary incident information */}
                    <div className="mt-6 grid grid-cols-1 gap-3 border-t border-gray-100 pt-5 sm:grid-cols-2 xl:grid-cols-4">
                        <div>
                            <p className="text-xs font-medium text-gray-500">
                                Incident type
                            </p>
                            <p className="mt-1 break-words text-sm font-medium text-gray-800">
                                {loadedIncident.incident_type?.replace(/_/g, " ") ||
                                    "Not specified"}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs font-medium text-gray-500">
                                Location on ship
                            </p>
                            <p className="mt-1 break-words text-sm font-medium text-gray-800">
                                {loadedIncident.location_on_ship || "Not specified"}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs font-medium text-gray-500">
                                Occurred at
                            </p>
                            <p className="mt-1 text-sm font-medium text-gray-800">
                                {loadedIncident.occurred_at
                                    ? new Date(loadedIncident.occurred_at).toLocaleString()
                                    : "Not specified"}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs font-medium text-gray-500">
                                Reported at
                            </p>
                            <p className="mt-1 text-sm font-medium text-gray-800">
                                {loadedIncident.reported_at
                                    ? new Date(loadedIncident.reported_at).toLocaleString()
                                    : "Not specified"}
                            </p>
                        </div>
                    </div>
                </header>

                {/* Investigation section navigation */}
                <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
                    <div className="border-b border-gray-100 px-5 py-4 sm:px-6">
                        <h2 className="text-sm font-semibold text-gray-900">
                            Investigation Sections
                        </h2>

                        <p className="mt-1 text-xs text-gray-500">
                            Select a section to review its available incident information.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 gap-2 p-3 sm:grid-cols-2 sm:p-4 xl:grid-cols-4">
                        {sections.map((section) => {
                            const SectionIcon = section.icon;
                            const isActive = activeSection === section.id;

                            return (
                                <button
                                    key={section.id}
                                    type="button"
                                    onClick={() => setActiveSection(section.id)}
                                    aria-current={isActive ? "step" : undefined}
                                    className={[
                                        "group flex min-w-0 items-start gap-3 rounded-xl border p-3 text-left transition",
                                        "focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-1",
                                        isActive
                                            ? "border-emerald-300 bg-emerald-50"
                                            : "border-transparent bg-gray-50 hover:border-gray-200 hover:bg-gray-100",
                                    ].join(" ")}
                                >
                                    <span
                                        className={[
                                            "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg transition",
                                            isActive
                                                ? "bg-emerald-600 text-white"
                                                : "bg-white text-gray-500 group-hover:text-emerald-700",
                                        ].join(" ")}
                                    >
                                        <SectionIcon size={19} />
                                    </span>

                                    <span className="min-w-0 flex-1">
                                        <span className="flex flex-wrap items-center gap-2">
                                            <span
                                                className={[
                                                    "text-[11px] font-semibold",
                                                    isActive ? "text-emerald-700" : "text-gray-400",
                                                ].join(" ")}
                                            >
                                                SECTION {section.number}
                                            </span>
                                        </span>

                                        <span
                                            className={[
                                                "mt-1 block text-sm font-semibold",
                                                isActive ? "text-emerald-900" : "text-gray-800",
                                            ].join(" ")}
                                        >
                                            {section.label}
                                        </span>

                                        <span className="mt-1 block text-xs leading-5 text-gray-500">
                                            {section.description}
                                        </span>
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </section>

                {/* Active section content */}
                <main className="min-w-0">
                    <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-3">
                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-100 bg-emerald-50 text-emerald-700">
                                <CurrentSectionIcon size={20} />
                            </span>

                            <div>
                                <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
                                    Section {currentSection.number} of {sections.length}
                                </p>

                                <h2 className="text-lg font-bold text-gray-900">
                                    {currentSection.label}
                                </h2>
                            </div>
                        </div>

                        {/* <div className="text-sm text-gray-500">
                            Incident ID:{" "}
                            <span className="break-all font-medium text-gray-700">
                                {loadedIncident.incident_id}
                            </span>
                        </div> */}
                    </div>

                    <div className="min-w-0">{renderSection()}</div>
                </main>

                {/* Section navigation controls */}
                <footer className="flex flex-col justify-between gap-3 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:px-6">
                    <p className="text-sm text-gray-500">
                        Viewing{" "}
                        <span className="font-semibold text-gray-800">
                            {currentSection.label}
                        </span>
                    </p>

                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            disabled={sections.findIndex(
                                (section) => section.id === activeSection
                            ) === 0}
                            onClick={() => {
                                const currentIndex = sections.findIndex(
                                    (section) => section.id === activeSection
                                );

                                if (currentIndex > 0) {
                                    setActiveSection(sections[currentIndex - 1].id);
                                }
                            }}
                            className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            Previous
                        </button>

                        <button
                            type="button"
                            disabled={sections.findIndex(
                                (section) => section.id === activeSection
                            ) === sections.length - 1}
                            onClick={() => {
                                const currentIndex = sections.findIndex(
                                    (section) => section.id === activeSection
                                );

                                if (currentIndex < sections.length - 1) {
                                    setActiveSection(sections[currentIndex + 1].id);
                                }
                            }}
                            className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            Next Section
                        </button>
                    </div>
                </footer>
            </div>
        </div>
    );
}