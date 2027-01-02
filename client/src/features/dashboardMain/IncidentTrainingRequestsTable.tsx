import {
    useEffect,
    useMemo,
    useState,
} from "react";

import { useNavigate } from "react-router-dom";
import { isAxiosError } from "axios";

import {
    getRequestedTrainings,
    updateIncidentTrainingRequestStatus,
    type IncidentTrainingDecision,
} from "@/features/incident/api";

// ============================================================
// TYPES
// ============================================================

interface TrainingRequest {
    request_id: number | string;
    incident_id: string;

    title?: string;
    severity?: string | null;

    requested_by: number;
    requested_by_name: string;
    requested_by_username?: string | null;

    requester_company_id?: string | null;
    incident_company_id?: string | null;

    role_id: number;

    training_formats: string[] | string;

    status?: string;
    training_request_status?: string;

    requested_at: string;
}

interface GroupedTrainingRequest {
    incident_id: string;
    title: string;
    severity: string | null;

    formats: string[];
    requested_by_names: string[];

    first_requested_at: string;
    latest_requested_at: string;

    requests: TrainingRequest[];
}

interface TrainingRequestsResponse {
    success?: boolean;
    data?: TrainingRequest[];
}

interface SubmittingRequest {
    requestId: string;
    incidentId: string;
    status: IncidentTrainingDecision;
}

// ============================================================
// BUTTON STYLES
// ============================================================

const APPROVE_BUTTON_CLASS = `
    flex-1
    min-w-0
    rounded-[4px]
    bg-[#143D42]
    border border-[#143D42]
    text-white
    text-[16px]
    font-semibold
    px-4 py-3
    whitespace-nowrap
    transition-colors
    hover:bg-[#205C58]
    disabled:opacity-50
    disabled:cursor-not-allowed
`;

const DECLINE_BUTTON_CLASS = `
    shrink-0
    rounded-[4px]
    border border-[#B8B8B8]
    bg-white
    text-[#152D34]
    text-[16px]
    font-medium
    px-4 py-3
    whitespace-nowrap
    transition-colors
    hover:bg-[#F4F1E9]
    disabled:opacity-50
    disabled:cursor-not-allowed
`;

// ============================================================
// FORMAT DATE
// ============================================================

const formatDate = (value?: string | null): string => {
    if (!value) return "—";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "—";

    return date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "Asia/Kolkata",
    });
};

const formatDateTime = (value?: string | null): string => {
    if (!value) return "—";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "—";

    return date.toLocaleString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        timeZone: "Asia/Kolkata",
    });
};

const getDateTime = (value?: string): number => {
    if (!value) return 0;

    const time = new Date(value).getTime();

    return Number.isFinite(time) ? time : 0;
};

// ============================================================
// NORMALIZE TRAINING FORMATS
// ============================================================

const getFormats = (
    formats: TrainingRequest["training_formats"]
): string[] => {
    if (Array.isArray(formats)) {
        return formats.filter(
            (format): format is string =>
                typeof format === "string"
        );
    }

    try {
        const parsed: unknown = JSON.parse(formats || "[]");

        return Array.isArray(parsed)
            ? parsed.filter(
                  (format): format is string =>
                      typeof format === "string"
              )
            : [];
    } catch {
        return [];
    }
};

const formatTrainingFormats = (
    formats: TrainingRequest["training_formats"]
): string => {
    const values = getFormats(formats);

    return values.length > 0
        ? values.join(" + ")
        : "Training formats not specified";
};

// ============================================================
// REQUESTER NAME
// ============================================================

const getRequesterName = (
    request: TrainingRequest
): string => {
    if (Number(request.role_id) === 1) {
        return "Super Admin";
    }

    return (
        request.requested_by_name ||
        request.requested_by_username ||
        "Unknown requester"
    );
};

// ============================================================
// SEVERITY STYLES
// ============================================================

