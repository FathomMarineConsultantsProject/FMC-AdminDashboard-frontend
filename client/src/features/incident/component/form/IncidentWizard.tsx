import { useEffect, useState,useRef } from "react";

import {
    createIncident,
    fetchShipOptions,
    getIncidentById,
    updateIncident,
    extractIncidentPdf
} from "@/features/incident/api";

import IncidentStepper from "./IncidentStepper";
import WizardNavigation from "./WizardNavigation";

import ReportDetailsStep, {
    initialReportDetails,
    type ReportDetailsData,
    type ShipOption,
} from "./steps/ReportDetailsStep";

import EventImpactsStep, {
    type EventImpactsData,
} from "./steps/EventImpactsStep";

import ResponseAlertsStep, {
    type ResponseAlertsData,
} from "./steps/ResponseAlertsStep";

import EvidenceRcaStep, {
    type EvidenceRcaData,
} from "./steps/EvidenceRcaStep";

import CapaPmsStep, {
    type CapaPmsData,
} from "./steps/CapaPmsStep";

import ReviewClosureStep, {
    type ReviewClosureData,
} from "./steps/ReviewClosureStep";

const STEP_NAMES = [
    "Report Details",
    "Event & Impacts",
    "Response & Alerts",
    "Evidence & RCA",
    "CAPA & PMS Links",
    "Review & Closure",
];

interface IncidentFormState {
    report: ReportDetailsData;
    event: EventImpactsData;
    response: ResponseAlertsData;
    evidence: EvidenceRcaData;
    capa: CapaPmsData;
    review: ReviewClosureData;
}

const initialState: IncidentFormState = {
    report: { ...initialReportDetails },

    event: {
        location_on_ship: "",
        incident_categories: [],
        event_chronology: [],
        operating_conditions: "",
        actual_impacts: [],
        potential_impacts: [],
        injury_classification: "",
        operational_delay_hours: "",
        actual_effects_description: "",
        credible_worst_outcome: "",
    },

    response: {
        immediate_action: "",
        master_notified_at: "",
        stabilized_at: "",
        ongoing_dangers: "",
        emt_convened_status: "",
        external_statements_review_status: "",
        notifications: [],
        notification_notes: "",
    },

    evidence: {
        evidence_items: [],
        vdr_cctv_recording_window: "",
        investigation_leads: "",
        rca_method: "",
        direct_cause: "",
        contributing_conditions: "",
        root_cause: "",
        lesson_learned: "",
    },

    capa: {
        immediate_correction: "",
        capa_actions: [],
        corrective_action: "",
        preventive_action: "",
        pms_work_order_references: "",
        purchase_requisition_references: "",
        car_reference: "",
        safety_meeting_at: "",
        safety_meeting_minutes_reference: "",
        fleet_bulletin_lms_training_reference: "",
    },

    review: {
        master_approval: "",
        safety_officer_approval: "",
        vessel_manager_approval: "",
        marine_manager_approval: "",
        marine_standards_approval: "",
        action_effectiveness_status: "",
        fleet_learning_status: "",
        closure_justification: "",
        status: "Open",
        closed_at: "",
    },
};

interface IncidentWizardProps {
    incidentId?: string;
    onSuccess?: () => void;
    onCancel?: () => void;
}

type AnyRecord = Record<string, unknown>;

const asRecord = (value: unknown): AnyRecord =>
    value !== null && typeof value === "object"
        ? (value as AnyRecord)
        : {};

const asText = (value: unknown): string =>
    value === null || value === undefined ? "" : String(value);

const asArray = <T,>(value: unknown): T[] =>
    Array.isArray(value) ? (value as T[]) : [];

const toDateTimeLocal = (value: unknown): string => {
    if (!value) return "";

    const date = new Date(String(value));

    if (Number.isNaN(date.getTime())) return "";

    const offset = date.getTimezoneOffset();

    return new Date(date.getTime() - offset * 60_000)
        .toISOString()
        .slice(0, 16);
};

const firstDefined = (...values: unknown[]): unknown =>
    values.find((value) => value !== undefined && value !== null);

