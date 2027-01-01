import {
    useEffect,
    useRef,
    useState,
} from "react";

import { useNavigate } from "react-router-dom";

import {
    getCriticalIncidents,
    requestBulkIncidentTraining,
    type CriticalIncidentsData,
} from "./api";

// ============================================================
// FORMATTING FUNCTIONS
// ============================================================

const formatNumber = (value: number): string => {
    return new Intl.NumberFormat("en-IN").format(value);
};

const formatDashboardDate = (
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
// TYPES
// ============================================================

type CriticalIncident =
    CriticalIncidentsData["incidents"][number];

// ============================================================
// BUTTON STYLES
// ============================================================

const PRIMARY_BUTTON = `
    inline-flex items-center justify-center
    min-h-[44px]
    rounded-[4px]
    bg-blue-700
    border border-blue-700
    px-[18px] py-2.5
    text-[15px] font-medium
    text-white
    cursor-pointer
    hover:bg-blue-800
    disabled:cursor-not-allowed
    disabled:bg-blue-300
    disabled:border-blue-300
`;

const SECONDARY_BUTTON = `
    inline-flex items-center justify-center
    min-h-[44px]
    rounded-[4px]
    bg-white
    border border-[#BDBDBD]
    px-[18px] py-2.5
    text-[15px] font-medium
    text-black
    cursor-pointer
    hover:bg-gray-50
    disabled:cursor-not-allowed
`;

// ============================================================
// MAIN COMPONENT
// ============================================================

export default function CriticalIncidents() {
    const navigate = useNavigate();

    const modalRef =
        useRef<HTMLDialogElement | null>(null);

    const submittingRef = useRef(false);

    // ========================================================
    // INCIDENT DATA STATE
    // ========================================================

    const [data, setData] =
        useState<CriticalIncidentsData | null>(null);

    const [loading, setLoading] =
        useState(true);

    const [error, setError] =
        useState<string | null>(null);

    const [refreshKey, setRefreshKey] =
        useState(0);

    // ========================================================
    // REQUEST MODAL STATE
    // ========================================================

    const [selectedIncidents, setSelectedIncidents] =
        useState<CriticalIncident[] | null>(null);

    const [submitting, setSubmitting] =
        useState(false);

    const [actionMessage, setActionMessage] =
        useState<string | null>(null);

    const [actionError, setActionError] =
        useState<string | null>(null);

    // ========================================================
    // FETCH CRITICAL INCIDENTS
    // ========================================================

    useEffect(() => {
        const controller = new AbortController();

        const fetchCriticalIncidents = async () => {
            try {
                setLoading(true);
                setError(null);

                const response =
                    await getCriticalIncidents(
                        controller.signal
                    );

                if (!controller.signal.aborted) {
                    setData(response);
                }

            } catch (err) {
                if (!controller.signal.aborted) {
                    console.error(
                        "Error fetching critical incidents:",
                        err
                    );

                    setError(
                        "Unable to load critical incidents."
                    );
                }

            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        void fetchCriticalIncidents();

        return () => controller.abort();

    }, [refreshKey]);

    // ========================================================
    // CONTROL CONFIRMATION MODAL
    // ========================================================

    useEffect(() => {
        const modal = modalRef.current;

        if (!modal) return;

        if (selectedIncidents !== null) {
            if (!modal.open) {
                modal.showModal();
            }
        } else {
            if (modal.open) {
                modal.close();
            }
        }
    }, [selectedIncidents]);

    // ========================================================
    // REFRESH INCIDENTS
    // ========================================================

    const refresh = () => {
        setRefreshKey((previous) => previous + 1);
    };

    // ========================================================
    // INCIDENT DATA
    // ========================================================

    const incidents = data?.incidents ?? [];

    // Display the latest three incidents in the dashboard.

    const visibleIncidents =
        incidents.slice(0, 3);

    const incidentIds = Array.from(
        new Set(
            incidents.map(
                (incident) => incident.incident_id
            )
        )
    );

    // Prevent incomplete bulk submissions if the API
    // does not return every eligible incident.

    const hasCompleteIncidentList =
        data !== null &&
        incidentIds.length === Number(data.total_count);

    // ========================================================
    // OPEN CONFIRMATION MODAL
    // ========================================================

    const openRequestModal = () => {
        if (
            loading ||
            submitting ||
            incidents.length === 0 ||
            !hasCompleteIncidentList
        ) {
            return;
        }

        setActionError(null);
        setActionMessage(null);

        // Capture the incidents included in this confirmation.
        // The backend will recheck their eligibility.

        const uniqueIncidents = Array.from(
            new Map(
                incidents.map((incident) => [
                    incident.incident_id,
                    incident,
                ])
            ).values()
        );

        setSelectedIncidents(uniqueIncidents);
    };

    // ========================================================
    // CLOSE CONFIRMATION MODAL
    // ========================================================

    const closeRequestModal = () => {
        if (submittingRef.current) {
            return;
        }

        setSelectedIncidents(null);
        setActionError(null);
    };

    // ========================================================
    // REQUEST TRAINING FOR ALL INCIDENTS
    // ========================================================

    const handleRequestTrainingForAll = async () => {
        if (
            submittingRef.current ||
            !selectedIncidents ||
            selectedIncidents.length === 0
        ) {
            return;
        }

        const selectedIncidentIds = Array.from(
            new Set(
                selectedIncidents.map(
                    (incident) => incident.incident_id
                )
            )
        );

        submittingRef.current = true;

        setSubmitting(true);
        setActionError(null);
        setActionMessage(null);

        try {
            // ================================================
            // SINGLE BULK API REQUEST
            // ================================================

            const response =
                await requestBulkIncidentTraining(
                    selectedIncidentIds
                );

            if (!response.success || !response.data) {
                throw new Error(
                    response.message ||
                    "Bulk training request failed."
                );
            }

            const {
                successfully_requested,
                already_requested,
                ineligible_incidents,
                failed,
            } = response.data;

            // ================================================
            // BUILD RESPONSE MESSAGE
            // ================================================

            const messages: string[] = [];

            if (successfully_requested > 0) {
                messages.push(
                    `Training successfully requested for ${formatNumber(
                        successfully_requested
                    )} ${
                        successfully_requested === 1
                            ? "incident"
                            : "incidents"
                    }.`
                );
            }

            if (already_requested > 0) {
                messages.push(
                    `${formatNumber(
                        already_requested
                    )} previously requested ${
                        already_requested === 1
                            ? "incident was"
                            : "incidents were"
                    } skipped.`
                );
            }

            if (ineligible_incidents > 0) {
                messages.push(
                    `${formatNumber(
                        ineligible_incidents
                    )} ${
                        ineligible_incidents === 1
                            ? "incident is"
                            : "incidents are"
                    } no longer eligible.`
                );
            }

            if (messages.length > 0) {
                setActionMessage(
                    messages.join(" ")
                );
            } else if (failed === 0) {
                setActionMessage(
                    response.message ||
                    "Training requests processed successfully."
                );
            }

            if (failed > 0) {
                setActionError(
                    `${formatNumber(
                        failed
                    )} training request(s) could not be completed.`
                );
            }

            // Close confirmation modal.

            setSelectedIncidents(null);

            // Fetch the updated list from the backend.
            // Requested incidents will no longer appear
            // in the applicable company's dashboard.

            refresh();

        } catch (err) {
            console.error(
                "Bulk incident training request failed:",
                err
            );

            setActionError(
                "Unable to request training. Please try again."
            );

        } finally {
            submittingRef.current = false;
            setSubmitting(false);
        }
    };

    // ========================================================
    // RENDER
    // ========================================================

    return (
        <section
            aria-label="Critical incidents without training"
            className="
                w-full min-w-0
                bg-white
                rounded-[6px]
                border border-[#D9D9D9]
                p-[22px]
                text-black
            "
            style={{
                letterSpacing: "0.3px",
            }}
        >
            {/* ============================================= */}
            {/* LOADING STATE                                 */}
            {/* ============================================= */}

            {loading && !data && (
                <div
                    className="
                        flex flex-wrap
                        gap-x-[36px]
                        gap-y-5
                        animate-pulse
                    "
                >
                    <div
                        className="min-w-0 space-y-4"
                        style={{
                            flex: "1.5 1 370px",
                        }}
                    >
                        <div className="h-6 w-full bg-gray-200 rounded" />

                        <div className="h-6 w-4/5 bg-gray-200 rounded" />

                        <div className="h-4 w-3/4 bg-gray-100 rounded" />

                        <div className="flex gap-2">
                            <div className="h-11 w-44 bg-gray-100 rounded" />

                            <div className="h-11 w-32 bg-gray-100 rounded" />
                        </div>
                    </div>

                    <div
                        className="min-w-0 space-y-4"
                        style={{
                            flex: "1 1 230px",
                        }}
                    >
                        {[1, 2, 3].map((item) => (
                            <div
                                key={item}
                                className="
                                    h-9 w-full
                                    bg-gray-100
                                    rounded
                                "
                            />
                        ))}
                    </div>
                </div>
            )}

            {/* ============================================= */}
            {/* ERROR STATE                                   */}
            {/* ============================================= */}

            {error && (
                <div
                    className="
                        flex items-center
                        justify-between
                        gap-3
                    "
                >
                    <div>
                        <h2
                            className="
                                text-[18px]
                                font-semibold
                                text-black
                            "
                        >
                            Critical incidents
                        </h2>

                        <p
                            className="
                                mt-2
                                text-[15px]
                                text-[#871E24]
                            "
                        >
                            {error}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={refresh}
                        disabled={loading}
                        className={SECONDARY_BUTTON}
                    >
                        Retry
                    </button>
                </div>
            )}

            {/* ============================================= */}
            {/* EMPTY STATE                                   */}
            {/* ============================================= */}

            {!loading &&
                !error &&
                data &&
                data.total_count === 0 && (
                    <div>
                        <h2
                            className="
                                text-[20px]
                                font-semibold
                                leading-[1.4]
                                text-black
                            "
                        >
                            No critical incidents without
                            training requests
                        </h2>

                        <p
                            className="
                                mt-2
                                text-[15px]
                                text-black
                            "
                        >
                            No matching open incidents
                            were found.
                        </p>

                        <button
                            type="button"
                            onClick={() =>
                                navigate("/incidents")
                            }
                            className={`
                                ${SECONDARY_BUTTON}
                                mt-4
                            `}
                        >
                            Open incidents
                        </button>
                    </div>
                )}

            {/* ============================================= */}
            {/* MAIN INCIDENT CONTENT                         */}
            {/* ============================================= */}

            {data &&
                !error &&
                data.total_count > 0 && (
                    <div
                        className="
                            flex flex-wrap
                            items-start
                            gap-x-[36px]
                            gap-y-5
                        "
                    >
                        {/* ================================= */}
                        {/* LEFT COLUMN - INCIDENT SUMMARY    */}
                        {/* ================================= */}

                        <div
                            className="min-w-0"
                            style={{
                                flex: "1.5 1 370px",
                            }}
                        >
                            <h2
                                className="
                                    text-[24px]
                                    font-semibold
                                    leading-[1.25]
                                    text-black
                                "
                            >
                                {formatNumber(
                                    data.total_count
                                )}

                                {" "}

                                {data.total_count === 1
                                    ? "critical incident still open"
                                    : "critical incidents still open"}

                                {" with no training requested"}
                            </h2>

                            <p
                                className="
                                    mt-[14px]
                                    text-[16px]
                                    font-normal
                                    leading-[1.55]
                                    text-black
                                "
                            >
                                {data.oldest_incident_at ? (
                                    <>
                                        The oldest has been
                                        open since{" "}

                                        {formatDashboardDate(
                                            data.oldest_incident_at
                                        )}

                                        .
                                    </>
                                ) : (
                                    "The oldest incident date is unavailable."
                                )}
                            </p>

                            {/* ============================= */}
                            {/* ACTION BUTTONS                */}
                            {/* ============================= */}

                            <div
                                className="
                                    flex flex-wrap
                                    items-center
                                    gap-[10px]
                                    mt-[18px]
                                "
                            >
                                <button
                                    type="button"
                                    onClick={openRequestModal}
                                    disabled={
                                        loading ||
                                        submitting ||
                                        !hasCompleteIncidentList
                                    }
                                    className={PRIMARY_BUTTON}
                                >
                                    Request training for all
                                </button>

                                <button
                                    type="button"
                                    onClick={() =>
                                        navigate("/incidents")
                                    }
                                    className={
                                        SECONDARY_BUTTON
                                    }
                                >
                                    Open incidents
                                </button>
                            </div>

                            {!hasCompleteIncidentList && (
                                <p
                                    className="
                                        mt-3
                                        text-[13px]
                                        text-[#871E24]
                                    "
                                >
                                    The complete incident
                                    list is required for
                                    bulk training requests.
                                </p>
                            )}
                        </div>

                        {/* ================================= */}
                        {/* RIGHT COLUMN - LATEST INCIDENTS   */}
                        {/* ================================= */}

                        <div
                            className="
                                min-w-0
                                flex flex-col
                                bg-white
                            "
                            style={{
                                flex: "1 1 230px",
                            }}
                        >
                            {visibleIncidents.map(
                                (incident) => (
                                    <div
                                        key={
                                            incident.incident_id
                                        }
                                        className="
                                            flex items-start
                                            justify-between
                                            gap-[14px]
                                            py-[11px]
                                            border-b
                                            border-[#D9D9D9]
                                            first:pt-0
                                        "
                                    >
                                        <p
                                            className="
                                                min-w-0
                                                text-[15px]
                                                font-medium
                                                leading-[1.35]
                                                text-black
                                                break-words
                                            "
                                        >
                                            {incident.title}
                                        </p>

                                        <span
                                            className="
                                                shrink-0
                                                text-[14px]
                                                font-normal
                                                text-black
                                                text-right
                                                whitespace-nowrap
                                            "
                                        >
                                            {formatDashboardDate(
                                                incident.occurred_at ??
                                                incident.created_at
                                            )}
                                        </span>
                                    </div>
                                )
                            )}
                        </div>
                    </div>
                )}

            {/* ============================================= */}
            {/* SUCCESS MESSAGE                               */}
            {/* ============================================= */}

            {actionMessage && (
                <p
                    role="status"
                    className="
                        mt-4
                        text-[14px]
                        font-medium
                        text-[#245E51]
                    "
                >
                    {actionMessage}
                </p>
            )}

            {/* ============================================= */}
            {/* ACTION ERROR - OUTSIDE MODAL                  */}
            {/* ============================================= */}

            {actionError && !selectedIncidents && (
                <p
                    role="alert"
                    className="
                        mt-4
                        text-[14px]
                        font-medium
                        text-[#871E24]
                    "
                >
                    {actionError}
                </p>
            )}

            {/* ============================================= */}
            {/* REQUEST TRAINING CONFIRMATION MODAL           */}
            {/* ============================================= */}

            <dialog
                ref={modalRef}
                aria-labelledby="bulk-training-modal-title"
                aria-describedby="bulk-training-modal-description"
                onCancel={(event) => {
                    event.preventDefault();
                    closeRequestModal();
                }}
                className="
                    fixed inset-0
                    m-auto
                    max-w-[550px]
                    max-h-[90vh]
                    overflow-y-auto
                    rounded-[6px]
                    bg-white
                    border border-[#D9D9D9]
                    shadow-xl
                    p-5
                    text-black
                    backdrop:bg-black/40
                "
                style={{
                    width: "calc(100% - 32px)",
                    letterSpacing: "0.3px",
                }}
            >
                {selectedIncidents && (
                    <>
                        {/* ============================= */}
                        {/* MODAL HEADING                 */}
                        {/* ============================= */}

                        <h2
                            id="bulk-training-modal-title"
                            className="
                                text-[20px]
                                font-semibold
                                leading-[1.4]
                                text-black
                            "
                        >
                            Request training for{" "}

                            {formatNumber(
                                selectedIncidents.length
                            )}

                            {" "}

                            {selectedIncidents.length === 1
                                ? "critical incident"
                                : "critical incidents"}

                            ?
                        </h2>

                        <p
                            id="bulk-training-modal-description"
                            className="
                                mt-2
                                text-[15px]
                                font-normal
                                leading-[1.5]
                                text-black
                            "
                        >
                            This asks for 3D and Immersive
                            training for every incident
                            in the list.
                        </p>

                        {/* ============================= */}
                        {/* ALL SELECTED INCIDENTS        */}
                        {/* ============================= */}

                        <div
                            className="
                                mt-5
                                rounded-[4px]
                                border border-[#D9D9D9]
                                divide-y
                                divide-[#D9D9D9]
                                max-h-[320px]
                                overflow-y-auto
                            "
                        >
                            {selectedIncidents.map(
                                (incident) => (
                                    <div
                                        key={
                                            incident.incident_id
                                        }
                                        className="
                                            px-4 py-3
                                            text-[15px]
                                            leading-[1.5]
                                            bg-white
                                        "
                                    >
                                        <span
                                            className="
                                                font-medium
                                                text-black
                                            "
                                        >
                                            {incident.title}
                                        </span>

                                        <span
                                            className="
                                                ml-1
                                                text-[13px]
                                                font-normal
                                                text-black
                                            "
                                        >
                                            {[
                                                incident.ship_name,

                                                formatDashboardDate(
                                                    incident.occurred_at ??
                                                    incident.created_at
                                                ),
                                            ]
                                                .filter(Boolean)
                                                .join(", ")}
                                        </span>
                                    </div>
                                )
                            )}
                        </div>

                        {/* ============================= */}
                        {/* SUBMISSION ERROR              */}
                        {/* ============================= */}

                        {actionError && (
                            <p
                                role="alert"
                                className="
                                    mt-4
                                    text-[14px]
                                    text-[#871E24]
                                "
                            >
                                {actionError}
                            </p>
                        )}

                        {/* ============================= */}
                        {/* SUBMISSION STATUS             */}
                        {/* ============================= */}

                        {submitting && (
                            <p
                                role="status"
                                className="
                                    mt-4
                                    text-[14px]
                                    text-black
                                "
                            >
                                Submitting training requests...
                            </p>
                        )}

                        {/* ============================= */}
                        {/* MODAL BUTTONS                 */}
                        {/* ============================= */}

                        <div
                            className="
                                flex flex-wrap
                                items-center
                                justify-end
                                gap-[10px]
                                mt-5
                            "
                        >
                            <button
                                type="button"
                                onClick={closeRequestModal}
                                disabled={submitting}
                                className={
                                    SECONDARY_BUTTON
                                }
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                onClick={() =>
                                    void handleRequestTrainingForAll()
                                }
                                disabled={
                                    submitting ||
                                    selectedIncidents.length === 0
                                }
                                className={PRIMARY_BUTTON}
                            >
                                {submitting
                                    ? "Requesting training..."
                                    : "Request training"}
                            </button>
                        </div>
                    </>
                )}
            </dialog>
        </section>
    );
}