const getSeverityStyle = (
    severity?: string | null
): string => {
    switch (severity?.trim().toLowerCase()) {
        case "critical":
            return "bg-[#F2DEDA] text-[#8B2525]";

        case "high":
            return "bg-[#F9EBCF] text-[#72520B]";

        case "medium":
        case "moderate":
            return "bg-[#EAE8DF] text-[#555B55]";

        case "low":
            return "bg-[#E0EBE3] text-[#276749]";

        default:
            return "bg-[#E7ECE9] text-[#444444]";
    }
};

const formatSeverity = (
    severity?: string | null
): string => {
    if (!severity) return "—";

    const value = severity.trim().toLowerCase();

    return value.charAt(0).toUpperCase() + value.slice(1);
};

// ============================================================
// GROUP PENDING REQUESTS BY INCIDENT
// ============================================================

const groupTrainingRequests = (
    requests: TrainingRequest[]
): GroupedTrainingRequest[] => {
    const grouped = new Map<string, TrainingRequest[]>();

    // Only Pending requests appear in the dashboard.
    const pendingRequests = requests.filter((request) => {
        const status =
            request.training_request_status ??
            request.status ??
            "";

        return status.trim().toLowerCase() === "pending";
    });

    pendingRequests.forEach((request) => {
        const existing = grouped.get(request.incident_id);

        if (existing) {
            existing.push(request);
        } else {
            grouped.set(request.incident_id, [request]);
        }
    });

    const formatOrder = ["2D", "3D", "Immersive"];

    return Array.from(grouped.entries())
        .map(([incidentId, incidentRequests]) => {
            // Show newest requests first.
            const sortedRequests = [...incidentRequests].sort(
                (a, b) =>
                    getDateTime(b.requested_at) -
                    getDateTime(a.requested_at)
            );

            const latestRequest = sortedRequests[0];

            const firstRequest =
                sortedRequests[sortedRequests.length - 1];

            const uniqueFormats = Array.from(
                new Set(
                    sortedRequests.flatMap((request) =>
                        getFormats(request.training_formats)
                    )
                )
            );

            const formats = [
                ...formatOrder.filter((format) =>
                    uniqueFormats.includes(format)
                ),
                ...uniqueFormats.filter(
                    (format) => !formatOrder.includes(format)
                ),
            ];

            const requesterNames = Array.from(
                new Set(
                    sortedRequests.map(getRequesterName)
                )
            );

            return {
                incident_id: incidentId,

                title:
                    latestRequest.title ||
                    "Untitled incident",

                severity: latestRequest.severity ?? null,

                formats,

                requested_by_names: requesterNames,

                first_requested_at:
                    firstRequest.requested_at,

                latest_requested_at:
                    latestRequest.requested_at,

                requests: sortedRequests,
            };
        })
        .sort(
            (a, b) =>
                getDateTime(b.latest_requested_at) -
                getDateTime(a.latest_requested_at)
        );
};

// ============================================================
// GET ERROR MESSAGE
// ============================================================

const getErrorMessage = (error: unknown): string => {
    if (
        isAxiosError<{ error?: string; message?: string }>(
            error
        )
    ) {
        return (
            error.response?.data?.error ||
            error.response?.data?.message ||
            "Unable to process the training request."
        );
    }

    if (error instanceof Error) {
        return error.message;
    }

    return "Unable to process the training request.";
};

// ============================================================
// MAIN COMPONENT
// ============================================================

