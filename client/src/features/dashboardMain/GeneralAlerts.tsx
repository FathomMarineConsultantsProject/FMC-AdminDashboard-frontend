import { useEffect, useState } from "react";

import {
    CheckCircle2,
    RefreshCw,
} from "lucide-react";

import {
    getGeneralAlerts,
    type GeneralAlertsData,
} from "./api";

type DashboardAlert = GeneralAlertsData["alerts"][number];

interface GeneralAlertsProps {
    onAlertAction?: (
        alert: DashboardAlert
    ) => void;
}

// Button labels mapped to existing backend alert keys
const ALERT_ACTIONS: Record<string, string> = {
    expired_subscriptions: "Send renewal notices",

    upcoming_officer_disembarkation: "Send to crewing",

    ships_no_training_completion: "Remind the Masters",

    ships_training_inactive: "Ask ships to check in",

    ready_seafarers_failed_assessment: "Assign retakes",

    assessments_without_reviewer: "Ask Masters to sign off",
};

export default function GeneralAlerts({
    onAlertAction,
}: GeneralAlertsProps) {
    const [data, setData] =
        useState<GeneralAlertsData | null>(null);

    const [loading, setLoading] = useState(true);

    const [error, setError] =
        useState<string | null>(null);

    const [actionMessage, setActionMessage] =
        useState<string | null>(null);

    const [refreshKey, setRefreshKey] = useState(0);

    useEffect(() => {
        const controller = new AbortController();

        const fetchGeneralAlerts = async () => {
            try {
                setLoading(true);
                setError(null);

                const response = await getGeneralAlerts(
                    controller.signal
                );

                if (!controller.signal.aborted) {
                    setData(response);
                }
            } catch (err) {
                if (!controller.signal.aborted) {
                    console.error(
                        "Error fetching general alerts:",
                        err
                    );

                    setError("Unable to load general alerts.");
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        fetchGeneralAlerts();

        return () => controller.abort();
    }, [refreshKey]);

    const refresh = () => {
        setRefreshKey((previous) => previous + 1);
    };

    const alerts = data?.alerts ?? [];

    // Alert action handler
    const handleAlertAction = (alert: DashboardAlert) => {
        setActionMessage(null);

        if (onAlertAction) {
            onAlertAction(alert);
            return;
        }

        // setActionMessage(
        //     "Notification routing has not been configured yet. No action was submitted."
        // );
    };

    return (
        <section
            className="
                w-full
                bg-white
                rounded-[6px]
                border border-[#D9D9D9]
                overflow-hidden
            "
        >
            {/* Loading State */}

            {loading && !data && (
                <div className="divide-y divide-[#D9D9D9]">
                    {[1, 2, 3, 4].map((item) => (
                        <div
                            key={item}
                            className="
                                bg-white
                                px-5 py-4
                                flex flex-wrap
                                items-center
                                justify-between
                                gap-4
                                animate-pulse
                            "
                        >
                            <div className="flex-1 space-y-3">
                                <div
                                    className="
                                        h-4 w-2/3
                                        rounded bg-gray-200
                                    "
                                />

                                <div
                                    className="
                                        h-3 w-4/5
                                        rounded bg-gray-100
                                    "
                                />
                            </div>

                            <div
                                className="
                                    w-[196px]
                                    h-[44px]
                                    rounded-[4px]
                                    bg-gray-100
                                "
                            />
                        </div>
                    ))}
                </div>
            )}

            {/* Error State */}

            {error && (
                <div
                    className="
                        flex items-center
                        justify-between gap-3
                        p-6
                        text-[15px]
                        text-[#8B2525]
                    "
                >
                    <span>{error}</span>

                    <button
                        type="button"
                        onClick={refresh}
                        disabled={loading}
                        className="
                            flex items-center gap-2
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

            {/* Action Feedback */}

            {actionMessage && (
                <div
                    role="status"
                    className="
                        flex items-center
                        justify-between
                        gap-4
                        px-5 py-3
                        bg-blue-50
                        border-b border-blue-100
                        text-[14px]
                        text-black
                    "
                >
                    <p>{actionMessage}</p>

                    <button
                        type="button"
                        onClick={() => setActionMessage(null)}
                        className="
                            text-[14px]
                            font-medium
                            cursor-pointer
                        "
                    >
                        Dismiss
                    </button>
                </div>
            )}

            {/* Empty State */}

            {!loading &&
                !error &&
                data &&
                alerts.length === 0 && (
                    <div
                        className="
                            py-10 px-6
                            flex flex-col
                            items-center text-center
                        "
                    >
                        <CheckCircle2
                            size={32}
                            className="text-emerald-600 mb-3"
                        />

                        <p
                            className="
                                text-[16px]
                                font-medium
                                text-black
                            "
                        >
                            No general alerts
                        </p>

                        <p
                            className="
                                mt-1
                                text-[15px]
                                text-black
                            "
                        >
                            No operational issues were
                            detected within your scope.
                        </p>
                    </div>
                )}

            {/* General Alerts List */}

            {data && !error && alerts.length > 0 && (
                <div className="divide-y divide-[#D9D9D9]">
                    {alerts.map((alert) => {
                        const actionLabel =
                            ALERT_ACTIONS[alert.key];

                        return (
                            <div
                                key={alert.key}
                                className="
                                    bg-white
                                    px-5 sm:px-6
                                    py-[18px]
                                    flex flex-wrap
                                    items-center
                                    justify-between
                                    gap-x-5
                                    gap-y-3
                                    hover:bg-[#F4FAFC]
                                    transition-colors
                                    duration-150
                                "
                            >
                                {/* Alert Information */}

                                <div
                                    className="min-w-0"
                                    style={{
                                        flex: "1 1 300px",
                                    }}
                                >
                                    <h3
                                        className="
                                            text-[18px]
                                            font-medium
                                            text-black
                                            leading-[1.5]
                                            tracking-[0.3px]
                                        "
                                    >
                                        {alert.title}
                                    </h3>

                                    <p
                                        className="
                                            mt-1
                                            text-[15px]
                                            font-normal
                                            text-slate-700
                                            leading-[1.5]
                                            tracking-[0.2px]
                                        "
                                    >
                                        {alert.description}
                                    </p>
                                </div>

                                {/* Alert Action Button */}

                                {actionLabel && (
                                    <button
                                        type="button"
                                        onClick={() =>
                                            handleAlertAction(alert)
                                        }
                                        className="
                                            w-[196px]
                                            max-w-full
                                            min-h-[44px]
                                            shrink-0
                                            inline-flex
                                            items-center
                                            justify-center
                                            px-4 py-2.5
                                            bg-white
                                            border border-[#B8B8B8]
                                            rounded-[4px]
                                            text-[14px]
                                            font-medium
                                            text-black
                                            text-center
                                            tracking-[0.2px]
                                            hover:bg-[#E5F3FC]
                                            hover:border-[#87BCE0]
                                            focus-visible:outline
                                            focus-visible:outline-2
                                            focus-visible:outline-blue-500
                                            cursor-pointer
                                            transition-colors
                                            duration-150
                                        "
                                    >
                                        {actionLabel}
                                    </button>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </section>
    );
}