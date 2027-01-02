import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { isAxiosError } from "axios";

import {
    getCriticalIncidents,
    getGeneralAlerts,
    requestOperationalIncidentTraining,
    type CriticalIncidentsData,
    type GeneralAlertsData,
    type DashboardAlert,
    type DashboardCriticalIncident,
    type ShipTrainingCompletion,
} from "./api";

// ============================================================
// TYPES
// ============================================================

type AlertFilter =
    | "everything"
    | "exceptions"
    | "failed_syncs"
    | "overdue_training";

interface OperationalAlertsProps {
    ships?: ShipTrainingCompletion[];
    fleetLoading?: boolean;
    onTrainingRequested?: () => void;
}

// ============================================================
// ALERT KEYS
// ============================================================

const FAILED_SYNCS_KEY = "ships_training_inactive";

const OVERDUE_TRAINING_KEY = "ships_no_training_completion";

const ONBOARD_WITHOUT_SHIP_KEY = "onboard_without_ship";

// ============================================================
// ACTION BUTTON LABELS
// ============================================================

const ACTION_LABELS: Record<string, string> = {
    expired_subscriptions: "Send renewal notices",
    upcoming_officer_disembarkation: "Send to crewing",
    ships_no_training_completion: "Remind the Masters",
    ships_training_inactive: "Ask ships to check in",
    ready_seafarers_failed_assessment: "Assign retakes",
    assessments_without_reviewer: "Ask Masters to sign off",
    onboard_without_ship: "Ask companies to update",
};

// ============================================================
// COMMON STYLES
// ============================================================

const CARD_CLASS = `
    w-full min-w-0
    bg-white
    border border-[#D9D9D9]
    rounded-[6px]
    overflow-hidden
`;

const PRIMARY_BUTTON_CLASS = `
    inline-flex
    items-center
    justify-center
    min-h-[40px]
    px-4 py-2.5
    rounded-[4px]
    bg-[#143D42]
    border border-[#143D42]
    text-white
    text-[16px]
    font-semibold
    hover:bg-[#0F3034]
    cursor-pointer
    transition-colors
    disabled:opacity-50
    disabled:cursor-not-allowed
`;

const SECONDARY_BUTTON_CLASS = `
    inline-flex
    items-center
    justify-center
    min-h-[40px]
    px-4 py-2.5
    rounded-[4px]
    bg-white
    border border-[#B8B8B8]
    text-black
    text-[16px]
    font-medium
    hover:bg-[#E5F3FC]
    hover:border-[#87BCE0]
    cursor-pointer
    transition-colors
    disabled:opacity-50
    disabled:cursor-not-allowed
`;

// ============================================================
// HELPER FUNCTIONS
// ============================================================

const formatNumber = (value: number): string => {
    return Number(value).toLocaleString("en-IN");
};

const formatDate = (
    value: string | null | undefined
): string => {
    if (!value) return "—";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "—";
    }

    return date.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });
};

// ============================================================
// MAIN COMPONENT
// ============================================================

