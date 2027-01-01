import {
    useCallback,
    useEffect,
    useMemo,
    useState,
} from "react";

import { useNavigate } from "react-router-dom";
import { RefreshCw } from "lucide-react";

import { getRequestedTrainings } from "@/features/incident/api";

// ============================================================
// TYPES
// ============================================================

interface TrainingRequest {
    request_id: number;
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

type RequestAction = "approve" | "decline";

interface IncidentTrainingRequestsProps {
    onRequestAction?: (
        action: RequestAction,
        incident: GroupedTrainingRequest
    ) => Promise<void>;
}

// ============================================================
// FORMAT DATE
// ============================================================

const formatDate = (date?: string | null): string => {
    if (!date) return "—";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
        return "—";
    }

    return parsedDate.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "Asia/Kolkata",
    });
};

const getDateTime = (date?: string): number => {
    if (!date) return 0;

    const time = new Date(date).getTime();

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
        const parsed = JSON.parse(formats || "[]");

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

// ============================================================
// REQUESTER NAME
// ============================================================

const getRequesterName = (
    request: TrainingRequest
): string => {
    if (Number(request.role_id) === 1) {
        return "Super Admin";
    }

    return request.requested_by_name || "Unknown requester";
};

// ============================================================
// SEVERITY COLOURS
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
// GROUP REQUESTS BY INCIDENT
// ============================================================

const groupTrainingRequests = (
    requests: TrainingRequest[]
): GroupedTrainingRequest[] => {
    const grouped = new Map<string, TrainingRequest[]>();

    // Only pending requests belong in the approval queue.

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
            // Oldest to newest

            const sortedRequests = [...incidentRequests].sort(
                (a, b) =>
                    getDateTime(a.requested_at) -
                    getDateTime(b.requested_at)
            );

            const firstRequest = sortedRequests[0];

            const latestRequest =
                sortedRequests[sortedRequests.length - 1];

            // Combine requested formats without duplicates.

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
// COMPONENT
// ============================================================

export default function IncidentTrainingRequestsTable({
    onRequestAction,
}: IncidentTrainingRequestsProps) {
    const navigate = useNavigate();

    const [requests, setRequests] =
        useState<TrainingRequest[]>([]);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");

    const [expandedIncidents, setExpandedIncidents] =
        useState<string[]>([]);

    const [submittingIncidentId, setSubmittingIncidentId] =
        useState<string | null>(null);

    const [actionMessage, setActionMessage] = useState<{
        incidentId: string;
        message: string;
    } | null>(null);

    // ========================================================
    // FETCH REQUESTS
    // ========================================================

    const fetchRequests = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const response = await getRequestedTrainings();

            if (response?.success === false) {
                throw new Error(
                    "Failed to fetch training requests."
                );
            }

            const records: TrainingRequest[] = Array.isArray(
                response
            )
                ? response
                : Array.isArray(response?.data)
                    ? response.data
                    : [];

            setRequests(records);
        } catch (err) {
            console.error(
                "Failed to fetch incident training requests:",
                err
            );

            setError(
                "Unable to load incident training requests."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void fetchRequests();
    }, [fetchRequests]);

    // ========================================================
    // GROUPED REQUESTS
    // ========================================================

    const groupedRequests = useMemo(
        () => groupTrainingRequests(requests),
        [requests]
    );

    // ========================================================
    // SHOW ALL / SHOW LESS
    // ========================================================

    const toggleExpanded = (incidentId: string) => {
        setExpandedIncidents((previous) =>
            previous.includes(incidentId)
                ? previous.filter((id) => id !== incidentId)
                : [...previous, incidentId]
        );
    };

    // ========================================================
    // APPROVE / DECLINE ACTION
    // ========================================================

    const handleRequestAction = async (
        incident: GroupedTrainingRequest,
        action: RequestAction
    ) => {
        if (submittingIncidentId) return;

        setActionMessage(null);

        // The actual approval and decline APIs
        // will be connected through this handler.

        if (!onRequestAction) {
            setActionMessage({
                incidentId: incident.incident_id,
                message:
                    "This action has not been connected to the backend yet. No request was updated.",
            });

            return;
        }

        try {
            setSubmittingIncidentId(incident.incident_id);

            await onRequestAction(action, incident);

            await fetchRequests();
        } catch (err) {
            console.error(
                "Incident training request action failed:",
                err
            );

            setActionMessage({
                incidentId: incident.incident_id,
                message:
                    "Unable to process the training request.",
            });
        } finally {
            setSubmittingIncidentId(null);
        }
    };

    return (
        <section
            className="
                w-full
                min-w-0
                rounded-[6px]
                border border-[#D9D9D9]
                bg-white
                p-5 sm:p-6
            "
        >
            {/* Header */}

            <div
                className="
                    flex items-center
                    gap-3
                    mb-4
                "
            >
                <h2
                    className="
                        text-[20px]
                        font-semibold
                        text-black
                        leading-[1.4]
                        tracking-[0.3px]
                    "
                >
                    Incident training requests
                </h2>

                {!loading && !error && (
                    <span
                        className="
                            inline-flex
                            items-center
                            justify-center
                            min-w-[30px]
                            h-[26px]
                            shrink-0
                            rounded-[3px]
                            bg-[#E7ECE9]
                            px-2
                            text-[15px]
                            font-medium
                            text-[#143D42]
                        "
                    >
                        {groupedRequests.length}
                    </span>
                )}
            </div>

            {/* Loading State */}

            {loading && requests.length === 0 && (
                <div className="animate-pulse space-y-4">
                    {[1, 2].map((item) => (
                        <div
                            key={item}
                            className="
                                space-y-3
                                border-b border-[#D9D9D9]
                                pb-4
                            "
                        >
                            <div
                                className="
                                    h-4 w-3/4
                                    bg-gray-200
                                    rounded
                                "
                            />

                            <div
                                className="
                                    h-3 w-1/2
                                    bg-gray-100
                                    rounded
                                "
                            />

                            <div
                                className="
                                    h-3 w-full
                                    bg-gray-100
                                    rounded
                                "
                            />

                            <div className="flex gap-2.5">
                                <div
                                    className="
                                        flex-1
                                        h-[48px]
                                        bg-gray-200
                                        rounded-[4px]
                                    "
                                />

                                <div
                                    className="
                                        w-[88px]
                                        h-[48px]
                                        bg-gray-100
                                        rounded-[4px]
                                    "
                                />
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Error State */}

            {error && (
                <div
                    className="
                        flex items-center
                        justify-between
                        gap-3 py-3
                        text-[14px]
                        text-[#8B2525]
                    "
                >
                    <p>{error}</p>

                    <button
                        type="button"
                        onClick={() => void fetchRequests()}
                        disabled={loading}
                        className="
                            flex items-center gap-1.5
                            font-medium
                            cursor-pointer
                            disabled:opacity-50
                        "
                    >
                        <RefreshCw size={14} />

                        Retry
                    </button>
                </div>
            )}

            {/* Empty State */}

            {!loading &&
                !error &&
                groupedRequests.length === 0 && (
                    <p
                        className="
                            py-4
                            text-[15px]
                            text-[#555555]
                            leading-relaxed
                        "
                    >
                        No pending incident training requests.
                    </p>
                )}

            {/* Incident Training Requests */}

            {!error && groupedRequests.length > 0 && (
                <div>
                    {groupedRequests.map((incident) => {
                        const requestCount =
                            incident.requests.length;

                        const isExpanded =
                            expandedIncidents.includes(
                                incident.incident_id
                            );

                        const isSubmitting =
                            submittingIncidentId ===
                            incident.incident_id;

                        const requesterText =
                            incident.requested_by_names.length === 1
                                ? incident.requested_by_names[0]
                                : `${incident.requested_by_names.length} requesters`;

                        return (
                            <div
                                key={incident.incident_id}
                                className="
                                    bg-white
                                    border-b border-[#D9D9D9]
                                    py-[18px]
                                    first:pt-0
                                "
                            >
                                {/* Title and Severity */}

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
                                            text-[17px]
                                            font-medium
                                            text-black
                                            leading-[1.4]
                                            tracking-[0.2px]
                                            break-words
                                        "
                                    >
                                        {incident.title}
                                    </h3>

                                    {incident.severity && (
                                        <span
                                            className={`
                                                shrink-0
                                                rounded-[3px]
                                                px-3 py-0.5
                                                text-[13px]
                                                font-medium
                                                leading-[1.5]
                                                tracking-[0.2px]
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
                                        text-[15px]
                                        font-medium
                                        text-black
                                        leading-[1.5]
                                        tracking-[0.2px]
                                    "
                                >
                                    {incident.formats.length > 0
                                        ? incident.formats.join(" + ")
                                        : "Training format not specified"}
                                </p>

                                {/* Request Summary */}

                                <p
                                    className="
                                        mt-0.5
                                        text-[15px]
                                        text-[#555555]
                                        font-normal
                                        leading-[1.7]
                                        tracking-[0.2px]
                                    "
                                >
                                    {requestCount > 1 ? (
                                        <>
                                            Asked for {requestCount} times
                                            by {requesterText} since{" "}

                                            {formatDate(
                                                incident.first_requested_at
                                            )}
                                        </>
                                    ) : (
                                        <>
                                            Asked for by {requesterText} on{" "}

                                            {formatDate(
                                                incident.first_requested_at
                                            )}
                                        </>
                                    )}

                                    {requestCount > 1 && (
                                        <>
                                            {" "}

                                            <button
                                                type="button"
                                                aria-expanded={isExpanded}
                                                onClick={() =>
                                                    toggleExpanded(
                                                        incident.incident_id
                                                    )
                                                }
                                                className="
                                                    inline
                                                    text-[15px]
                                                    font-medium
                                                    text-[#205C58]
                                                    underline
                                                    underline-offset-[3px]
                                                    cursor-pointer
                                                    whitespace-nowrap
                                                "
                                            >
                                                {isExpanded
                                                    ? "Show less"
                                                    : `Show all ${requestCount}`}
                                            </button>
                                        </>
                                    )}
                                </p>

                                {/* Expanded Individual Requests */}

                                {isExpanded && (
                                    <div
                                        className="
                                            mt-3
                                            rounded-[4px]
                                            border border-[#D9D9D9]
                                            bg-[#F4FAFC]
                                            divide-y divide-[#D9D9D9]
                                            overflow-hidden
                                        "
                                    >
                                        {incident.requests.map(
                                            (request) => (
                                                <div
                                                    key={request.request_id}
                                                    className="
                                                        px-3 py-3
                                                        hover:bg-[#E5F3FC]
                                                        transition-colors
                                                    "
                                                >
                                                    <div
                                                        className="
                                                            flex flex-wrap
                                                            items-center
                                                            justify-between
                                                            gap-1
                                                        "
                                                    >
                                                        <p
                                                            className="
                                                                text-[14px]
                                                                font-medium
                                                                text-black
                                                            "
                                                        >
                                                            {request.requested_by_name ||
                                                                getRequesterName(
                                                                    request
                                                                )}
                                                        </p>

                                                        <p
                                                            className="
                                                                text-[13px]
                                                                text-[#555555]
                                                            "
                                                        >
                                                            {formatDate(
                                                                request.requested_at
                                                            )}
                                                        </p>
                                                    </div>

                                                    <p
                                                        className="
                                                            mt-1
                                                            text-[14px]
                                                            text-[#555555]
                                                        "
                                                    >
                                                        {getFormats(
                                                            request.training_formats
                                                        ).join(" + ") ||
                                                            "Training format not specified"}
                                                    </p>
                                                </div>
                                            )
                                        )}
                                    </div>
                                )}

                                {/* Action Feedback */}

                                {actionMessage?.incidentId ===
                                    incident.incident_id && (
                                    <p
                                        role="status"
                                        className="
                                            mt-3
                                            rounded-[4px]
                                            bg-[#F4FAFC]
                                            border border-[#D9D9D9]
                                            px-3 py-2
                                            text-[14px]
                                            text-black
                                            leading-relaxed
                                        "
                                    >
                                        {actionMessage.message}
                                    </p>
                                )}

                                {/* Approve and Decline Buttons */}

                                <div
                                    className="
                                        flex flex-wrap
                                        items-center
                                        gap-2.5
                                        mt-3.5
                                    "
                                >
                                    {/* Approve Button */}

                                    <button
                                        type="button"
                                        disabled={
                                            loading ||
                                            submittingIncidentId !== null
                                        }
                                        onClick={() =>
                                            void handleRequestAction(
                                                incident,
                                                "approve"
                                            )
                                        }
                                        className="
                                            flex-1
                                            min-w-[100px]
                                            min-h-[48px]
                                            rounded-[4px]
                                            bg-[#143D42]
                                            hover:bg-[#20565D]
                                            px-4 py-2.5
                                            text-[15px]
                                            font-semibold
                                            text-white
                                            tracking-[0.2px]
                                            cursor-pointer
                                            transition-colors
                                            duration-150
                                            disabled:opacity-50
                                            disabled:cursor-not-allowed
                                        "
                                    >
                                        {isSubmitting
                                            ? "Processing..."
                                            : "Approve"}
                                    </button>

                                    {/* Decline Button */}

                                    <button
                                        type="button"
                                        disabled={
                                            loading ||
                                            submittingIncidentId !== null
                                        }
                                        onClick={() =>
                                            void handleRequestAction(
                                                incident,
                                                "decline"
                                            )
                                        }
                                        className="
                                            shrink-0
                                            min-w-[88px]
                                            min-h-[48px]
                                            rounded-[4px]
                                            border border-[#B8B8B8]
                                            bg-white
                                            px-4 py-2.5
                                            text-[15px]
                                            font-medium
                                            text-black
                                            tracking-[0.2px]
                                            hover:bg-[#E5F3FC]
                                            hover:border-[#87BCE0]
                                            cursor-pointer
                                            transition-colors
                                            duration-150
                                            disabled:opacity-50
                                            disabled:cursor-not-allowed
                                        "
                                    >
                                        Decline
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* All Open Incidents */}

            <div className="pt-5 pb-1">
                <button
                    type="button"
                    onClick={() => navigate("/incidents")}
                    className="
                        text-[16px]
                        font-medium
                        text-[#205C58]
                        tracking-[0.3px]
                        cursor-pointer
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