export default function IncidentWizard({
    incidentId,
    onSuccess,
    onCancel,
}: IncidentWizardProps) {
    const [form, setForm] = useState<IncidentFormState>(initialState);

    const [ships, setShips] = useState<ShipOption[]>([]);
    const [currentStep, setCurrentStep] = useState(0);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [submitting, setSubmitting] = useState(false);
    const [apiError, setApiError] = useState("");
    const [shipsLoadError, setShipsLoadError] = useState("");
    const [loadingIncident, setLoadingIncident] = useState(Boolean(incidentId));

    // ---  PDF Extraction State & Refs ---
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [isExtracting, setIsExtracting] = useState(false);


    // --- PDF Upload Handler ---
    const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        setIsExtracting(true);
        setApiError("");

        try {
            const response = await extractIncidentPdf(file);
            
            if (response.success && response.data) {
                populateFromExtraction(response.data);
            }
        } catch (error: any) {
            setApiError(
                error.response?.data?.message ??
                error.response?.data?.error ??
                "Failed to extract information from the PDF. Please try again."
            );
        } finally {
            setIsExtracting(false);
            if (fileInputRef.current) {
                fileInputRef.current.value = ""; // Reset input so the same file can be selected again
            }
        }
    };

    // ---  State Mapping Logic ---
    const populateFromExtraction = (extractedData: any) => {
        const details = extractedData.details || {};

        setForm((prev) => {
            // Helpers to prefer the extracted value if it exists, otherwise keep previous
            const updateText = (ext: any, prv: any) => ext ? asText(ext) : prv;
            const updateArray = (ext: any, prv: any) => Array.isArray(ext) && ext.length > 0 ? ext : prv;

            return {
                report: {
                    ...prev.report,
                    title: updateText(extractedData.title, prev.report.title),
                    incident_type: updateText(extractedData.incident_type, prev.report.incident_type),
                    severity: updateText(extractedData.severity, prev.report.severity),
                    priority: updateText(extractedData.priority, prev.report.priority),
                    occurred_at: extractedData.occurred_at ? toDateTimeLocal(extractedData.occurred_at) : prev.report.occurred_at,
                    description: updateText(extractedData.description, prev.report.description),
                    vessel_name_snapshot: updateText(details.vessel_name_snapshot, prev.report.vessel_name_snapshot),
                    asset_identifier: updateText(details.asset_identifier, prev.report.asset_identifier),
                    flag_or_managing_company: updateText(details.flag_or_managing_company, prev.report.flag_or_managing_company),
                    reporter_name_snapshot: updateText(details.reporter_name_snapshot, prev.report.reporter_name_snapshot),
                    reporter_rank: updateText(details.reporter_rank, prev.report.reporter_rank),
                    department: updateText(details.department, prev.report.department),
                    event_utc_offset: updateText(details.event_utc_offset, prev.report.event_utc_offset),
                },
                event: {
                    ...prev.event,
                    location_on_ship: updateText(extractedData.location_on_ship, prev.event.location_on_ship),
                    incident_categories: updateArray(details.incident_categories, prev.event.incident_categories),
                    event_chronology: updateArray(details.event_chronology, prev.event.event_chronology),
                    operating_conditions: updateText(details.operating_conditions, prev.event.operating_conditions),
                    actual_impacts: updateArray(details.actual_impacts, prev.event.actual_impacts),
                    potential_impacts: updateArray(details.potential_impacts, prev.event.potential_impacts),
                    injury_classification: updateText(details.injury_classification, prev.event.injury_classification),
                    operational_delay_hours: updateText(details.operational_delay_hours, prev.event.operational_delay_hours),
                    actual_effects_description: updateText(details.actual_effects_description, prev.event.actual_effects_description),
                    credible_worst_outcome: updateText(details.credible_worst_outcome, prev.event.credible_worst_outcome),
                },
                response: {
                    ...prev.response,
                    immediate_action: updateText(extractedData.immediate_action, prev.response.immediate_action),
                    master_notified_at: details.master_notified_at ? toDateTimeLocal(details.master_notified_at) : prev.response.master_notified_at,
                    stabilized_at: details.stabilized_at ? toDateTimeLocal(details.stabilized_at) : prev.response.stabilized_at,
                    ongoing_dangers: updateText(details.ongoing_dangers, prev.response.ongoing_dangers),
                    emt_convened_status: updateText(details.emt_convened_status, prev.response.emt_convened_status),
                    external_statements_review_status: updateText(details.external_statements_review_status, prev.response.external_statements_review_status),
                    notifications: updateArray(details.notifications?.recipients, prev.response.notifications),
                    notification_notes: updateText(details.notifications?.notes, prev.response.notification_notes),
                },
                evidence: {
                    ...prev.evidence,
                    evidence_items: updateArray(details.evidence_items, prev.evidence.evidence_items),
                    vdr_cctv_recording_window: updateText(details.vdr_cctv_recording_window, prev.evidence.vdr_cctv_recording_window),
                    investigation_leads: updateText(details.investigation_leads, prev.evidence.investigation_leads),
                    rca_method: updateText(details.rca_method, prev.evidence.rca_method),
                    direct_cause: updateText(details.direct_cause, prev.evidence.direct_cause),
                    contributing_conditions: updateText(details.contributing_conditions, prev.evidence.contributing_conditions),
                    root_cause: updateText(extractedData.root_cause, prev.evidence.root_cause),
                    lesson_learned: updateText(extractedData.lesson_learned, prev.evidence.lesson_learned),
                },
                capa: {
                    ...prev.capa,
                    immediate_correction: updateText(details.immediate_correction, prev.capa.immediate_correction),
                    capa_actions: updateArray(details.capa_actions, prev.capa.capa_actions),
                    corrective_action: updateText(extractedData.corrective_action, prev.capa.corrective_action),
                    preventive_action: updateText(extractedData.preventive_action, prev.capa.preventive_action),
                    pms_work_order_references: updateText(details.pms_work_order_references, prev.capa.pms_work_order_references),
                    purchase_requisition_references: updateText(details.purchase_requisition_references, prev.capa.purchase_requisition_references),
                    car_reference: updateText(details.car_reference, prev.capa.car_reference),
                    safety_meeting_at: details.safety_meeting_at ? toDateTimeLocal(details.safety_meeting_at) : prev.capa.safety_meeting_at,
                    safety_meeting_minutes_reference: updateText(details.safety_meeting_minutes_reference, prev.capa.safety_meeting_minutes_reference),
                    fleet_bulletin_lms_training_reference: updateText(details.fleet_bulletin_lms_training_reference, prev.capa.fleet_bulletin_lms_training_reference),
                },
                review: {
                    ...prev.review,
                    master_approval: updateText(details.master_approval, prev.review.master_approval),
                    safety_officer_approval: updateText(details.safety_officer_approval, prev.review.safety_officer_approval),
                    vessel_manager_approval: updateText(details.vessel_manager_approval, prev.review.vessel_manager_approval),
                    marine_manager_approval: updateText(details.marine_manager_approval, prev.review.marine_manager_approval),
                    marine_standards_approval: updateText(details.marine_standards_approval, prev.review.marine_standards_approval),
                    action_effectiveness_status: updateText(details.action_effectiveness_status, prev.review.action_effectiveness_status),
                    fleet_learning_status: updateText(details.fleet_learning_status, prev.review.fleet_learning_status),
                    closure_justification: updateText(details.closure_justification, prev.review.closure_justification),
                    status: updateText(extractedData.status, prev.review.status) || prev.review.status,
                    closed_at: extractedData.closed_at ? toDateTimeLocal(extractedData.closed_at) : prev.review.closed_at,
                }
            };
        });
    };

    // Load the selected incident when the wizard opens in edit mode.
    useEffect(() => {
        if (!incidentId) {
            setForm(initialState);
            setCurrentStep(0);
            setErrors({});
            setApiError("");
            setLoadingIncident(false);
            return;
        }

        let active = true;

        setLoadingIncident(true);
        setApiError("");
        setErrors({});
        setCurrentStep(0);

        const loadIncident = async () => {
            try {
                const response = await getIncidentById(incidentId);

                if (!active) return;

                // Supports common API response shapes:
                // { incident }, { data }, { result }, or the incident itself.
                const responseRecord = asRecord(response);

                const incident = asRecord(
                    firstDefined(
                        responseRecord.incident,
                        responseRecord.data,
                        responseRecord.result,
                        response,
                    ),
                );

                // Some APIs wrap the record inside data.incident.
                const normalizedIncident = asRecord(
                    firstDefined(
                        incident.incident,
                        incident.data,
                        incident,
                    ),
                );

                const details = asRecord(
                    firstDefined(
                        normalizedIncident.details,
                        normalizedIncident.incident_report_details,
                        normalizedIncident.incidentReportDetails,
                    ),
                );

                const loadedState: IncidentFormState = {
                    report: {
                        ...initialReportDetails,

                        title: asText(normalizedIncident.title),
                        incident_type: asText(
                            normalizedIncident.incident_type,
                        ),
                        severity: asText(normalizedIncident.severity),
                        priority: asText(normalizedIncident.priority),

                        ship_id:
                            normalizedIncident.ship_id === null ||
                                normalizedIncident.ship_id === undefined
                                ? null
                                : Number(normalizedIncident.ship_id),

                        occurred_at: toDateTimeLocal(
                            normalizedIncident.occurred_at,
                        ),

                        description: asText(
                            normalizedIncident.description,
                        ),

                        vessel_name_snapshot: asText(
                            details.vessel_name_snapshot,
                        ),

                        asset_identifier: asText(
                            details.asset_identifier,
                        ),

                        flag_or_managing_company: asText(
                            details.flag_or_managing_company,
                        ),

                        reporter_name_snapshot: asText(
                            details.reporter_name_snapshot,
                        ),

                        reporter_rank: asText(details.reporter_rank),
                        department: asText(details.department),

                        event_utc_offset: asText(
                            details.event_utc_offset,
                        ),
                    },

                    event: {
                        ...initialState.event,

                        location_on_ship: asText(
                            normalizedIncident.location_on_ship,
                        ),

                        incident_categories: asArray(
                            details.incident_categories,
                        ),

                        event_chronology: asArray(
                            details.event_chronology,
                        ),

                        operating_conditions: asText(
                            details.operating_conditions,
                        ),

                        actual_impacts: asArray(details.actual_impacts),
                        potential_impacts: asArray(
                            details.potential_impacts,
                        ),

                        injury_classification: asText(
                            details.injury_classification,
                        ),

                        operational_delay_hours:
                            details.operational_delay_hours === null ||
                                details.operational_delay_hours === undefined
                                ? ""
                                : asText(details.operational_delay_hours),

                        actual_effects_description: asText(
                            details.actual_effects_description,
                        ),

                        credible_worst_outcome: asText(
                            details.credible_worst_outcome,
                        ),
                    },

                    response: {
                        ...initialState.response,

                        immediate_action: asText(
                            normalizedIncident.immediate_action,
                        ),

                        master_notified_at: toDateTimeLocal(
                            details.master_notified_at,
                        ),

                        stabilized_at: toDateTimeLocal(
                            details.stabilized_at,
                        ),

                        ongoing_dangers: asText(details.ongoing_dangers),

                        emt_convened_status: asText(
                            details.emt_convened_status,
                        ),

                        external_statements_review_status: asText(
                            details.external_statements_review_status,
                        ),

                        notifications: (() => {
                            const savedNotifications = details.notifications;

                            // New format: { recipients: string[], notes: string }
                            if (
                                savedNotifications !== null &&
                                typeof savedNotifications === "object" &&
                                !Array.isArray(savedNotifications)
                            ) {
                                const notificationRecord = asRecord(savedNotifications);

                                return asArray<unknown>(notificationRecord.recipients).filter(
                                    (item): item is string => typeof item === "string"
                                );
                            }

                            // Backward compatibility with the old string[] format.
                            if (Array.isArray(savedNotifications)) {
                                return savedNotifications.filter(
                                    (item): item is string => typeof item === "string"
                                );
                            }

                            return [];
                        })(),

                        notification_notes: (() => {
                            const savedNotifications = details.notifications;

                            if (
                                savedNotifications !== null &&
                                typeof savedNotifications === "object" &&
                                !Array.isArray(savedNotifications)
                            ) {
                                const notificationRecord = asRecord(savedNotifications);

                                return typeof notificationRecord.notes === "string"
                                    ? notificationRecord.notes
                                    : "";
                            }

                            return "";
                        })(),
                    },

                    evidence: {
                        ...initialState.evidence,

                        evidence_items: asArray(details.evidence_items),

                        vdr_cctv_recording_window: asText(
                            details.vdr_cctv_recording_window,
                        ),

                        investigation_leads: asText(
                            details.investigation_leads,
                        ),

                        rca_method: asText(details.rca_method),
                        direct_cause: asText(details.direct_cause),

                        contributing_conditions: asText(
                            details.contributing_conditions,
                        ),

                        root_cause: asText(
                            normalizedIncident.root_cause,
                        ),

                        lesson_learned: asText(
                            normalizedIncident.lesson_learned,
                        ),
                    },

                    capa: {
                        ...initialState.capa,

                        immediate_correction: asText(
                            details.immediate_correction,
                        ),

                        capa_actions: asArray(details.capa_actions),

                        corrective_action: asText(
                            normalizedIncident.corrective_action,
                        ),

                        preventive_action: asText(
                            normalizedIncident.preventive_action,
                        ),

                        pms_work_order_references: asText(
                            details.pms_work_order_references,
                        ),

                        purchase_requisition_references: asText(
                            details.purchase_requisition_references,
                        ),

                        car_reference: asText(details.car_reference),

                        safety_meeting_at: toDateTimeLocal(
                            details.safety_meeting_at,
                        ),

                        safety_meeting_minutes_reference: asText(
                            details.safety_meeting_minutes_reference,
                        ),

                        fleet_bulletin_lms_training_reference: asText(
                            details.fleet_bulletin_lms_training_reference,
                        ),
                    },

                    review: {
                        ...initialState.review,

                        master_approval: asText(details.master_approval),

                        safety_officer_approval: asText(
                            details.safety_officer_approval,
                        ),

                        vessel_manager_approval: asText(
                            details.vessel_manager_approval,
                        ),

                        marine_manager_approval: asText(
                            details.marine_manager_approval,
                        ),

                        marine_standards_approval: asText(
                            details.marine_standards_approval,
                        ),

                        action_effectiveness_status: asText(
                            details.action_effectiveness_status,
                        ),

                        fleet_learning_status: asText(
                            details.fleet_learning_status,
                        ),

                        closure_justification: asText(
                            details.closure_justification,
                        ),

                        status:
                            asText(normalizedIncident.status) || "Open",

                        closed_at: toDateTimeLocal(
                            normalizedIncident.closed_at,
                        ),
                    },
                };

                setForm(loadedState);
            } catch (error: unknown) {
                if (!active) return;

                const responseError = error as {
                    response?: {
                        data?: {
                            message?: string;
                            error?: string;
                        };
                    };
                    message?: string;
                };

                setApiError(
                    responseError.response?.data?.message ??
                    responseError.response?.data?.error ??
                    responseError.message ??
                    "Unable to load this incident. Please try again.",
                );
            } finally {
                if (active) setLoadingIncident(false);
            }
        };

        void loadIncident();

        return () => {
            active = false;
        };
    }, [incidentId]);

    // Ship options are optional; failure to load them must not prevent
    // users from reporting an incident without selecting a ship.
    useEffect(() => {
        let active = true;

        fetchShipOptions()
            .then((rows) => {
                if (!active) return;

                const normalized: ShipOption[] = (
                    Array.isArray(rows) ? rows : []
                )
                    .map((ship) => ({
                        ship_id: Number(ship.ship_id),
                        ship_name: String(ship.ship_name ?? ""),
                    }))
                    .filter(
                        (ship) =>
                            Number.isFinite(ship.ship_id) &&
                            ship.ship_id > 0 &&
                            ship.ship_name.trim() !== ""
                    );

                setShips(normalized);
                setShipsLoadError("");
            })
            .catch((error: unknown) => {
                console.error("Failed to load ship options:", error);

                if (active) {
                    setShips([]);
                    setShipsLoadError(
                        "Ship options could not be loaded. You can still report an incident without selecting a ship.",
                    );
                }
            });

        return () => {
            active = false;
        };
    }, []);

    // Update a field while preserving all other form values.
    const updateSection = <
        S extends keyof IncidentFormState,
        K extends keyof IncidentFormState[S],
    >(
        section: S,
        field: K,
        value: IncidentFormState[S][K],
    ) => {
        setForm((previous) => ({
            ...previous,
            [section]: {
                ...previous[section],
                [field]: value,
            },
        }));

        setErrors((previous) => {
            const next = { ...previous };
            delete next[String(field)];
            return next;
        });

        setApiError("");
    };

    const validateStep = (step: number): boolean => {
        const nextErrors: Record<string, string> = {};

        if (step === 0) {
            if (!form.report.title.trim()) {
                nextErrors.title = "Event title is required.";
            }

            if (!form.report.incident_type) {
                nextErrors.incident_type = "Select an event type.";
            }

            if (!form.report.occurred_at) {
                nextErrors.occurred_at =
                    "Event date and time is required.";
            } else if (
                Number.isNaN(
                    new Date(form.report.occurred_at).getTime(),
                )
            ) {
                nextErrors.occurred_at =
                    "Enter a valid event date and time.";
            }

            if (!form.report.description.trim()) {
                nextErrors.description =
                    "Initial event summary is required.";
            }

            // Ship selection is optional.
            const selectedShipId = form.report.ship_id;

            if (
                selectedShipId !== null &&
                selectedShipId !== undefined &&
                (
                    !Number.isFinite(Number(selectedShipId)) ||
                    !ships.some(
                        (ship) =>
                            ship.ship_id === Number(selectedShipId),
                    )
                )
            ) {
                nextErrors.ship_id =
                    "Select a valid ship or leave this field empty.";
            }
        }

        if (step === 1) {
            const delay = form.event.operational_delay_hours;

            if (
                delay.trim() !== "" &&
                (
                    !Number.isFinite(Number(delay)) ||
                    Number(delay) < 0
                )
            ) {
                nextErrors.operational_delay_hours =
                    "Enter a valid non-negative number.";
            }
        }

        if (
            step === 2 &&
            !form.response.immediate_action.trim()
        ) {
            nextErrors.immediate_action =
                "Describe the immediate action taken, or enter None if not applicable.";
        }

        setErrors(nextErrors);

        return Object.keys(nextErrors).length === 0;
    };

    const goNext = () => {
        if (!validateStep(currentStep)) return;

        setCurrentStep((step) =>
            Math.min(step + 1, STEP_NAMES.length - 1),
        );

        setApiError("");
    };

    const goPrevious = () => {
        setCurrentStep((step) => Math.max(step - 1, 0));
        setErrors({});
        setApiError("");
    };

    const toIso = (value: string): string | null => {
        if (!value) return null;

        const date = new Date(value);

        return Number.isNaN(date.getTime())
            ? null
            : date.toISOString();
    };

    const handleSubmit = async () => {
        // Revalidate required fields before submitting.
        if (!validateStep(0)) {
            setCurrentStep(0);
            return;
        }

        if (!validateStep(1)) {
            setCurrentStep(1);
            return;
        }

        if (!validateStep(2)) {
            setCurrentStep(2);
            return;
        }

        const occurredAt = new Date(form.report.occurred_at);

        if (Number.isNaN(occurredAt.getTime())) {
            setCurrentStep(0);

            setErrors({
                occurred_at: "Enter a valid event date and time.",
            });

            return;
        }

        const selectedShipId = form.report.ship_id;

        // Empty ship selection becomes null, not NaN or an empty string.
        const shipId =
            selectedShipId === null ||
                selectedShipId === undefined
                ? null
                : Number(selectedShipId);

        if (
            shipId !== null &&
            (
                !Number.isFinite(shipId) ||
                !ships.some((ship) => ship.ship_id === shipId)
            )
        ) {
            setCurrentStep(0);

            setErrors({
                ship_id:
                    "Select a valid ship or leave this field empty.",
            });

            return;
        }

        const rawDelay =
            form.event.operational_delay_hours.trim();

        const delayHours =
            rawDelay === "" ? null : Number(rawDelay);

        if (
            delayHours !== null &&
            (
                !Number.isFinite(delayHours) ||
                delayHours < 0
            )
        ) {
            setCurrentStep(1);

            setErrors({
                operational_delay_hours:
                    "Enter a valid non-negative number.",
            });

            return;
        }

        const details: Record<string, unknown> = {
            vessel_name_snapshot:
                form.report.vessel_name_snapshot.trim() || null,

            asset_identifier:
                form.report.asset_identifier.trim() || null,

            flag_or_managing_company:
                form.report.flag_or_managing_company.trim() || null,

            reporter_name_snapshot:
                form.report.reporter_name_snapshot.trim() || null,

            reporter_rank:
                form.report.reporter_rank.trim() || null,

            department:
                form.report.department.trim() || null,

            event_utc_offset:
                form.report.event_utc_offset.trim() || null,

            incident_categories:
                form.event.incident_categories,

            event_chronology:
                form.event.event_chronology,

            operating_conditions:
                form.event.operating_conditions.trim() || null,

            actual_impacts:
                form.event.actual_impacts,

            potential_impacts:
                form.event.potential_impacts,

            injury_classification:
                form.event.injury_classification || null,

            operational_delay_hours: delayHours,

            actual_effects_description:
                form.event.actual_effects_description.trim() || null,

            credible_worst_outcome:
                form.event.credible_worst_outcome.trim() || null,

            master_notified_at:
                toIso(form.response.master_notified_at),

            stabilized_at:
                toIso(form.response.stabilized_at),

            ongoing_dangers:
                form.response.ongoing_dangers.trim() || null,

            emt_convened_status:
                form.response.emt_convened_status || null,

            external_statements_review_status:
                form.response.external_statements_review_status || null,

            notifications: {
                recipients: form.response.notifications,
                notes: form.response.notification_notes.trim(),
            },

            evidence_items:
                form.evidence.evidence_items,

            vdr_cctv_recording_window:
                form.evidence.vdr_cctv_recording_window.trim() || null,

            investigation_leads:
                form.evidence.investigation_leads.trim() || null,

            rca_method:
                form.evidence.rca_method || null,

            direct_cause:
                form.evidence.direct_cause.trim() || null,

            contributing_conditions:
                form.evidence.contributing_conditions.trim() || null,

            immediate_correction:
                form.capa.immediate_correction.trim() || null,

            capa_actions:
                form.capa.capa_actions,

            pms_work_order_references:
                form.capa.pms_work_order_references.trim() || null,

            purchase_requisition_references:
                form.capa.purchase_requisition_references.trim() || null,

            car_reference:
                form.capa.car_reference.trim() || null,

            safety_meeting_at:
                toIso(form.capa.safety_meeting_at),

            safety_meeting_minutes_reference:
                form.capa.safety_meeting_minutes_reference.trim() || null,

            fleet_bulletin_lms_training_reference:
                form.capa.fleet_bulletin_lms_training_reference.trim() ||
                null,

            master_approval:
                form.review.master_approval || null,

            safety_officer_approval:
                form.review.safety_officer_approval || null,

            vessel_manager_approval:
                form.review.vessel_manager_approval || null,

            marine_manager_approval:
                form.review.marine_manager_approval || null,

            marine_standards_approval:
                form.review.marine_standards_approval || null,

            action_effectiveness_status:
                form.review.action_effectiveness_status || null,

            fleet_learning_status:
                form.review.fleet_learning_status || null,

            closure_justification:
                form.review.closure_justification.trim() || null,
        };

        const payload = {
            ship_id: shipId,
            visible_to_ship_only: shipId !== null,

            title: form.report.title.trim(),
            description: form.report.description.trim(),

            incident_type: form.report.incident_type,
            severity: form.report.severity || null,
            priority: form.report.priority || null,

            location_on_ship:
                form.event.location_on_ship.trim() || null,

            immediate_action:
                form.response.immediate_action.trim() || null,

            root_cause:
                form.evidence.root_cause.trim() || null,

            lesson_learned:
                form.evidence.lesson_learned.trim() || null,

            corrective_action:
                form.capa.corrective_action.trim() || null,

            preventive_action:
                form.capa.preventive_action.trim() || null,

            status: form.review.status || "Open",

            occurred_at: occurredAt.toISOString(),

            closed_at:
                form.review.status === "Closed"
                    ? toIso(form.review.closed_at)
                    : null,

            details,
        };

        setSubmitting(true);
        setApiError("");

        try {
            if (incidentId) {
                // Edit mode: update the selected incident.
                // The backend update endpoint must persist the details object.
                await updateIncident(incidentId, payload);
            } else {
                // Create mode: create a new incident.
                await createIncident(payload);
            }

            onSuccess?.();
        } catch (error: unknown) {
            const responseError = error as {
                response?: {
                    data?: {
                        message?: string;
                        error?: string;
                    };
                };
                message?: string;
            };

            setApiError(
                responseError.response?.data?.message ??
                responseError.response?.data?.error ??
                responseError.message ??
                "Unable to submit the incident. Please try again.",
            );
        } finally {
            setSubmitting(false);
        }
    };

    const selectedShip = ships.find(
        (ship) =>
            ship.ship_id === Number(form.report.ship_id),
    );

    return (
        <div className="mx-auto w-full max-w-6xl rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6 lg:p-8">
            <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">
                        {incidentId
                            ? "Edit Incident"
                            : "Report an Incident"}
                    </h1>

                    <p className="mt-1 text-sm text-slate-500">
                        {incidentId
                            ? "Update the incident details below and save your changes."
                            : "Complete each section before submitting the report. Ship selection is optional."}
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    {/* --- NEW: Hidden file input and Autofill button --- */}
                    {!incidentId && (
                        <>
                            <input 
                                type="file" 
                                accept="application/pdf" 
                                className="hidden" 
                                ref={fileInputRef} 
                                onChange={handleFileUpload} 
                            />
                            <button
                                type="button"
                                onClick={() => fileInputRef.current?.click()}
                                disabled={isExtracting || submitting}
                                className="rounded-lg bg-indigo-50 text-indigo-700 font-semibold border border-indigo-200 px-4 py-2 text-sm hover:bg-indigo-100 disabled:opacity-50 flex items-center gap-2 transition"
                            >
                                {isExtracting ? (
                                    <>
                                        <div className="w-4 h-4 border-2 border-indigo-700 border-t-transparent rounded-full animate-spin" />
                                        Extracting...
                                    </>
                                ) : (
                                    "✨ Autofill from PDF"
                                )}
                            </button>
                        </>
                    )}

                    {onCancel && (
                        <button
                            type="button"
                            onClick={onCancel}
                            disabled={submitting || isExtracting}
                            className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium hover:bg-slate-50 disabled:opacity-50 transition"
                        >
                            Cancel
                        </button>
                    )}
                </div>








                {onCancel && (
                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={submitting}
                        className="rounded-lg border border-slate-300 px-3 py-2 text-sm hover:bg-slate-50 disabled:opacity-50"
                    >
                        Cancel
                    </button>
                )}
            </div>

            <IncidentStepper
                steps={STEP_NAMES}
                currentStep={currentStep}
            />

            {shipsLoadError && (
                <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
                    {shipsLoadError}
                </div>
            )}

            {apiError && (
                <div
                    role="alert"
                    className="mb-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                >
                    {apiError}
                </div>
            )}

            {loadingIncident ? (
                <div className="flex min-h-[300px] items-center justify-center">
                    <div className="text-center">
                        <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-4 border-emerald-600 border-t-transparent" />

                        <p className="text-sm text-slate-600">
                            Loading incident details…
                        </p>
                    </div>
                </div>
            ) : apiError && incidentId ? (
                <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                    The incident could not be loaded. Please retry or cancel
                    and select the incident again.
                    <button
                        type="button"
                        onClick={() => {
                            setApiError("");
                            setLoadingIncident(true);
                            // Trigger the incident loading effect by remounting
                            // the wizard from the parent if retry is required.
                        }}
                        className="ml-2 underline"
                    >
                        Dismiss
                    </button>
                </div>
            ) : (
                <div className="min-h-[300px]">
                    {currentStep === 0 && (
                        <ReportDetailsStep
                            value={form.report}
                            ships={ships}
                            errors={
                                errors as Partial<
                                    Record<keyof ReportDetailsData, string>
                                >
                            }
                            onChange={(field, value) =>
                                updateSection(
                                    "report",
                                    field,
                                    value as never,
                                )
                            }
                        />
                    )}

                    {currentStep === 1 && (
                        <EventImpactsStep
                            value={form.event}
                            onChange={(field, value) =>
                                updateSection("event", field, value)
                            }
                        />
                    )}

                    {currentStep === 2 && (
                        <ResponseAlertsStep
                            value={form.response}
                            onChange={(field, value) =>
                                updateSection("response", field, value)
                            }
                        />
                    )}

                    {currentStep === 3 && (
                        <EvidenceRcaStep
                            value={form.evidence}
                            onChange={(field, value) =>
                                updateSection("evidence", field, value)
                            }
                        />
                    )}

                    {currentStep === 4 && (
                        <CapaPmsStep
                            value={form.capa}
                            onChange={(field, value) =>
                                updateSection("capa", field, value)
                            }
                        />
                    )}

                    {currentStep === 5 && (
                        <ReviewClosureStep
                            value={form.review}
                            summary={{
                                title: form.report.title,
                                incident_type: form.report.incident_type,
                                severity: form.report.severity,
                                ship_name: selectedShip?.ship_name,
                                occurred_at: form.report.occurred_at,
                                description: form.report.description,
                            }}
                            onChange={(field, value) =>
                                updateSection("review", field, value)
                            }
                        />
                    )}
                </div>
            )}

            {!loadingIncident && !(apiError && incidentId) && (
                <WizardNavigation
                    currentStep={currentStep}
                    totalSteps={STEP_NAMES.length}
                    submitting={submitting || loadingIncident}
                    onPrevious={goPrevious}
                    onNext={goNext}
                    onSubmit={handleSubmit}
                />
            )}

            <p className="mt-4 text-xs text-slate-500">
                Your entries remain available when navigating between steps.
                {incidentId
                    ? " You can save changes to this incident with or without a selected ship."
                    : " You can submit an incident with or without a selected ship."}
            </p>
        </div>
    );
}