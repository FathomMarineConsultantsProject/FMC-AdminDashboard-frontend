import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Info, RefreshCw } from "lucide-react";

import {
    getDashboardKPIs,
    type DashboardKPIData,
    type FleetReadinessKPI,
} from "./api";

// ============================================================
// COMPONENT PROPS
// ============================================================

interface DashboardKPIsProps {
    fleetReadiness?: FleetReadinessKPI | null;
    fleetReadinessLoading?: boolean;
}

// ============================================================
// KPI ITEM
// ============================================================

interface KPIItem {
    key: string;
    title: string;
    value: string;
    description: string;
    color: string;
    tooltip: string;
    path?: string;
}

// ============================================================
// FORMAT NUMBER
// ============================================================

const formatNumber = (
    value?: number | null
): string => {
    if (
        value == null ||
        !Number.isFinite(Number(value))
    ) {
        return "—";
    }

    return new Intl.NumberFormat("en-IN").format(
        Number(value)
    );
};

// ============================================================
// FORMAT PERCENTAGE - TWO DECIMAL PLACES
// ============================================================

const formatPercentage = (
    value?: number | null
): string => {
    if (
        value == null ||
        !Number.isFinite(Number(value))
    ) {
        return "N/A";
    }

    return `${Number(value).toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}%`;
};

// ============================================================
// MAIN DASHBOARD KPI COMPONENT
// ============================================================

