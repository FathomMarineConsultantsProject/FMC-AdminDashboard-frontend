import { useCallback, useEffect, useState } from "react";

import {
    AlertTriangle,
    MapPin,
    CalendarDays,
    Eye,
    Pencil,
    RefreshCw,
    ClipboardList,
    LayoutDashboard,
    GraduationCap,
    Check,
    X,
    Play,
    Plus,
    Loader2,
    Trash2,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import { getDecodedToken } from "@/config/auth";

import { ConfirmDeleteModal } from "@/components/layout/ConfirmDeleteModal";

import {
    getIncidents,
    requestIncidentTraining,
    deleteIncident,
} from "@/features/incident/api";

import type { IncidentList } from "@/features/incident/types";

// ============================================================
// Types
// ============================================================

type TrainingFormat = "2D" | "3D" | "Immersive";

interface RequestFeedback {
    incidentId: string;
    message: string;
    success: boolean;
}

interface IncidentLinkedTraining {
    mapping_id: string | number;
    course_id: string | number;
    title: string;
    department: string;
    company_id: string | null;
    status: "draft" | "published" | "archived";
    scope: "global" | "company";
    is_deleted: boolean;
}

interface IncidentTrainingStatus {
    incident_id: string;
    global_training: IncidentLinkedTraining | null;
    company_training: IncidentLinkedTraining | null;
    active_training: IncidentLinkedTraining | null;
    has_global_training: boolean;
    has_company_training: boolean;

    actions: {
        can_create_global_training: boolean;
        can_create_company_training: boolean;
        can_start_training: boolean;
    };
}

type IncidentListWithTraining = IncidentList & {
    training_status?: IncidentTrainingStatus;
};

// ============================================================
// Component
// ============================================================

export default function IncidentListCards() {

    const navigate = useNavigate();

    // ========================================================
    // Role Check
    // ========================================================

    const user = getDecodedToken();

    const isSuperAdmin = Number(user?.role_id) === 1;

    // ========================================================
    // Incident states
    // ========================================================

    const [incidents, setIncidents] =
        useState<IncidentListWithTraining[]>([]);

    const [loading, setLoading] = useState(true);

    const [refreshing, setRefreshing] = useState(false);

    const [error, setError] = useState("");

    // ========================================================
    // Delete Incident States
    // ========================================================

    const [incidentToDelete, setIncidentToDelete] = useState<{
        incidentId: string;
        title: string;
    } | null>(null);

    const [isDeleting, setIsDeleting] = useState(false);

    const [deleteFeedback, setDeleteFeedback] = useState<{
        message: string;
        success: boolean;
    } | null>(null);

    // ========================================================
    // Fathom Marine training request states
    // ========================================================

    const [activeRequestIncidentId, setActiveRequestIncidentId] =
        useState<string | null>(null);

    const [selectedFormats, setSelectedFormats] =
        useState<TrainingFormat[]>([]);

    const [submittingIncidentId, setSubmittingIncidentId] =
        useState<string | null>(null);

    const [requestFeedback, setRequestFeedback] =
        useState<RequestFeedback | null>(null);

    // ========================================================
    // Fetch incidents with training status
    // ========================================================

    const fetchIncidents = useCallback(
        async (isRefresh = false) => {

            if (isRefresh) {
                setRefreshing(true);
            } else {
                setLoading(true);
            }

            setError("");

            try {

                const data = await getIncidents();

                setIncidents(
                    Array.isArray(data) ? data : []
                );

            } catch (err) {

                console.error(
                    "Failed to fetch incidents:",
                    err
                );

                setError(
                    "Unable to load incidents. Please try again."
                );

            } finally {

                setLoading(false);
                setRefreshing(false);
            }
        },
        []
    );

    useEffect(() => {
        void fetchIncidents();
    }, [fetchIncidents]);

    // ========================================================
    // Open Delete Confirmation Modal
    // ========================================================

    const handleOpenDeleteModal = (
        incidentId: string,
        title: string
    ) => {

        // Only Super Admin can delete
        if (
            !isSuperAdmin ||
            isDeleting ||
            refreshing ||
            submittingIncidentId !== null
        ) {
            return;
        }

        setDeleteFeedback(null);

        setIncidentToDelete({
            incidentId,
            title,
        });
    };

    // ========================================================
    // Close Delete Confirmation Modal
    // ========================================================

    const handleCloseDeleteModal = () => {

        if (isDeleting) return;

        setIncidentToDelete(null);
    };

    // ========================================================
    // Delete Incident
    // ========================================================

    const handleDeleteIncident = async () => {

        // Prevent unauthorized deletion
        if (
            !isSuperAdmin ||
            !incidentToDelete ||
            isDeleting ||
            refreshing ||
            submittingIncidentId !== null
        ) {
            return;
        }

        const { incidentId } = incidentToDelete;

        setIsDeleting(true);
        setDeleteFeedback(null);

        try {

            await deleteIncident(incidentId);

            // Remove incident only after successful API response
            setIncidents((previous) =>
                previous.filter(
                    (incident) =>
                        incident.incident_id !== incidentId
                )
            );

            // Clear related training request states
            if (activeRequestIncidentId === incidentId) {

                setActiveRequestIncidentId(null);
                setSelectedFormats([]);
            }

            setRequestFeedback((previous) =>
                previous?.incidentId === incidentId
                    ? null
                    : previous
            );

            setDeleteFeedback({
                message: "Incident deleted successfully.",
                success: true,
            });

        } catch (err) {

            console.error(
                "Failed to delete incident:",
                err
            );

            const apiError = err as {
                response?: {
                    data?: {
                        error?: string;
                        message?: string;
                    };
                };
            };

            setDeleteFeedback({
                message:
                    apiError?.response?.data?.error ||
                    apiError?.response?.data?.message ||
                    "Failed to delete incident. Please try again.",

                success: false,
            });

        } finally {

            setIncidentToDelete(null);
            setIsDeleting(false);
        }
    };

    // ========================================================
    // Create training by incident
    // ========================================================

    const handleCreateTrainingByIncident = (
        incidentId: string
    ) => {

        const params = new URLSearchParams({
            incidentId,
        });

        navigate(
            `/training/createTraining?${params.toString()}`
        );
    };

    // ========================================================
    // Start training by incident
    // ========================================================

    const handleStartTrainingByIncident = (
        courseId: string | number
    ) => {

        if (!courseId) return;

        navigate(
            `/training/view/${encodeURIComponent(
                String(courseId)
            )}`
        );
    };

    // ========================================================
    // Open Fathom Marine training request selector
    // ========================================================

    const handleOpenTrainingRequest = (
        incidentId: string
    ) => {

        setActiveRequestIncidentId(incidentId);
        setSelectedFormats([]);
        setRequestFeedback(null);
    };

    // ========================================================
    // Close training request selector
    // ========================================================

    const handleCloseTrainingRequest = () => {

        setActiveRequestIncidentId(null);
        setSelectedFormats([]);
    };

    // ========================================================
    // Select / deselect training formats
    // ========================================================

    const handleToggleFormat = (
        format: TrainingFormat
    ) => {

        setSelectedFormats((previous) =>
            previous.includes(format)
                ? previous.filter(
                    (item) => item !== format
                )
                : [...previous, format]
        );
    };

    // ========================================================
    // Submit Fathom Marine training request
    // ========================================================

    const handleSubmitTrainingRequest = async (
        incidentId: string
    ) => {

        if (submittingIncidentId !== null) {
            return;
        }

        if (selectedFormats.length === 0) {

            setRequestFeedback({
                incidentId,
                message: "Please select at least one training format.",
                success: false,
            });

            return;
        }

        try {

            setSubmittingIncidentId(incidentId);
            setRequestFeedback(null);

            await requestIncidentTraining(
                incidentId,
                selectedFormats
            );

            setRequestFeedback({
                incidentId,
                message: "Training request submitted successfully.",
                success: true,
            });

            setActiveRequestIncidentId(null);
            setSelectedFormats([]);

        } catch (err) {

            console.error(
                "Failed to request training:",
                err
            );

            const apiError = err as {
                response?: {
                    data?: {
                        error?: string;
                        message?: string;
                    };
                };
            };

            setRequestFeedback({
                incidentId,

                message:
                    apiError?.response?.data?.error ||
                    apiError?.response?.data?.message ||
                    "Unable to submit training request. Please try again.",

                success: false,
            });

        } finally {

            setSubmittingIncidentId(null);
        }
    };

    // ========================================================
    // Severity styling
    // ========================================================

    const getSeverityStyle = (
        severity?: string | null
    ) => {

        switch (severity?.toLowerCase()) {

            case "critical":
                return "bg-red-100 text-red-800 ring-red-200";

            case "high":
                return "bg-orange-100 text-orange-800 ring-orange-200";

            case "medium":
                return "bg-amber-100 text-amber-800 ring-amber-200";

            case "low":
                return "bg-emerald-100 text-emerald-800 ring-emerald-200";

            default:
                return "bg-slate-100 text-slate-700 ring-slate-200";
        }
    };

    // ========================================================
    // Status styling
    // ========================================================

    const getStatusStyle = (
        status?: string | null
    ) => {

        switch (status?.toLowerCase()) {

            case "closed":
            case "resolved":
                return "bg-emerald-50 text-emerald-700 ring-emerald-200";

            case "under investigation":
                return "bg-blue-50 text-blue-700 ring-blue-200";

            case "reported":
            case "open":
                return "bg-amber-50 text-amber-700 ring-amber-200";

            default:
                return "bg-slate-100 text-slate-700 ring-slate-200";
        }
    };

    // ========================================================
    // Date formatting
    // ========================================================

    const formatDate = (
        date?: string | null
    ) => {

        if (!date) return "Not available";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return "Not available";
        }

        return parsedDate.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
    };

    // ========================================================
    // Loading state
    // ========================================================

    if (loading) {

        return (
            <div className="flex min-h-64 flex-col items-center justify-center rounded-xl border border-slate-200 bg-white">

                <div className="h-9 w-9 animate-spin rounded-full border-4 border-emerald-600 border-t-transparent" />

                <p className="mt-4 text-sm font-medium text-slate-500">
                    Loading incidents...
                </p>

            </div>
        );
    }

    // ========================================================
    // Error state
    // ========================================================

    if (error && incidents.length === 0) {

        return (
            <div className="rounded-xl border border-red-200 bg-red-50 p-6">

                <div className="flex items-start gap-3">

                    <AlertTriangle
                        className="mt-0.5 shrink-0 text-red-600"
                        size={22}
                    />

                    <div className="flex-1">

                        <h3 className="font-semibold text-red-800">
                            Failed to load incidents
                        </h3>

                        <p className="mt-1 text-sm text-red-700">
                            {error}
                        </p>

                        <button
                            type="button"
                            onClick={() => void fetchIncidents()}
                            className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
                        >
                            Try Again
                        </button>

                    </div>

                </div>

            </div>
        );
    }

    // ========================================================
    // Main Component
    // ========================================================

    return (

        <section className="w-full min-w-0 space-y-5">

            {/* Header */}

            <div className="flex flex-wrap items-center justify-between gap-3">

                <div>

                    <h2 className="text-xl font-bold text-slate-900">
                        Incident Reports
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                        View and manage reported incidents.
                    </p>

                </div>

                <button
                    type="button"
                    onClick={() => void fetchIncidents(true)}
                    disabled={
                        refreshing ||
                        isDeleting ||
                        incidentToDelete !== null
                    }
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
                >

                    <RefreshCw
                        size={16}
                        className={refreshing ? "animate-spin" : ""}
                    />

                    Refresh

                </button>

            </div>

            {/* =================================================
                Delete Incident Feedback
            ================================================== */}

            {deleteFeedback && (

                <div
                    role={deleteFeedback.success ? "status" : "alert"}
                    className={`
                        flex items-center justify-between
                        gap-3 rounded-lg border px-4 py-3
                        text-sm font-medium
                        ${
                            deleteFeedback.success
                                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                                : "border-red-200 bg-red-50 text-red-700"
                        }
                    `}
                >

                    <span className="flex items-center gap-2">

                        {deleteFeedback.success ? (

                            <Check size={16} />

                        ) : (

                            <AlertTriangle size={16} />

                        )}

                        {deleteFeedback.message}

                    </span>

                    <button
                        type="button"
                        onClick={() => setDeleteFeedback(null)}
                        aria-label="Dismiss deletion feedback"
                        className="shrink-0 rounded p-1 hover:bg-slate-100"
                    >

                        <X size={16} />

                    </button>

                </div>

            )}

            {/* Fetch error */}

            {error && incidents.length > 0 && (

                <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">

                    {error} Showing the previously loaded incidents.

                </div>

            )}

            {/* =================================================
                Summary Cards
            ================================================== */}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">

                {/* Total Incidents */}

                <div className="rounded-xl border border-slate-200 bg-white p-4">

                    <p className="text-sm text-slate-500">
                        Total Incidents
                    </p>

                    <p className="mt-1 text-2xl font-bold text-slate-900">
                        {incidents.length}
                    </p>

                </div>

                {/* High / Critical */}

                <div className="rounded-xl border border-slate-200 bg-white p-4">

                    <p className="text-sm text-slate-500">
                        High / Critical
                    </p>

                    <p className="mt-1 text-2xl font-bold text-red-600">

                        {
                            incidents.filter((incident) =>
                                ["high", "critical"].includes(
                                    incident.severity?.toLowerCase() ?? ""
                                )
                            ).length
                        }

                    </p>

                </div>

                {/* Open Incidents */}

                <div className="rounded-xl border border-slate-200 bg-white p-4">

                    <p className="text-sm text-slate-500">
                        Open Incidents
                    </p>

                    <p className="mt-1 text-2xl font-bold text-amber-600">

                        {
                            incidents.filter((incident) =>
                                !["closed", "resolved"].includes(
                                    incident.status?.toLowerCase() ?? ""
                                )
                            ).length
                        }

                    </p>

                </div>

            </div>

            {/* =================================================
                Incident List
            ================================================== */}

            {incidents.length === 0 ? (

                <div className="rounded-xl border border-dashed border-slate-300 bg-white px-5 py-14 text-center">

                    <ClipboardList
                        size={40}
                        className="mx-auto text-slate-400"
                    />

                    <h3 className="mt-4 text-sm font-semibold text-slate-800">
                        No incidents found
                    </h3>

                    <p className="mt-1 text-sm text-slate-500">
                        Report an incident to see it listed here.
                    </p>

                </div>

            ) : (

                <div className="space-y-4">

                    {incidents.map((incident) => {

                        const incidentId = incident.incident_id;

                        if (!incidentId) return null;

                        // ====================================
                        // Training Status
                        // ====================================

                        const trainingStatus =
                            incident.training_status;

                        const actions =
                            trainingStatus?.actions;

                        const trainingStatusError =
                            !trainingStatus;

                        const isTrainingStatusLoading =
                            refreshing;

                        const activeTraining =
                            trainingStatus?.active_training;

                        const globalTraining =
                            trainingStatus?.global_training;

                        const companyTraining =
                            trainingStatus?.company_training;

                        // ====================================
                        // Check existing training
                        // ====================================

                        const hasGlobalTraining = Boolean(
                            trainingStatus?.has_global_training ||
                            globalTraining
                        );

                        const hasCompanyTraining = Boolean(
                            trainingStatus?.has_company_training ||
                            companyTraining
                        );

                        // ====================================
                        // Global training creation permission
                        // ====================================

                        const canCreateGlobalTraining = Boolean(
                            actions?.can_create_global_training &&
                            !hasGlobalTraining
                        );

                        // ====================================
                        // Company training creation permission
                        // ====================================

                        const canCreateCompanyTraining = Boolean(
                            actions?.can_create_company_training &&
                            !hasCompanyTraining
                        );

                        // ====================================
                        // Create training permission
                        // ====================================

                        const canCreateTraining =
                            canCreateGlobalTraining ||
                            canCreateCompanyTraining;

                        // ====================================
                        // Start training permission
                        // ====================================

                        const canStartTraining = Boolean(
                            actions?.can_start_training &&
                            activeTraining &&
                            !activeTraining.is_deleted
                        );

                        // ====================================
                        // Training button labels
                        // ====================================

                        const createTrainingLabel =
                            canCreateCompanyTraining &&
                            hasGlobalTraining
                                ? "Create Company Training"
                                : "Create Training";

                        const startTrainingLabel =
                            activeTraining?.scope === "global" &&
                            canCreateCompanyTraining
                                ? "Start Global Training"
                                : "Start Training";

                        return (

                            <article
                                key={incidentId}
                                className="w-full min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-emerald-300 hover:shadow-md sm:p-5"
                            >

                                <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">

                                    {/* ====================================
                                        Incident Information
                                    ===================================== */}

                                    <div className="min-w-0 flex-1">

                                        <div className="mb-3 flex flex-wrap items-center gap-2">

                                            {/* Severity */}

                                            <span
                                                className={`rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${getSeverityStyle(
                                                    incident.severity
                                                )}`}
                                            >

                                                {incident.severity ||
                                                    "Severity not set"}

                                            </span>

                                            {/* Status */}

                                            <span
                                                className={`rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${getStatusStyle(
                                                    incident.status
                                                )}`}
                                            >

                                                {incident.status ||
                                                    "Reported"}

                                            </span>

                                        </div>

                                        {/* Incident Title */}

                                        <h3 className="break-words text-lg font-bold text-slate-900">

                                            {incident.title ||
                                                "Untitled incident"}

                                        </h3>

                                        {/* Description */}

                                        <p className="mt-1 line-clamp-2 break-words text-sm leading-6 text-slate-600">

                                            {incident.description ||
                                                "No description provided."}

                                        </p>

                                        {/* Incident Metadata */}

                                        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-3 text-sm text-slate-500">

                                            {/* Incident Type */}

                                            <span className="flex items-center gap-2">

                                                <AlertTriangle
                                                    size={16}
                                                    className="shrink-0 text-slate-400"
                                                />

                                                {incident.incidentType ||
                                                    "Uncategorized"}

                                            </span>

                                            {/* Location */}

                                            <span className="flex items-center gap-2">

                                                <MapPin
                                                    size={16}
                                                    className="shrink-0 text-slate-400"
                                                />

                                                {incident.location ||
                                                    "Location not specified"}

                                            </span>

                                            {/* Reported Date */}

                                            <span className="flex items-center gap-2">

                                                <CalendarDays
                                                    size={16}
                                                    className="shrink-0 text-slate-400"
                                                />

                                                {formatDate(
                                                    incident.reportedAt
                                                )}

                                            </span>

                                        </div>

                                    </div>

                                    {/* ====================================
                                        Action Buttons
                                    ===================================== */}

                                    <div className="flex max-w-full shrink-0 flex-wrap gap-2 border-t border-slate-100 pt-4 lg:max-w-xl lg:border-l lg:border-t-0 lg:pl-5 lg:pt-0">

                                        {/* Request Training */}

                                        <button
                                            type="button"
                                            onClick={() =>
                                                activeRequestIncidentId === incidentId
                                                    ? handleCloseTrainingRequest()
                                                    : handleOpenTrainingRequest(
                                                        incidentId
                                                    )
                                            }
                                            disabled={
                                                submittingIncidentId !== null
                                            }
                                            className="inline-flex items-center justify-center gap-2 rounded-lg border border-teal-200 bg-teal-50 px-4 py-2.5 text-sm font-semibold text-teal-700 transition hover:bg-teal-100 disabled:cursor-not-allowed disabled:opacity-50"
                                        >

                                            <GraduationCap size={16} />

                                            Request Training

                                        </button>

                                        {/* Training Loading */}

                                        {isTrainingStatusLoading && (

                                            <span className="inline-flex items-center gap-2 px-3 py-2 text-xs text-slate-500">

                                                <Loader2
                                                    size={15}
                                                    className="animate-spin"
                                                />

                                                Checking training...

                                            </span>

                                        )}

                                        {/* Training Status Error */}

                                        {!isTrainingStatusLoading &&
                                            trainingStatusError && (

                                                <span className="inline-flex items-center gap-2 px-3 py-2 text-xs text-red-600">

                                                    <AlertTriangle size={15} />

                                                    Training status unavailable

                                                </span>

                                            )}

                                        {/* Start Existing Training */}

                                        {!isTrainingStatusLoading &&
                                            canStartTraining &&
                                            activeTraining && (

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleStartTrainingByIncident(
                                                            activeTraining.course_id
                                                        )
                                                    }
                                                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
                                                >

                                                    <Play size={16} />

                                                    {startTrainingLabel}

                                                </button>

                                            )}

                                        {/* Create Training */}

                                        {!isTrainingStatusLoading &&
                                            canCreateTraining && (

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleCreateTrainingByIncident(
                                                            incidentId
                                                        )
                                                    }
                                                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
                                                >

                                                    <Plus size={16} />

                                                    {createTrainingLabel}

                                                </button>

                                            )}

                                        {/* Training Not Available */}

                                        {!isTrainingStatusLoading &&
                                            !trainingStatusError &&
                                            !canCreateTraining &&
                                            !canStartTraining && (

                                                <span className="inline-flex items-center rounded-lg bg-slate-100 px-3 py-2 text-xs font-medium text-slate-500">

                                                    Training Not Available

                                                </span>

                                            )}

                                        {/* Analytics */}

                                        <button
                                            type="button"
                                            onClick={() =>
                                                navigate(
                                                    `/incidents/${incidentId}/dashboard`
                                                )
                                            }
                                            className="inline-flex items-center justify-center gap-2 rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-700"
                                        >

                                            <LayoutDashboard size={16} />

                                            Analytics

                                        </button>

                                        {/* Preview */}

                                        <button
                                            type="button"
                                            onClick={() =>
                                                navigate(
                                                    `/incidents/${incidentId}/analytics`
                                                )
                                            }
                                            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
                                        >

                                            <Eye size={16} />

                                            Preview

                                        </button>

                                        {/* View Incident */}

                                        <button
                                            type="button"
                                            onClick={() =>
                                                navigate(
                                                    `/incidents/${incidentId}`
                                                )
                                            }
                                            className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                                        >

                                            <Eye size={16} />

                                            View

                                        </button>

                                        {/* Edit Incident */}

                                        <button
                                            type="button"
                                            onClick={() =>
                                                navigate(
                                                    `/incidents/${incidentId}/edit`
                                                )
                                            }
                                            className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
                                        >

                                            <Pencil size={16} />

                                            Edit

                                        </button>

                                        {/* =================================
                                            DELETE INCIDENT
                                            SUPER ADMIN ONLY
                                        ================================== */}

                                        {isSuperAdmin && (

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleOpenDeleteModal(
                                                        incidentId,
                                                        incident.title ||
                                                            "Untitled incident"
                                                    )
                                                }
                                                disabled={
                                                    isDeleting ||
                                                    refreshing ||
                                                    submittingIncidentId !== null
                                                }
                                                className="
                                                    inline-flex items-center
                                                    justify-center gap-2
                                                    rounded-lg border border-red-200
                                                    bg-red-50 px-4 py-2.5
                                                    text-sm font-semibold
                                                    text-red-700 transition
                                                    hover:bg-red-100
                                                    disabled:cursor-not-allowed
                                                    disabled:opacity-50
                                                "
                                            >

                                                <Trash2 size={16} />

                                                Delete

                                            </button>

                                        )}

                                    </div>

                                </div>

                                {/* ======================================
                                    Fathom Marine Training Request
                                ======================================= */}

                                {activeRequestIncidentId === incidentId && (

                                    <div className="mt-5 rounded-xl border border-teal-100 bg-teal-50/50 p-4 sm:p-5">

                                        <div className="flex flex-wrap items-center justify-between gap-3">

                                            <div>

                                                <h4 className="text-sm font-bold text-slate-800">
                                                    Select Training Formats
                                                </h4>

                                                <p className="mt-1 text-xs text-slate-500">
                                                    Request training from Fathom Marine in one or more formats.
                                                </p>

                                            </div>

                                            <span className="text-xs font-medium text-teal-700">

                                                {selectedFormats.length} selected

                                            </span>

                                        </div>

                                        {/* Format Selection */}

                                        <div className="mt-4 flex flex-wrap gap-3">

                                            {(
                                                [
                                                    "2D",
                                                    "3D",
                                                    "Immersive",
                                                ] as TrainingFormat[]
                                            ).map((format) => {

                                                const isSelected =
                                                    selectedFormats.includes(
                                                        format
                                                    );

                                                return (

                                                    <button
                                                        key={format}
                                                        type="button"
                                                        onClick={() =>
                                                            handleToggleFormat(
                                                                format
                                                            )
                                                        }
                                                        disabled={
                                                            submittingIncidentId !== null
                                                        }
                                                        className={`
                                                            inline-flex min-w-24
                                                            items-center justify-center
                                                            gap-2 rounded-lg border
                                                            px-5 py-3 text-sm
                                                            font-semibold transition
                                                            disabled:opacity-50
                                                            ${
                                                                isSelected
                                                                    ? "border-teal-600 bg-teal-600 text-white shadow-sm"
                                                                    : "border-slate-200 bg-white text-slate-700 hover:border-teal-400 hover:bg-teal-50"
                                                            }
                                                        `}
                                                    >

                                                        {isSelected && (
                                                            <Check size={16} />
                                                        )}

                                                        {format}

                                                    </button>

                                                );
                                            })}

                                        </div>

                                        {/* Selected Formats */}

                                        <p className="mt-3 text-xs text-slate-500">

                                            {selectedFormats.length === 0
                                                ? "Select at least one format to continue."
                                                : `${selectedFormats.length} training format(s) selected.`}

                                        </p>

                                        {/* Submit and Cancel */}

                                        <div className="mt-5 flex flex-wrap items-center gap-2">

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    void handleSubmitTrainingRequest(
                                                        incidentId
                                                    )
                                                }
                                                disabled={
                                                    selectedFormats.length === 0 ||
                                                    submittingIncidentId !== null
                                                }
                                                className="inline-flex items-center justify-center gap-2 rounded-lg bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-50"
                                            >

                                                {submittingIncidentId === incidentId && (

                                                    <Loader2
                                                        size={16}
                                                        className="animate-spin"
                                                    />

                                                )}

                                                {submittingIncidentId === incidentId
                                                    ? "Submitting..."
                                                    : "OK"}

                                            </button>

                                            <button
                                                type="button"
                                                onClick={
                                                    handleCloseTrainingRequest
                                                }
                                                disabled={
                                                    submittingIncidentId !== null
                                                }
                                                className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                                            >

                                                <X size={15} />

                                                Cancel

                                            </button>

                                        </div>

                                    </div>

                                )}

                                {/* Training Request Feedback */}

                                {requestFeedback?.incidentId === incidentId && (

                                    <div
                                        className={`mt-3 rounded-lg px-4 py-3 text-sm font-medium ${
                                            requestFeedback.success
                                                ? "border border-emerald-200 bg-emerald-50 text-emerald-700"
                                                : "border border-red-200 bg-red-50 text-red-700"
                                        }`}
                                    >

                                        {requestFeedback.message}

                                    </div>

                                )}

                            </article>

                        );
                    })}

                </div>

            )}

            {/* =================================================
                DELETE CONFIRMATION MODAL
                SUPER ADMIN ONLY
            ================================================== */}

            {isSuperAdmin && (

                <ConfirmDeleteModal
                    isOpen={incidentToDelete !== null}
                    onClose={handleCloseDeleteModal}
                    onConfirm={() =>
                        void handleDeleteIncident()
                    }
                    itemName={
                        incidentToDelete?.title ||
                        "this incident"
                    }
                    isDeleting={isDeleting}
                />

            )}

        </section>
    );
}