export default function OperationalAlerts({
    ships,
    fleetLoading = false,
    onTrainingRequested,
}: OperationalAlertsProps) {
    const navigate = useNavigate();

    // ========================================================
    // STATE
    // ========================================================

    const [activeFilter, setActiveFilter] =
        useState<AlertFilter>("everything");

    const [incidentData, setIncidentData] =
        useState<CriticalIncidentsData | null>(null);

    const [alertsData, setAlertsData] =
        useState<GeneralAlertsData | null>(null);

    const [loading, setLoading] =
        useState(true);

    const [incidentError, setIncidentError] =
        useState("");

    const [alertsError, setAlertsError] =
        useState("");

    const [refreshKey, setRefreshKey] =
        useState(0);

    const [notice, setNotice] =
        useState("");

    // ========================================================
    // BULK TRAINING MODAL STATE
    // ========================================================

    const dialogRef =
        useRef<HTMLDialogElement>(null);

    const [selectedIncidents, setSelectedIncidents] =
        useState<DashboardCriticalIncident[]>([]);

    const [requesting, setRequesting] =
        useState(false);

    const [requestError, setRequestError] =
        useState("");

    // ========================================================
    // FETCH CRITICAL INCIDENTS AND GENERAL ALERTS
    // ========================================================

    useEffect(() => {
        const controller = new AbortController();

        const fetchAlerts = async () => {
            setLoading(true);
            setIncidentError("");
            setAlertsError("");

            const [
                incidentsResult,
                alertsResult,
            ] = await Promise.allSettled([
                getCriticalIncidents(controller.signal),
                getGeneralAlerts(controller.signal),
            ]);

            if (controller.signal.aborted) {
                return;
            }

            // Critical incidents

            if (incidentsResult.status === "fulfilled") {
                setIncidentData(incidentsResult.value);
            } else {
                console.error(
                    "Error fetching critical incidents:",
                    incidentsResult.reason
                );

                setIncidentData(null);

                setIncidentError(
                    "Unable to load critical incidents."
                );
            }

            // General alerts

            if (alertsResult.status === "fulfilled") {
                setAlertsData(alertsResult.value);
            } else {
                console.error(
                    "Error fetching general alerts:",
                    alertsResult.reason
                );

                setAlertsData(null);

                setAlertsError(
                    "Unable to load general alerts."
                );
            }

            setLoading(false);
        };

        void fetchAlerts();

        return () => {
            controller.abort();
        };

    }, [refreshKey]);

    // ========================================================
    // ACTIVE ALERTS
    // ========================================================

    const incidents =
        incidentData?.incidents ?? [];

    const hasCriticalIncidents =
        Number(incidentData?.total_count ?? 0) > 0;

    const generalAlerts =
        (alertsData?.alerts ?? []).filter(
            (alert) => Number(alert.count) > 0
        );

    const failedSyncsAlert = generalAlerts.find(
        (alert) => alert.key === FAILED_SYNCS_KEY
    );

    const overdueTrainingAlert = generalAlerts.find(
        (alert) => alert.key === OVERDUE_TRAINING_KEY
    );

    const exceptions = generalAlerts.filter(
        (alert) =>
            alert.key !== FAILED_SYNCS_KEY &&
            alert.key !== OVERDUE_TRAINING_KEY
    );

    const hasOnboardWithoutShipAlert = generalAlerts.some(
        (alert) => alert.key === ONBOARD_WITHOUT_SHIP_KEY
    );

    // ========================================================
    // DYNAMIC FILTER COUNTS
    // ========================================================

    const incidentCategoryCount =
        hasCriticalIncidents ? 1 : 0;

    const everythingCount =
        generalAlerts.length + incidentCategoryCount;

    const exceptionsCount =
        exceptions.length + incidentCategoryCount;

    const failedSyncsCount =
        failedSyncsAlert ? 1 : 0;

    const overdueTrainingCount =
        overdueTrainingAlert ? 1 : 0;

    const filters: {
        key: AlertFilter;
        label: string;
        count: number | null;
    }[] = [
            {
                key: "everything",
                label: "Everything",
                count:
                    alertsData && incidentData
                        ? everythingCount
                        : null,
            },
            {
                key: "exceptions",
                label: "Exceptions",
                count:
                    alertsData && incidentData
                        ? exceptionsCount
                        : null,
            },
            {
                key: "failed_syncs",
                label: "Failed syncs",
                count: alertsData
                    ? failedSyncsCount
                    : null,
            },
            {
                key: "overdue_training",
                label: "Overdue training",
                count: alertsData
                    ? overdueTrainingCount
                    : null,
            },
        ];

    // ========================================================
    // FILTERED GENERAL ALERTS
    // ========================================================

    const visibleGeneralAlerts =
        activeFilter === "everything"
            ? generalAlerts
            : activeFilter === "exceptions"
                ? exceptions
                : [];

    const showCriticalIncidents =
        activeFilter === "everything" ||
        activeFilter === "exceptions";

    const showGeneralAlerts =
        activeFilter === "everything" ||
        activeFilter === "exceptions";

    // ========================================================
    // FAILED SYNCS - REAL SHIP DATA
    // ========================================================

    const generatedAt = new Date(
        alertsData?.generated_at ?? Date.now()
    ).getTime();

    const referenceTime =
        Number.isFinite(generatedAt)
            ? generatedAt
            : Date.now();

    const cutoffDate =
        referenceTime - 45 * 24 * 60 * 60 * 1000;

    const inactiveShips = (ships ?? [])
        .filter((ship) => {
            if (!ship.last_training_activity_at) {
                return false;
            }

            const lastActivity = new Date(
                ship.last_training_activity_at
            ).getTime();

            return (
                Number.isFinite(lastActivity) &&
                lastActivity < cutoffDate
            );
        })
        .sort(
            (a, b) =>
                new Date(
                    a.last_training_activity_at!
                ).getTime() -
                new Date(
                    b.last_training_activity_at!
                ).getTime()
        );

    // ========================================================
    // OVERDUE TRAINING - REAL SHIP DATA
    // ========================================================

    const overdueShips = (ships ?? [])
        .filter(
            (ship) =>
                Number(ship.training_assigned) > 0 &&
                Number(ship.training_completed) === 0
        )
        .sort(
            (a, b) =>
                Number(b.training_assigned) -
                Number(a.training_assigned)
        );

    // ========================================================
    // STATIC ACTION HANDLER
    // ========================================================

    const handleStaticAction = (label: string) => {
        setNotice(
            `"${label}" is not connected to a notification API yet.`
        );
    };

    // ========================================================
    // BULK INCIDENT TRAINING MODAL
    // ========================================================

    const openTrainingModal = () => {
        if (incidents.length === 0 || requesting) {
            return;
        }

        setSelectedIncidents([...incidents]);
        setRequestError("");
        setNotice("");

        dialogRef.current?.showModal();
    };

    const closeTrainingModal = () => {
        if (requesting) return;

        dialogRef.current?.close();

        setRequestError("");
        setSelectedIncidents([]);
    };

    // ========================================================
    // REQUEST TRAINING FOR ALL CRITICAL INCIDENTS
    // ========================================================

    const handleRequestTraining = async () => {
        if (requesting || selectedIncidents.length === 0) {
            return;
        }

        try {
            setRequesting(true);
            setRequestError("");

            const incidentIds = [
                ...new Set(
                    selectedIncidents.map(
                        (incident) => incident.incident_id
                    )
                ),
            ];

            const result =
                await requestOperationalIncidentTraining(
                    incidentIds
                );

            const requested = Number(
                result.data.successfully_requested ?? 0
            );

            const alreadyRequested = Number(
                result.data.already_requested ?? 0
            );

            const ineligible = Number(
                result.data.ineligible_incidents ?? 0
            );

            const messageParts: string[] = [];

            if (requested > 0) {
                messageParts.push(
                    `Training requested for ${formatNumber(
                        requested
                    )} ${requested === 1
                        ? "incident"
                        : "incidents"
                    }.`
                );
            }

            if (alreadyRequested > 0) {
                messageParts.push(
                    `${formatNumber(
                        alreadyRequested
                    )} already requested.`
                );
            }

            if (ineligible > 0) {
                messageParts.push(
                    `${formatNumber(
                        ineligible
                    )} no longer eligible.`
                );
            }

            setNotice(
                messageParts.join(" ") ||
                result.message
            );

            dialogRef.current?.close();

            setSelectedIncidents([]);

            // Refresh operational alerts

            setRefreshKey(
                (previous) => previous + 1
            );

            // Refresh dashboard summary and request list

            onTrainingRequested?.();

        } catch (error) {
            console.error(
                "Bulk incident training request failed:",
                error
            );

            const message = isAxiosError<{
                message?: string;
            }>(error)
                ? error.response?.data?.message
                : undefined;

            setRequestError(
                message ||
                "Unable to request training. Please try again."
            );

        } finally {
            setRequesting(false);
        }
    };

    // ========================================================
    // GENERAL ALERT ROW
    // ========================================================

    const renderAlertRow = (
        alert: DashboardAlert
    ) => {
        const actionLabel =
            ACTION_LABELS[alert.key];

        return (
            <div
                key={alert.key}
                className="
                    flex flex-col
                    sm:flex-row
                    sm:items-center
                    sm:justify-between
                    gap-4
                    px-5 py-4
                    bg-white
                    hover:bg-[#F4FAFC]
                    transition-colors
                "
            >
                {/* Alert Information */}

                <div className="flex-1 min-w-0">
                    <h3
                        className="
                            text-[17px]
                            font-semibold
                            text-black
                            leading-[1.5]
                        "
                    >
                        {alert.title}
                    </h3>

                    <p
                        className="
                            mt-1
                            text-[16px]
                            font-normal
                            text-[#555555]
                            leading-[1.6]
                        "
                    >
                        {alert.description}
                    </p>
                </div>

                {/* Action Button */}

                {actionLabel && (
                    <button
                        type="button"
                        onClick={() =>
                            handleStaticAction(
                                actionLabel
                            )
                        }
                        className={`
                            ${SECONDARY_BUTTON_CLASS}
                            w-full sm:w-[220px]
                            shrink-0
                            whitespace-nowrap
                        `}
                    >
                        {actionLabel}
                    </button>
                )}
            </div>
        );
    };

    // ========================================================
    // EMPTY STATE
    // ========================================================

    const renderEmptyState = (
        message: string
    ) => (
        <div
            className={`
                ${CARD_CLASS}
                px-6 py-8
                text-center
            `}
        >
            <p className="text-[17px] text-[#555555]">
                {message}
            </p>
        </div>
    );

    // ========================================================
    // SHIP DETAIL CARD
    // ========================================================

    const renderShipDetailCard = (
        alert: DashboardAlert,
        affectedShips: ShipTrainingCompletion[],
        type: "inactive" | "overdue"
    ) => {
        const actionLabel =
            type === "inactive"
                ? "Ask ships to check in"
                : "Remind the Masters";

        return (
            <section
                className={`
                    ${CARD_CLASS}
                    p-5
                `}
            >
                <div
                    className="
                        flex flex-wrap
                        items-start
                        gap-6
                    "
                >
                    {/* Left Side - Summary */}

                    <div
                        className="min-w-0"
                        style={{
                            flex: "3 1 280px",
                        }}
                    >
                        <h2
                            className="
                                text-[22px]
                                font-semibold
                                text-black
                                leading-[1.35]
                            "
                        >
                            {alert.title}
                        </h2>

                        <p
                            className="
                                mt-3
                                text-[16px]
                                text-[#555555]
                                leading-[1.7]
                            "
                        >
                            {alert.description}
                        </p>

                        <p
                            className="
                                mt-1
                                text-[15px]
                                text-[#555555]
                                leading-relaxed
                            "
                        >
                            {type === "inactive"
                                ? "Actual failed sync events are not recorded."
                                : "Training due dates are not currently tracked."}
                        </p>

                        <div className="mt-4 flex flex-wrap gap-2">
                            <button
                                type="button"
                                onClick={() =>
                                    handleStaticAction(
                                        actionLabel
                                    )
                                }
                                className={PRIMARY_BUTTON_CLASS}
                            >
                                {actionLabel}
                            </button>

                            <button
                                type="button"
                                onClick={() =>
                                    navigate("/training-dashboard")
                                }
                                className={SECONDARY_BUTTON_CLASS}
                            >
                                Open training report
                            </button>
                        </div>
                    </div>

                    {/* Right Side - Affected Ships */}

                    <div
                        className="
                            min-w-0
                            max-h-[250px]
                            overflow-y-auto
                            pr-3
                        "
                        style={{
                            flex: "2 1 220px",
                        }}
                    >
                        {fleetLoading ? (
                            <p className="py-4 text-[16px] text-[#555555]">
                                Loading ship details...
                            </p>

                        ) : !ships ? (

                            <p className="py-4 text-[16px] text-[#555555]">
                                Ship details are currently unavailable.
                            </p>

                        ) : affectedShips.length === 0 ? (

                            <p className="py-4 text-[16px] text-[#555555]">
                                No matching ship details were returned.
                            </p>

                        ) : (

                            <div className="divide-y divide-[#D9D9D9]">
                                {affectedShips.map((ship) => (
                                    <div
                                        key={ship.ship_id}
                                        className="
                                            flex
                                            items-center
                                            justify-between
                                            gap-3
                                            py-3
                                            border-b
                                            last:border-b-0
                                            border-[#D9D9D9]
                                        "
                                    >
                                        <span
                                            className="
                                                min-w-0
                                                text-[16px]
                                                font-medium
                                                text-black
                                                break-words
                                            "
                                        >
                                            {ship.ship_name}
                                        </span>

                                        <span
                                            className="
                                                shrink-0
                                                text-[15px]
                                                text-[#555555]
                                                text-right
                                            "
                                        >
                                            {type === "inactive"
                                                ? `Last seen ${formatDate(
                                                    ship.last_training_activity_at
                                                )}`
                                                : `${formatNumber(
                                                    ship.training_completed
                                                )} of ${formatNumber(
                                                    ship.training_assigned
                                                )}`}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </section>
        );
    };

    // ========================================================
    // MAIN UI
    // ========================================================

    return (
        <section className="w-full min-w-0 space-y-4">

            {/* ============================================= */}
            {/* FILTER BUTTONS                                */}
            {/* ============================================= */}

            <div className="flex flex-wrap items-center gap-2">
                {filters.map((filter) => (
                    <button
                        key={filter.key}
                        type="button"
                        aria-pressed={
                            activeFilter === filter.key
                        }
                        onClick={() => {
                            setActiveFilter(filter.key);
                            setNotice("");
                        }}
                        className={`
                            inline-flex
                            items-center
                            justify-center
                            gap-1
                            min-h-[34px]
                            px-5 py-2
                            rounded-[3px]
                            border
                            text-[15px]
                            font-medium
                            whitespace-nowrap
                            cursor-pointer
                            transition-colors

                            ${activeFilter === filter.key
                                ? `
                                        bg-[#E5EFED]
                                        text-[#143D42]
                                        border-[#A9BFBA]
                                    `
                                : `
                                        bg-white
                                        text-black
                                        border-[#D9D9D9]
                                        hover:bg-[#E5F3FC]
                                    `
                            }
                        `}
                    >
                        {filter.label}

                        <span>
                            {loading
                                ? "…"
                                : filter.count ?? "—"}
                        </span>
                    </button>
                ))}
            </div>

            {/* ============================================= */}
            {/* STATUS MESSAGE                                */}
            {/* ============================================= */}

            {notice && (
                <div
                    role="status"
                    className="
                        flex
                        items-center
                        justify-between
                        gap-3
                        px-4 py-3
                        rounded-[4px]
                        border border-[#C4DEDB]
                        bg-[#F1F8F6]
                        text-[16px]
                        text-[#143D42]
                    "
                >
                    <span>{notice}</span>

                    <button
                        type="button"
                        onClick={() => setNotice("")}
                        className="
                            shrink-0
                            font-medium
                            cursor-pointer
                            hover:underline
                        "
                    >
                        Dismiss
                    </button>
                </div>
            )}

            {/* ============================================= */}
            {/* LOADING STATE                                 */}
            {/* ============================================= */}

            {loading && (
                <div className="space-y-3 animate-pulse">
                    <div className={`${CARD_CLASS} h-[160px]`} />

                    <div className={`${CARD_CLASS} h-[80px]`} />

                    <div className={`${CARD_CLASS} h-[80px]`} />
                </div>
            )}

            {/* ============================================= */}
            {/* ERROR STATE                                   */}
            {/* ============================================= */}

            {!loading &&
                (
                    alertsError ||
                    (
                        showCriticalIncidents &&
                        incidentError
                    )
                ) && (
                    <div
                        className="
                            rounded-[6px]
                            border border-[#E5C7C7]
                            bg-white
                            p-4
                            text-[16px]
                            text-[#8B2525]
                        "
                    >
                        {showCriticalIncidents &&
                            incidentError && (
                                <p>{incidentError}</p>
                            )}

                        {alertsError && (
                            <p>{alertsError}</p>
                        )}

                        <button
                            type="button"
                            onClick={() =>
                                setRefreshKey(
                                    (previous) => previous + 1
                                )
                            }
                            className="
                                mt-2
                                font-semibold
                                underline
                                cursor-pointer
                            "
                        >
                            Retry
                        </button>
                    </div>
                )}

            {/* ============================================= */}
            {/* CRITICAL INCIDENTS                            */}
            {/* EVERYTHING AND EXCEPTIONS                     */}
            {/* ============================================= */}

            {!loading &&
                showCriticalIncidents &&
                hasCriticalIncidents &&
                incidentData && (
                    <div className={`${CARD_CLASS} p-5`}>
                        <div
                            className="
                                flex flex-wrap
                                items-start
                                gap-6
                            "
                        >
                            {/* Left - Summary */}

                            <div
                                className="min-w-0"
                                style={{
                                    flex: "3 1 280px",
                                }}
                            >
                                <h2
                                    className="
                                        text-[22px]
                                        font-semibold
                                        text-black
                                        leading-[1.35]
                                    "
                                >
                                    {formatNumber(
                                        incidentData.total_count
                                    )}{" "}

                                    {incidentData.total_count === 1
                                        ? "critical incident still open"
                                        : "critical incidents still open"}

                                    {" with no training requested"}
                                </h2>

                                <p
                                    className="
                                        mt-3
                                        text-[16px]
                                        text-[#555555]
                                        leading-relaxed
                                    "
                                >
                                    {incidentData.oldest_incident_at
                                        ? `The oldest has been open since ${formatDate(
                                            incidentData.oldest_incident_at
                                        )}.`
                                        : "Oldest incident date unavailable."}
                                </p>

                                <div
                                    className="
                                        mt-4
                                        flex flex-wrap
                                        items-center
                                        gap-2
                                    "
                                >
                                    <button
                                        type="button"
                                        disabled={
                                            requesting ||
                                            incidents.length === 0
                                        }
                                        onClick={openTrainingModal}
                                        className={PRIMARY_BUTTON_CLASS}
                                    >
                                        Request training for all
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            navigate("/incidents")
                                        }
                                        className={SECONDARY_BUTTON_CLASS}
                                    >
                                        Open incidents
                                    </button>
                                </div>
                            </div>

                            {/* Right - Incident List */}

                            <div
                                className="
                                    min-w-0
                                    max-h-[260px]
                                    overflow-y-auto
                                    pr-3
                                    divide-y divide-[#D9D9D9]
                                "
                                style={{
                                    flex: "2 1 220px",
                                }}
                            >
                                {incidents.map((incident) => (
                                    <div
                                        key={incident.incident_id}
                                        className="
                                            flex
                                            items-start
                                            justify-between
                                            gap-3
                                            py-3
                                            first:pt-0
                                        "
                                    >
                                        <div className="min-w-0">
                                            <p
                                                className="
                                                    text-[16px]
                                                    font-medium
                                                    text-black
                                                    leading-[1.5]
                                                    break-words
                                                "
                                            >
                                                {incident.title}
                                            </p>

                                            {/* {(incident.ship_name ||
                                                incident.company_name) && (
                                                    <p
                                                        className="
                                                            mt-1
                                                            text-[14px]
                                                            text-[#555555]
                                                        "
                                                    >
                                                        {[
                                                            incident.ship_name,
                                                            incident.company_name,
                                                        ]
                                                            .filter(Boolean)
                                                            .join(" · ")}
                                                    </p>
                                                )} */}
                                        </div>

                                        <span
                                            className="
                                                shrink-0
                                                text-[15px]
                                                text-[#555555]
                                                text-right
                                            "
                                        >
                                            {formatDate(
                                                incident.occurred_at ??
                                                incident.created_at
                                            )}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

            {/* ============================================= */}
            {/* GENERAL ALERTS                                */}
            {/* EVERYTHING AND EXCEPTIONS                     */}
            {/* ============================================= */}

            {!loading &&
                showGeneralAlerts &&
                alertsData && (
                    <div
                        className={`
                            ${CARD_CLASS}
                            divide-y divide-[#D9D9D9]
                        `}
                    >
                        {visibleGeneralAlerts.map(
                            renderAlertRow
                        )}

                        {/* No active general alerts */}

                        {visibleGeneralAlerts.length === 0 && (
                            <div className="px-5 py-6">
                                <p className="text-[16px] text-[#555555]">
                                    No active general alerts in this category.
                                </p>
                            </div>
                        )}

                        {/* Static Placeholder - Onboard without ship */}

                        {!hasOnboardWithoutShipAlert && (
                            <div
                                className="
                                    flex flex-col
                                    sm:flex-row
                                    sm:items-center
                                    sm:justify-between
                                    gap-4
                                    px-5 py-4
                                    bg-white
                                    hover:bg-[#F4FAFC]
                                    transition-colors
                                "
                            >
                                <div className="flex-1 min-w-0">
                                    <h3
                                        className="
                                            text-[17px]
                                            font-semibold
                                            text-black
                                            leading-[1.5]
                                        "
                                    >
                                        Seafarers marked onboard with no ship recorded
                                    </h3>

                                    <p
                                        className="
                                            mt-1
                                            text-[16px]
                                            text-[#555555]
                                            leading-relaxed
                                        "
                                    >
                                        Data not available yet.
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={() =>
                                        handleStaticAction(
                                            "Ask companies to update"
                                        )
                                    }
                                    className={`
                                        ${SECONDARY_BUTTON_CLASS}
                                        w-full sm:w-[220px]
                                        shrink-0
                                        whitespace-nowrap
                                    `}
                                >
                                    Ask companies to update
                                </button>
                            </div>
                        )}
                    </div>
                )}

            {/* ============================================= */}
            {/* FAILED SYNCS FILTER                           */}
            {/* ============================================= */}

            {!loading &&
                activeFilter === "failed_syncs" &&
                alertsData && (
                    failedSyncsAlert
                        ? renderShipDetailCard(
                            failedSyncsAlert,
                            inactiveShips,
                            "inactive"
                        )
                        : renderEmptyState(
                            "No ships with recorded training inactivity of over 45 days."
                        )
                )}

            {/* ============================================= */}
            {/* OVERDUE TRAINING FILTER                       */}
            {/* ============================================= */}

            {!loading &&
                activeFilter === "overdue_training" &&
                alertsData && (
                    overdueTrainingAlert
                        ? renderShipDetailCard(
                            overdueTrainingAlert,
                            overdueShips,
                            "overdue"
                        )
                        : renderEmptyState(
                            "No ships with assigned training and zero completions."
                        )
                )}

            {/* ============================================= */}
            {/* BULK TRAINING REQUEST MODAL                   */}
            {/* ============================================= */}

            <dialog
                ref={dialogRef}
                aria-labelledby="bulk-training-title"
                onCancel={(event) => {
                    if (requesting) {
                        event.preventDefault();
                    }
                }}
                className="
                    fixed inset-0
                    m-auto
                    w-[92vw]
                    max-w-[560px]
                    max-h-[90vh]
                    overflow-y-auto
                    bg-white
                    rounded-[6px]
                    border border-[#D9D9D9]
                    p-5 sm:p-6
                    text-black
                    backdrop:bg-black/40
                "
            >
                {/* Modal Title */}

                <h2
                    id="bulk-training-title"
                    className="
                        text-[22px]
                        font-semibold
                        text-black
                        leading-snug
                    "
                >
                    Request training for{" "}
                    {formatNumber(
                        selectedIncidents.length
                    )}{" "}
                    {selectedIncidents.length === 1
                        ? "critical incident?"
                        : "critical incidents?"}
                </h2>

                <p
                    className="
                        mt-3
                        text-[16px]
                        text-[#555555]
                        leading-relaxed
                    "
                >
                    This asks for 3D and Immersive training
                    for every eligible incident in the list.
                </p>

                {/* Selected Incidents */}

                <div
                    className="
                        mt-4
                        border border-[#D9D9D9]
                        rounded-[4px]
                        divide-y divide-[#D9D9D9]
                        max-h-[300px]
                        overflow-y-auto
                    "
                >
                    {selectedIncidents.map((incident) => (
                        <div
                            key={incident.incident_id}
                            className="
                                px-4 py-3
                                text-[16px]
                                leading-relaxed
                            "
                        >
                            <span className="font-semibold text-black">
                                {incident.title}
                            </span>

                            <span className="ml-1.5 text-[#555555]">
                                {[
                                    incident.ship_name,
                                    formatDate(
                                        incident.occurred_at ??
                                        incident.created_at
                                    ),
                                ]
                                    .filter(Boolean)
                                    .join(", ")}
                            </span>
                        </div>
                    ))}
                </div>

                {/* Error Message */}

                {requestError && (
                    <p
                        role="alert"
                        className="
                            mt-3
                            text-[16px]
                            text-[#8B2525]
                        "
                    >
                        {requestError}
                    </p>
                )}

                {/* Modal Buttons */}

                <div
                    className="
                        mt-5
                        flex flex-wrap
                        items-center
                        justify-end
                        gap-2
                    "
                >
                    <button
                        type="button"
                        disabled={requesting}
                        onClick={closeTrainingModal}
                        className={SECONDARY_BUTTON_CLASS}
                    >
                        Cancel
                    </button>

                    <button
                        type="button"
                        disabled={
                            requesting ||
                            selectedIncidents.length === 0
                        }
                        onClick={handleRequestTraining}
                        className={PRIMARY_BUTTON_CLASS}
                    >
                        {requesting
                            ? "Requesting training..."
                            : "Request training"}
                    </button>
                </div>
            </dialog>
        </section>
    );
}