export default function DashboardKPIs({
    fleetReadiness,
    fleetReadinessLoading = false,
}: DashboardKPIsProps) {
    const navigate = useNavigate();

    // ========================================================
    // STATE
    // ========================================================

    const [data, setData] =
        useState<DashboardKPIData | null>(null);

    const [loading, setLoading] = useState(true);

    const [error, setError] =
        useState<string | null>(null);

    const [refreshKey, setRefreshKey] = useState(0);

    // ========================================================
    // FETCH TOP DASHBOARD KPIs
    // ========================================================

    useEffect(() => {
        const controller = new AbortController();

        const fetchKPIs = async () => {
            try {
                setLoading(true);
                setError(null);

                const response =
                    await getDashboardKPIs(
                        controller.signal
                    );

                if (!controller.signal.aborted) {
                    setData(response);
                }

            } catch (err) {
                if (!controller.signal.aborted) {
                    console.error(
                        "Error fetching dashboard KPIs:",
                        err
                    );

                    setError(
                        "Unable to load dashboard KPIs."
                    );
                }

            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        void fetchKPIs();

        return () => controller.abort();

    }, [refreshKey]);

    // ========================================================
    // REFRESH
    // ========================================================

    const refresh = () => {
        setRefreshKey((previous) => previous + 1);
    };

    // ========================================================
    // FLEET COMPLIANCE
    // REUSE FLEET IN NUMBERS DATA
    // ========================================================

    const fleetCompliance =
        fleetReadiness?.fully_ready_percentage
        ?? data?.fleet_compliance;

    const fullyReadySeafarers =
        fleetReadiness?.fully_ready
        ?? data?.fully_ready_seafarers;

    // ========================================================
    // FOUR DASHBOARD KPIs
    // ========================================================

    const kpis: KPIItem[] = [
        // ====================================================
        // KPI 1 - OPEN INCIDENTS
        // ====================================================

        {
            key: "open_incidents",

            title: "Open incidents",

            value: formatNumber(
                data?.open_incidents
            ),

            description:
                `${formatNumber(
                    data?.incidents_without_training
                )} without training`,

            color: "text-[#871E24]",

            tooltip:
                "Total unresolved incidents within your scope.",

            path: "/incidents",
        },

        // ====================================================
        // KPI 2 - TRAINING PENDING
        // ====================================================

        {
            key: "training_pending",

            title: "People with training pending",

            value: formatNumber(
                data?.training_pending
            ),

            description:
                `of ${formatNumber(
                    data?.learners_with_assigned_training
                )} with training assigned`,

            color: "text-[#715411]",

            tooltip:
                "Seafarers with outstanding assigned training.",

            path: "/analytics",
        },

        // ====================================================
        // KPI 3 - ACTIVE MODULES
        // ====================================================

        {
            key: "active_modules",

            title: "Active modules",

            value: formatNumber(
                data?.active_modules
            ),

            description:
                `${formatNumber(
                    data?.draft_modules
                )} marked as draft`,

            color: "text-[#574665]",

            tooltip:
                "Training modules available within your scope.",

            path: "/training",
        },

        // ====================================================
        // KPI 4 - FLEET COMPLIANCE
        // ====================================================

        {
            key: "fleet_compliance",

            title: "Fleet compliance",

            value: formatPercentage(
                fleetCompliance
            ),

            description:
                `${formatNumber(
                    fullyReadySeafarers
                )} fully ready`,

            color: "text-[#245E51]",

            tooltip:
                "Percentage of registered seafarers classified as fully ready, based on the Competency Matrix readiness calculation.",

            path: "/competency-matrix",
        },
    ];

    // ========================================================
    // RENDER
    // ========================================================

    return (
        <section
            aria-label="Dashboard KPIs"
            className="
                w-full min-w-0
                bg-[#F4FAFC]
                rounded-[6px]
                border border-[#D5DDE1]
                text-black
            "
            style={{
                containerType: "inline-size",
                letterSpacing: "0.3px",
            }}
        >
            {/* ============================================= */}
            {/* RESPONSIVE CONTAINER STYLES                   */}
            {/* ============================================= */}

            <style>{`
                .dashboard-kpi-grid {
                    display: grid;
                    grid-template-columns: repeat(4, minmax(0, 1fr));
                    gap: 0;
                    align-items: start;
                }

                @container (max-width: 800px) {
                    .dashboard-kpi-grid {
                        grid-template-columns: repeat(2, minmax(0, 1fr));
                    }
                }

                @container (max-width: 420px) {
                    .dashboard-kpi-grid {
                        grid-template-columns: minmax(0, 1fr);
                    }
                }
            `}</style>

            {/* ============================================= */}
            {/* ERROR STATE                                   */}
            {/* ============================================= */}

            {error && (
                <div
                    className="
                        flex items-center justify-between
                        gap-3
                        mx-[18px] mt-[18px]
                        rounded-[4px]
                        bg-red-50
                        border border-red-100
                        px-4 py-3
                        text-[14px]
                        text-[#871E24]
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
                            disabled:opacity-50
                        "
                    >
                        <RefreshCw size={14} />

                        Retry
                    </button>
                </div>
            )}

            {/* ============================================= */}
            {/* KPI GRID                                      */}
            {/* ============================================= */}

            <div className="dashboard-kpi-grid">

                {kpis.map((kpi) => {
                    const isFleetKPI =
                        kpi.key === "fleet_compliance";

                    // Fleet readiness may load independently
                    // from the other dashboard KPIs.

                    const isLoading = isFleetKPI
                        ? (
                            !fleetReadiness &&
                            (
                                fleetReadinessLoading ||
                                (loading && !data)
                            )
                        )
                        : loading && !data;

                    // Allow Fleet Compliance to remain visible
                    // even when the top KPI API fails.

                    const isUnavailable = isFleetKPI
                        ? fleetCompliance == null ||
                          !Number.isFinite(
                              Number(fleetCompliance)
                          )
                        : Boolean(error);

                    return (
                        <div
                            key={kpi.key}
                            className="
                                relative
                                min-w-0
                                p-[18px]
                            "
                        >
                            {/* ============================= */}
                            {/* KPI TITLE                     */}
                            {/* ============================= */}

                            <div
                                className="
                                    flex items-start
                                    justify-between
                                    gap-3
                                "
                            >
                                {kpi.path ? (
                                    <button
                                        type="button"
                                        onClick={() =>
                                            navigate(kpi.path!)
                                        }
                                        className="
                                            min-w-0
                                            text-left
                                            text-[16px]
                                            font-medium
                                            leading-[1.4]
                                            text-black
                                            cursor-pointer
                                        "
                                    >
                                        {kpi.title}
                                    </button>
                                ) : (
                                    <h3
                                        className="
                                            min-w-0
                                            text-[18px]
                                            font-medium
                                            leading-[1.4]
                                            text-black
                                        "
                                    >
                                        {kpi.title}
                                    </h3>
                                )}

                                {/* Tooltip */}

                                <span
                                    title={kpi.tooltip}
                                    className="
                                        shrink-0
                                        mt-0.5
                                        cursor-help
                                    "
                                >
                                    <Info
                                        size={15}
                                        strokeWidth={1.7}
                                        className="text-black"
                                    />
                                </span>
                            </div>

                            {/* ============================= */}
                            {/* KPI VALUE                     */}
                            {/* ============================= */}

                            {isLoading ? (
                                <div
                                    className="
                                        animate-pulse
                                        bg-[#E2E8F0]
                                        w-20 h-7
                                        rounded-[3px]
                                        mt-[6px]
                                    "
                                />
                            ) : (
                                <p
                                    className={`
                                        text-[28px]
                                        font-bold
                                        leading-[1.2]
                                        tabular-nums
                                        mt-[6px]
                                        ${kpi.color}
                                    `}
                                >
                                    {kpi.value}
                                </p>
                            )}

                            {/* ============================= */}
                            {/* KPI DESCRIPTION               */}
                            {/* ============================= */}

                            <p
                                className="
                                    text-[15px]
                                    font-normal
                                    leading-[1.4]
                                    text-black
                                    mt-[3px]
                                "
                            >
                                {isLoading
                                    ? "Loading..."
                                    : isUnavailable
                                        ? "Data unavailable"
                                        : kpi.description}
                            </p>
                        </div>
                    );
                })}
            </div>
        </section>
    );
}