export default function IncidentTrainingRequestsTable() {
    const navigate = useNavigate();

    const [requests, setRequests] = useState<
        TrainingRequest[]
    >([]);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");

    const [refreshKey, setRefreshKey] = useState(0);

    const [expandedIncidents, setExpandedIncidents] =
        useState<string[]>([]);

    // Selected individual request for each incident.
    const [selectedRequests, setSelectedRequests] = useState<
        Record<string, string>
    >({});

    const [selectionRequired, setSelectionRequired] =
        useState<string | null>(null);

    const [submitting, setSubmitting] =
        useState<SubmittingRequest | null>(null);

    const [actionError, setActionError] = useState("");

    // ========================================================
    // FETCH TRAINING REQUESTS
    // ========================================================

    useEffect(() => {
        let active = true;

        const fetchRequests = async () => {
            try {
                setLoading(true);
                setError("");

                const response = (
                    await getRequestedTrainings()
                ) as
                    | TrainingRequest[]
                    | TrainingRequestsResponse;

                if (!active) return;

                if (
                    !Array.isArray(response) &&
                    response?.success === false
                ) {
                    throw new Error(
                        "Failed to fetch training requests."
                    );
                }

                const records = Array.isArray(response)
                    ? response
                    : response?.data;

                if (!Array.isArray(records)) {
                    throw new Error(
                        "Invalid training requests response."
                    );
                }

                setRequests(records);
            } catch (err) {
                if (!active) return;

                console.error(
                    "Failed to fetch incident training requests:",
                    err
                );

                setError(
                    "Unable to load incident training requests."
                );
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        void fetchRequests();

        return () => {
            active = false;
        };
    }, [refreshKey]);

    // ========================================================
    // GROUPED PENDING REQUESTS
    // ========================================================

    const groupedRequests = useMemo(
        () => groupTrainingRequests(requests),
        [requests]
    );

    // ========================================================
    // CLEAR SELECTED REQUEST
    // ========================================================

    const clearSelectedRequest = (incidentId: string) => {
        setSelectedRequests((previous) => {
            const updated = { ...previous };

            delete updated[incidentId];

            return updated;
        });

        setSelectionRequired((previous) =>
            previous === incidentId ? null : previous
        );
    };

    // ========================================================
    // SHOW ALL / HIDE REQUESTS
    // ========================================================

    const toggleExpanded = (incidentId: string) => {
        if (submitting) return;

        const isExpanded =
            expandedIncidents.includes(incidentId);

        setExpandedIncidents((previous) =>
            isExpanded
                ? previous.filter((id) => id !== incidentId)
                : [...previous, incidentId]
        );

        if (isExpanded) {
            clearSelectedRequest(incidentId);
        }
    };

    // ========================================================
    // SELECT INDIVIDUAL REQUEST
    // ========================================================

    const selectRequest = (
        incidentId: string,
        requestId: number | string
    ) => {
        if (submitting) return;

        setSelectedRequests((previous) => ({
            ...previous,
            [incidentId]: String(requestId),
        }));

        setSelectionRequired(null);
        setActionError("");
    };

    // ========================================================
    // APPROVE / DECLINE REQUEST
    // ========================================================

    const handleRequestAction = async (
        incident: GroupedTrainingRequest,
        status: IncidentTrainingDecision
    ) => {
        if (submitting || loading) return;

        setActionError("");

        let targetRequest: TrainingRequest | undefined;

        // Single pending request: process it directly.
        if (incident.requests.length === 1) {
            targetRequest = incident.requests[0];
        } else {
            // Multiple pending requests: use the selected ID.
            const selectedId =
                selectedRequests[incident.incident_id];

            const isExpanded =
                expandedIncidents.includes(
                    incident.incident_id
                );

            if (isExpanded) {
                targetRequest = incident.requests.find(
                    (request) =>
                        String(request.request_id) === selectedId
                );
            }
        }

        // Ask the Super Admin to choose a request.
        if (!targetRequest) {
            setExpandedIncidents((previous) =>
                previous.includes(incident.incident_id)
                    ? previous
                    : [...previous, incident.incident_id]
            );

            setSelectionRequired(incident.incident_id);

            return;
        }

        const requestId = String(targetRequest.request_id);

        try {
            setSubmitting({
                requestId,
                incidentId: incident.incident_id,
                status,
            });

            setSelectionRequired(null);

            const response =
                await updateIncidentTrainingRequestStatus(
                    requestId,
                    status
                );

            if (!response.success) {
                throw new Error(
                    response.message ||
                        "Unable to process the training request."
                );
            }

            // Update local state after successful API response.
            // The processed request automatically leaves the
            // Pending approval queue.
            setRequests((previous) =>
                previous.map((request) =>
                    String(request.request_id) === requestId
                        ? {
                              ...request,
                              status,
                              training_request_status: status,
                          }
                        : request
                )
            );

            clearSelectedRequest(incident.incident_id);

            // Fetch the latest database state.
            setRefreshKey((previous) => previous + 1);
        } catch (err) {
            console.error(
                "Incident training request action failed:",
                err
            );

            setActionError(getErrorMessage(err));

            // Another administrator may have already
            // processed this request.
            if (
                isAxiosError(err) &&
                err.response?.status === 409
            ) {
                clearSelectedRequest(incident.incident_id);

                setRefreshKey((previous) => previous + 1);
            }
        } finally {
            setSubmitting(null);
        }
    };

    const isBusy = submitting !== null || loading;

    // ========================================================
    // RENDER
    // ========================================================

    return (
        <section
            className="
                w-full min-w-0
                bg-white
                rounded-[6px]
                border border-[#D9D9D9]
                px-5 sm:px-6
                py-6
                text-[#142D34]
            "
        >
            {/* Header */}

            <div className="flex items-center gap-3 mb-5">
                <h2
                    className="
                        text-[20px]
                        font-semibold
                        leading-snug
                    "
                >
                    Incident training requests
                </h2>

                {!error && (
                    <span
                        className="
                            inline-flex
                            items-center justify-center
                            min-w-[30px] h-[26px]
                            rounded-[3px]
                            px-2
                            bg-[#E7ECE9]
                            text-[#205C58]
                            text-[15px]
                            font-medium
                            shrink-0
                        "
                    >
                        {groupedRequests.length}
                    </span>
                )}
            </div>

            {/* Loading State */}

            {loading && requests.length === 0 && (
                <div
                    className="
                        space-y-5
                        animate-pulse
                        py-2
                    "
                >
                    {[1, 2].map((item) => (
                        <div key={item} className="space-y-3">
                            <div className="h-5 w-3/4 rounded bg-[#E7ECE9]" />

                            <div className="h-4 w-1/2 rounded bg-[#EDEDE9]" />

                            <div className="h-4 w-full rounded bg-[#EDEDE9]" />

                            <div className="flex gap-2">
                                <div className="h-12 flex-1 rounded bg-[#E7ECE9]" />

                                <div className="h-12 w-24 rounded bg-[#EDEDE9]" />
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* API Fetch Error */}

            {error && (
                <div
                    className="
                        mb-4
                        border border-red-200
                        bg-red-50
                        rounded-[4px]
                        p-3
                    "
                    role="alert"
                >
                    <p className="text-[15px] text-red-700">
                        {error}
                    </p>

                    <button
                        type="button"
                        disabled={isBusy}
                        onClick={() =>
                            setRefreshKey(
                                (previous) => previous + 1
                            )
                        }
                        className="
                            mt-2
                            text-[15px]
                            font-medium
                            text-[#205C58]
                            underline
                            disabled:opacity-50
                        "
                    >
                        Try again
                    </button>
                </div>
            )}

            {/* Action Error */}

            {actionError && (
                <div
                    role="alert"
                    className="
                        mb-4
                        rounded-[4px]
                        border border-red-200
                        bg-red-50
                        p-3
                        text-[15px]
                        text-red-700
                    "
                >
                    {actionError}
                </div>
            )}

            {/* Empty State */}

            {!loading &&
                !error &&
                groupedRequests.length === 0 && (
                    <p
                        className="
                            py-3
                            text-[16px]
                            text-[#555B55]
                            leading-relaxed
                        "
                    >
                        No pending incident training requests.
                    </p>
                )}

            {/* Grouped Incident Requests */}

            <div className="divide-y divide-[#D9D9D9]">
                {groupedRequests.map((incident) => {
                    const requestCount =
                        incident.requests.length;

                    const isExpanded =
                        expandedIncidents.includes(
                            incident.incident_id
                        );

                    const isSubmitting =
                        submitting?.incidentId ===
                        incident.incident_id;

                    const selectedRequestId =
                        selectedRequests[incident.incident_id];

                    const requesterName =
                        incident.requested_by_names.length === 1
                            ? incident.requested_by_names[0]
                            : `${incident.requested_by_names.length} requesters`;

                    return (
                        <div
                            key={incident.incident_id}
                            className="
                                py-5
                                first:pt-0
                            "
                        >
                            {/* Incident Title and Severity */}

                            <div
                                className="
                                    flex items-start
                                    justify-between
                                    gap-3
                                "
                            >
                                <h3
                                    className="
                                        min-w-0
                                        text-[18px]
                                        font-semibold
                                        leading-[1.35]
                                        break-words
                                    "
                                >
                                    {incident.title}
                                </h3>

                                {incident.severity && (
                                    <span
                                        className={`
                                            shrink-0
                                            px-3 py-0.5
                                            rounded-[3px]
                                            text-[13px]
                                            font-medium
                                            ${getSeverityStyle(
                                                incident.severity
                                            )}
                                        `}
                                    >
                                        {formatSeverity(
                                            incident.severity
                                        )}
                                    </span>
                                )}
                            </div>

                            {/* Requested Training Formats */}

                            <p
                                className="
                                    mt-3
                                    text-[16px]
                                    font-medium
                                    text-[#34484A]
                                    leading-relaxed
                                "
                            >
                                {incident.formats.join(" + ") ||
                                    "Training formats not specified"}
                            </p>

                            {/* Request Summary */}

                            <div
                                className="
                                    text-[16px]
                                    text-[#606662]
                                    leading-[1.7]
                                "
                            >
                                {requestCount === 1 ? (
                                    <p>
                                        Asked for by{" "}
                                        {requesterName} on{" "}
                                        {formatDate(
                                            incident.first_requested_at
                                        )}
                                    </p>
                                ) : (
                                    <>
                                        <p>
                                            Asked for{" "}
                                            {requestCount} times by{" "}
                                            {requesterName} since
                                        </p>

                                        <div
                                            className="
                                                flex flex-wrap
                                                items-center
                                                gap-x-2
                                            "
                                        >
                                            <span>
                                                {formatDate(
                                                    incident.first_requested_at
                                                )}
                                            </span>

                                            <button
                                                type="button"
                                                disabled={
                                                    submitting !== null
                                                }
                                                aria-expanded={
                                                    isExpanded
                                                }
                                                onClick={() =>
                                                    toggleExpanded(
                                                        incident.incident_id
                                                    )
                                                }
                                                className="
                                                    text-[16px]
                                                    font-medium
                                                    text-[#205C58]
                                                    underline
                                                    underline-offset-4
                                                    hover:text-[#143D42]
                                                    disabled:opacity-50
                                                "
                                            >
                                                {isExpanded
                                                    ? "Hide requests"
                                                    : `Show all ${requestCount}`}
                                            </button>
                                        </div>
                                    </>
                                )}
                            </div>

                            {/* Expanded Request History */}

                            {isExpanded && requestCount > 1 && (
                                <div
                                    className="
                                        mt-4
                                        rounded-[4px]
                                        bg-[#F3F1E8]
                                        p-2
                                    "
                                >
                                    {selectionRequired ===
                                        incident.incident_id && (
                                        <p
                                            className="
                                                px-2 pb-2
                                                text-[14px]
                                                font-medium
                                                text-[#72520B]
                                            "
                                            role="status"
                                        >
                                            Select a request to
                                            approve or decline.
                                        </p>
                                    )}

                                    {incident.requests.map(
                                        (request) => {
                                            const requestId =
                                                String(
                                                    request.request_id
                                                );

                                            const isSelected =
                                                selectedRequestId ===
                                                requestId;

                                            return (
                                                <button
                                                    key={requestId}
                                                    type="button"
                                                    disabled={
                                                        isBusy
                                                    }
                                                    aria-pressed={
                                                        isSelected
                                                    }
                                                    title={`Request #${requestId} — ${getRequesterName(
                                                        request
                                                    )} — ${formatDateTime(
                                                        request.requested_at
                                                    )}`}
                                                    onClick={() =>
                                                        selectRequest(
                                                            incident.incident_id,
                                                            requestId
                                                        )
                                                    }
                                                    className={`
                                                        w-full
                                                        rounded-[3px]
                                                        border
                                                        px-2 py-1.5
                                                        text-left
                                                        transition-colors
                                                        disabled:cursor-not-allowed
                                                        ${
                                                            isSelected
                                                                ? "border-[#205C58] bg-[#DFEBE6]"
                                                                : "border-transparent hover:bg-[#E6E9E1]"
                                                        }
                                                    `}
                                                >
                                                    <div
                                                        className="
                                                            flex
                                                            items-start
                                                            justify-between
                                                            gap-2
                                                        "
                                                    >
                                                        <span
                                                            className="
                                                                min-w-0
                                                                text-[15px]
                                                                leading-normal
                                                                text-[#142D34]
                                                            "
                                                        >
                                                            {formatTrainingFormats(
                                                                request.training_formats
                                                            )}
                                                        </span>

                                                        <span
                                                            className="
                                                                shrink-0
                                                                text-[15px]
                                                                whitespace-nowrap
                                                                text-[#606662]
                                                            "
                                                        >
                                                            {formatDate(
                                                                request.requested_at
                                                            )}
                                                        </span>
                                                    </div>

                                                    {incident
                                                        .requested_by_names
                                                        .length > 1 && (
                                                        <p
                                                            className="
                                                                mt-0.5
                                                                text-[13px]
                                                                text-[#606662]
                                                            "
                                                        >
                                                            {getRequesterName(
                                                                request
                                                            )}
                                                        </p>
                                                    )}

                                                    {isSelected && (
                                                        <p
                                                            className="
                                                                mt-1
                                                                text-[13px]
                                                                font-medium
                                                                text-[#205C58]
                                                            "
                                                        >
                                                            Selected ·
                                                            Request #
                                                            {requestId}
                                                        </p>
                                                    )}
                                                </button>
                                            );
                                        }
                                    )}
                                </div>
                            )}

                            {/* Approve and Decline Buttons */}

                            <div
                                className="
                                    flex items-stretch
                                    gap-2.5
                                    mt-4
                                "
                            >
                                <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() =>
                                        void handleRequestAction(
                                            incident,
                                            "Approved"
                                        )
                                    }
                                    className={
                                        APPROVE_BUTTON_CLASS
                                    }
                                >
                                    {isSubmitting &&
                                    submitting?.status ===
                                        "Approved"
                                        ? "Approving..."
                                        : "Approve"}
                                </button>

                                <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() =>
                                        void handleRequestAction(
                                            incident,
                                            "Declined"
                                        )
                                    }
                                    className={
                                        DECLINE_BUTTON_CLASS
                                    }
                                >
                                    {isSubmitting &&
                                    submitting?.status ===
                                        "Declined"
                                        ? "Declining..."
                                        : "Decline"}
                                </button>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* All Open Incidents */}

            <div
                className="
                    border-t border-[#D9D9D9]
                    mt-1 pt-5
                "
            >
                <button
                    type="button"
                    onClick={() => navigate("/incidents")}
                    className="
                        text-[16px]
                        font-medium
                        text-[#205C58]
                        hover:underline
                        underline-offset-4
                    "
                >
                    All open incidents
                </button>
            </div>
        </section>
    );
}