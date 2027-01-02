import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { RefreshCw } from "lucide-react";

import api from "@/config/axios";

// ============================================================
// DASHBOARD COMPONENTS
// ============================================================

import DashboardKPIs from "@/features/dashboardMain/DashboardKPIs";
import OperationalAlerts from "@/features/dashboardMain/OperationalAlerts";
import SubscriptionRequests from "@/features/dashboardMain/SubscriptionRequests";
import IncidentTrainingRequestsTable from "@/features/dashboardMain/IncidentTrainingRequestsTable";
import MyAssignments from "@/features/dashboardMain/MyAssignments";
import RecentUsersTable from "@/features/dashboardMain/RecentUsersTable";
import RecentUserActivity from "@/features/dashboardMain/RecentUserActivity";
import LatestTrainingAdded from "@/features/dashboardMain/LatestTrainingAdded";
import FleetInNumbers from "@/features/dashboardMain/FleetInNumbers";
import HowThisIsWorkedOut from "@/features/dashboardMain/HowThisIsWorkedOut";

// ============================================================
// DASHBOARD APIs
// ============================================================

import {
    getGeneralAlerts,
    getCriticalIncidents,
    getFleetInNumbers,
    type FleetReadinessKPI,
    type ShipTrainingCompletion,
} from "@/features/dashboardMain/api";

// ============================================================
// DASHBOARD SUMMARY TYPES
// ============================================================

interface DashboardSummary {
    itemsToDealWith: number;
    criticalIncidents: number;
    totalCompanies: number;
    totalShips: number;
    totalSeafarers: number;

    dataGeneratedAt: string | null;

    fleetReadiness: FleetReadinessKPI;

    trainingCompletionByShip: ShipTrainingCompletion[];
}

interface CompanyOptionsResponse {
    rows: {
        company_id: string;
        company_name: string;
    }[];
}

// ============================================================
// RESOLVE ROLE
// ============================================================

const resolveRole = (value: unknown): number => {
    const role = String(value ?? "")
        .trim()
        .toLowerCase();

    if (
        [
            "1",
            "super_admin",
            "superadmin",
            "super admin",
        ].includes(role)
    ) {
        return 1;
    }

    if (
        [
            "2",
            "admin",
            "company_admin",
            "company admin",
        ].includes(role)
    ) {
        return 2;
    }

    if (
        [
            "3",
            "sub_admin",
            "subadmin",
            "sub admin",
            "master",
        ].includes(role)
    ) {
        return 3;
    }

    if (
        [
            "4",
            "crew",
            "seafarer",
        ].includes(role)
    ) {
        return 4;
    }

    return 0;
};

// ============================================================
// GET LOGGED-IN USER ROLE
// ============================================================

const getRoleId = (): number => {
    const storedRoleId = resolveRole(
        localStorage.getItem("role_id") ??
        localStorage.getItem("roleId")
    );

    if (storedRoleId) {
        return storedRoleId;
    }

    const storedRole = resolveRole(
        localStorage.getItem("role")
    );

    if (storedRole) {
        return storedRole;
    }

    try {
        const storedUser = localStorage.getItem("user");

        if (storedUser) {
            const user = JSON.parse(storedUser);

            return (
                resolveRole(
                    user.role_id ?? user.roleId
                ) ||
                resolveRole(
                    user.role ?? user.role_name
                )
            );
        }
    } catch {
        console.error(
            "Invalid user data in localStorage"
        );
    }

    return 0;
};

// ============================================================
// FORMAT NUMBER
// ============================================================

const formatNumber = (value: number): string => {
    return Number(value).toLocaleString("en-IN");
};

// ============================================================
// FORMAT COUNT WITH SINGULAR / PLURAL
// ============================================================

const formatCount = (
    count: number,
    singular: string,
    plural: string
): string => {
    return `${formatNumber(count)} ${count === 1 ? singular : plural
        }`;
};


const formatDashboardDate = (
    value: string | null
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
// FETCH DASHBOARD SUMMARY
// ============================================================

const fetchDashboardSummary = async (
    signal: AbortSignal
): Promise<DashboardSummary> => {
    const [
        alertsData,
        incidentsData,
        fleetData,
        companiesResponse,
    ] = await Promise.all([
        getGeneralAlerts(signal),

        getCriticalIncidents(signal),

        getFleetInNumbers(signal),

        api.get<CompanyOptionsResponse>(
            "/companies/options",
            { signal }
        ),
    ]);

    // Critical incidents

    const criticalIncidents = Number(
        incidentsData.total_count ?? 0
    );

    // Operational alerts

    const generalAlertCount = Number(
        alertsData.total_alerts ?? 0
    );

    // Critical incidents count as one attention category.

    const itemsToDealWith =
        generalAlertCount +
        (criticalIncidents > 0 ? 1 : 0);

    // Total companies

    const totalCompanies =
        companiesResponse.data.rows.length;

    // Total ships

    const totalShips = new Set(
        fleetData.training_completion_by_ship.map(
            (ship) => String(ship.ship_id)
        )
    ).size;

    // Fleet readiness

    const fleetReadiness =
        fleetData.kpis.fully_ready_seafarers;

    const totalSeafarers = Number(
        fleetReadiness.total_seafarers
    );

    return {
        itemsToDealWith,
        criticalIncidents,
        totalCompanies,
        totalShips,
        totalSeafarers,

        dataGeneratedAt: alertsData.generated_at ?? null,

        fleetReadiness,

        trainingCompletionByShip:
            fleetData.training_completion_by_ship,
    };
};

// ============================================================
// MAIN DASHBOARD
// ============================================================

export default function Dashboard() {
    const navigate = useNavigate();

    // ========================================================
    // ROLE-BASED VISIBILITY
    // ========================================================

    const roleId = getRoleId();

    const isSuperAdmin = roleId === 1;
    const isAdmin = roleId === 2;
    const isSubAdmin = roleId === 3;
    const isCrew = roleId === 4;

    const canViewOperationalDashboard =
        isSuperAdmin || isAdmin;

    const canViewLimitedDashboard =
        isSubAdmin || isCrew;

    // ========================================================
    // DASHBOARD SUMMARY STATE
    // ========================================================

    const [summary, setSummary] =
        useState<DashboardSummary | null>(null);

    const [summaryLoading, setSummaryLoading] =
        useState(true);

    const [summaryError, setSummaryError] =
        useState(false);

    // ========================================================
    // DASHBOARD REFRESH STATE
    // ========================================================

    const [refreshKey, setRefreshKey] =
        useState(0);

    const [summaryRefreshKey, setSummaryRefreshKey] =
        useState(0);

    // ========================================================
    // HOW THIS IS WORKED OUT MODAL
    // ========================================================

    const [showHowItWorks, setShowHowItWorks] =
        useState(false);

    const [alertRulesRefreshKey, setAlertRulesRefreshKey] =
        useState(0);

    // ========================================================
    // REFRESH AFTER DASHBOARD ALERT RULES ARE UPDATED
    // ========================================================

    const handleAlertRulesUpdated = () => {
        setAlertRulesRefreshKey(
            (previous) => previous + 1
        );
    };

    // ========================================================
    // REFRESH AFTER INCIDENT TRAINING REQUEST
    // ========================================================

    const handleIncidentTrainingRequested = () => {
        setSummaryRefreshKey(
            (previous) => previous + 1
        );
    };

    // ========================================================
    // REFRESH ENTIRE DASHBOARD DATA
    // ========================================================

    const handleRefresh = () => {
        setSummaryLoading(true);

        setSummaryError(false);

        setSummary(null);

        setRefreshKey(
            (previous) => previous + 1
        );
    };

    // ========================================================
    // FETCH SUMMARY
    // SUPER ADMIN AND COMPANY ADMIN ONLY
    // ========================================================

    useEffect(() => {
        if (!canViewOperationalDashboard) {
            setSummary(null);
            setSummaryLoading(false);
            setSummaryError(false);

            return;
        }

        const controller = new AbortController();

        const loadSummary = async () => {
            try {
                setSummaryLoading(true);
                setSummaryError(false);
                setSummary(null);

                const response =
                    await fetchDashboardSummary(
                        controller.signal
                    );

                if (!controller.signal.aborted) {
                    setSummary(response);
                }
            } catch (error) {
                if (!controller.signal.aborted) {
                    console.error(
                        "Error fetching dashboard summary:",
                        error
                    );

                    setSummaryError(true);
                }
            } finally {
                if (!controller.signal.aborted) {
                    setSummaryLoading(false);
                }
            }
        };

        void loadSummary();

        return () => {
            controller.abort();
        };

    }, [
        canViewOperationalDashboard,
        roleId,
        refreshKey,
        summaryRefreshKey,
        alertRulesRefreshKey,
    ]);

    // ========================================================
    // SUB ADMIN AND CREW DASHBOARD
    // ROLE 3 AND ROLE 4
    // ========================================================

    if (canViewLimitedDashboard) {
        return (
            <div
                className="
                    w-full
                    min-w-0
                    pb-12
                    space-y-5
                    font-sans
                    text-slate-900
                "
            >
                {/* Top dashboard KPIs */}

                <DashboardKPIs />

                {/* My Assignments */}

                <MyAssignments />
            </div>
        );
    }

    // ========================================================
    // UNKNOWN ROLE
    // ========================================================

    if (!canViewOperationalDashboard) {
        return null;
    }

    // ========================================================
    // SUPER ADMIN AND COMPANY ADMIN DASHBOARD
    // ========================================================

    return (
        <div
            key={refreshKey}
            className="
                w-full
                min-w-0
                mx-auto
                pb-12
                font-sans
                text-slate-900
                flex
                flex-col
                gap-[22px]
            "
        >
            {/* =========================================================
    DASHBOARD HEADER
========================================================= */}

<header className="w-full min-w-0">

    <h1
        className="
            text-[26px]
            font-semibold
            leading-[1.3]
            text-black
        "
    >
        Dashboard
    </h1>

    {/* Summary loading */}

    {summaryLoading && (
        <div
            className="
                mt-2
                h-4
                w-full
                max-w-[760px]
                animate-pulse
                rounded
                bg-slate-200
            "
        />
    )}

    {/* Summary error */}

    {!summaryLoading && summaryError && (
        <p className="mt-1 text-[15px] text-black">
            Unable to load dashboard summary.
        </p>
    )}

    {/* Dashboard summary */}

    {!summaryLoading &&
        !summaryError &&
        summary && (
            <p
                className="
                    mt-1.5
                    max-w-[780px]
                    text-[15px]
                    font-normal
                    leading-[1.6]
                    text-black
                "
            >
                {/* Priority summary */}

                <strong className="font-semibold text-black">
                    {summary.itemsToDealWith > 0 ? (
                        <>
                            {formatCount(
                                summary.itemsToDealWith,
                                "item",
                                "items"
                            )}

                            {" to deal with"}

                            {summary.criticalIncidents > 0 && (
                                <>
                                    {", starting with "}

                                    {formatCount(
                                        summary.criticalIncidents,
                                        "critical incident",
                                        "critical incidents"
                                    )}
                                </>
                            )}

                            {"."}
                        </>
                    ) : (
                        "No items to deal with."
                    )}
                </strong>

                {" "}

                {/* Company count */}

                {formatCount(
                    summary.totalCompanies,
                    "company",
                    "companies"
                )}

                {", "}

                {/* Ship count */}

                {formatCount(
                    summary.totalShips,
                    "ship",
                    "ships"
                )}

                {" and "}

                {/* Seafarer count */}

                {formatCount(
                    summary.totalSeafarers,
                    "seafarer",
                    "seafarers"
                )}

                {". "}

                {/* Data source and date */}

                {"Data from Fathom"}

                {summary.dataGeneratedAt && (
                    <>
                        {", "}

                        {formatDashboardDate(
                            summary.dataGeneratedAt
                        )}
                    </>
                )}

                {". "}

                {/* How this is worked out */}

                <button
                    type="button"
                    onClick={() => setShowHowItWorks(true)}
                    className="
                        inline
                        text-[15px]
                        font-medium
                        text-[#205C58]
                        underline
                        underline-offset-2
                        hover:text-[#143D42]
                        cursor-pointer
                    "
                >
                    How this is worked out
                </button>
            </p>
        )}
</header>

            {/* =================================================
                HOW THIS IS WORKED OUT MODAL
            ================================================= */}

            <HowThisIsWorkedOut
                open={showHowItWorks}
                onClose={() => setShowHowItWorks(false)}
                onRulesUpdated={handleAlertRulesUpdated}
            />

            {/* =================================================
                ROW 1 - OPERATIONAL SECTIONS
            ================================================= */}

            <div
                className="
                    w-full
                    min-w-0
                    flex
                    flex-wrap
                    items-start
                    gap-5
                "
            >
                {/* LEFT COLUMN */}

                <div
                    className="
                        min-w-0
                        flex
                        flex-col
                        gap-4
                    "
                    style={{
                        flex: "999 1 600px",
                    }}
                >
                    {/* Combined Operational Alerts */}

                    <div className="w-full min-w-0">
                        <OperationalAlerts
                            rulesRefreshKey={alertRulesRefreshKey}
                            ships={
                                summary?.trainingCompletionByShip
                            }
                            fleetLoading={summaryLoading}
                            onTrainingRequested={
                                handleIncidentTrainingRequested
                            }
                        />
                    </div>
                </div>

                {/* RIGHT COLUMN - SUPER ADMIN ONLY */}

                {isSuperAdmin && (
                    <div
                        className="
                            min-w-0
                            flex
                            flex-col
                            gap-4
                            lg:mt-[57px]
                        "
                        style={{
                            flex: "1 1 344px",
                        }}
                    >
                        {/* Subscription requests */}

                        <div className="w-full min-w-0">
                            <SubscriptionRequests
                                subscriptionPath="/subscription-management"
                            />
                        </div>

                        {/* Incident training requests */}

                        <div className="w-full min-w-0">
                            <IncidentTrainingRequestsTable
                                key={summaryRefreshKey}
                            />
                        </div>
                    </div>
                )}
            </div>

            {/* =================================================
                ROW 2 - QUICK ACTIONS
            ================================================= */}

            <div
                className="
                    w-full
                    min-w-0
                    flex
                    flex-wrap
                    items-center
                    gap-2
                "
            >
                {/* Report Incident */}

                <button
                    type="button"
                    onClick={() =>
                        navigate("/incidents/report")
                    }
                    className="
                        inline-flex
                        items-center
                        justify-center
                        min-h-[44px]
                        px-5
                        py-2.5
                        rounded-[6px]
                        border
                        border-[#143D42]
                        bg-[#143D42]
                        text-white
                        text-[15px]
                        font-semibold
                        whitespace-nowrap
                        hover:bg-[#0F3034]
                        cursor-pointer
                        transition-colors
                        duration-150
                    "
                >
                    Report incident
                </button>

                {/* Create Training Module */}

                <button
                    type="button"
                    onClick={() =>
                        navigate("/training/createTraining")
                    }
                    className="
                        inline-flex
                        items-center
                        justify-center
                        min-h-[44px]
                        px-4
                        py-2.5
                        rounded-[6px]
                        border
                        border-[#D1D5DB]
                        bg-white
                        text-black
                        text-[15px]
                        font-medium
                        whitespace-nowrap
                        hover:bg-[#E5F3FC]
                        hover:border-[#87BCE0]
                        cursor-pointer
                        transition-colors
                        duration-150
                    "
                >
                    Create training module
                </button>

                {/* View Incidents */}

                <button
                    type="button"
                    onClick={() =>
                        navigate("/incidents")
                    }
                    className="
                        inline-flex
                        items-center
                        justify-center
                        min-h-[44px]
                        px-4
                        py-2.5
                        rounded-[6px]
                        border
                        border-[#D1D5DB]
                        bg-white
                        text-black
                        text-[15px]
                        font-medium
                        whitespace-nowrap
                        hover:bg-[#E5F3FC]
                        hover:border-[#87BCE0]
                        cursor-pointer
                        transition-colors
                        duration-150
                    "
                >
                    View incidents
                </button>

                {/* View Fleet Status */}

                <button
                    type="button"
                    onClick={() =>
                        navigate("/crew")
                    }
                    className="
                        inline-flex
                        items-center
                        justify-center
                        min-h-[44px]
                        px-4
                        py-2.5
                        rounded-[6px]
                        border
                        border-[#D1D5DB]
                        bg-white
                        text-black
                        text-[15px]
                        font-medium
                        whitespace-nowrap
                        hover:bg-[#E5F3FC]
                        hover:border-[#87BCE0]
                        cursor-pointer
                        transition-colors
                        duration-150
                    "
                >
                    View fleet status
                </button>

                {/* Refresh Dashboard Data */}

                <button
                    type="button"
                    onClick={handleRefresh}
                    disabled={summaryLoading}
                    title="Refresh dashboard"
                    aria-label="Refresh dashboard"
                    className="
                        inline-flex
                        items-center
                        justify-center
                        h-[44px]
                        w-[44px]
                        shrink-0
                        rounded-[6px]
                        border
                        border-[#D1D5DB]
                        bg-white
                        text-[#143D42]
                        hover:bg-[#E5F3FC]
                        hover:border-[#87BCE0]
                        cursor-pointer
                        transition-colors
                        duration-150
                        disabled:cursor-not-allowed
                    "
                >
                    <RefreshCw
                        size={18}
                        strokeWidth={1.8}
                        className={
                            summaryLoading
                                ? "animate-spin"
                                : ""
                        }
                    />
                </button>
            </div>

            {/* =================================================
                ROW 3 - TOP FOUR DASHBOARD KPIs
            ================================================= */}

            <div className="w-full min-w-0">
                <DashboardKPIs
                    key={summaryRefreshKey}
                    fleetReadiness={summary?.fleetReadiness}
                    fleetReadinessLoading={summaryLoading}
                />
            </div>

            {/* =================================================
                ROW 4 - MY ASSIGNMENTS
            ================================================= */}

            <div className="w-full min-w-0">
                <MyAssignments />
            </div>

            {/* =================================================
                ROW 5 - RECENT USERS AND LATEST TRAINING
            ================================================= */}

            <div
                className="
                    w-full
                    min-w-0
                    flex
                    flex-wrap
                    items-start
                    gap-5
                "
            >
                {/* LEFT COLUMN */}

                <div
                    className="
                        min-w-0
                        flex
                        flex-col
                        gap-4
                    "
                    style={{
                        flex: "999 1 600px",
                    }}
                >
                    {/* Recently Added Users */}

                    {isSuperAdmin && (
                        <div className="w-full min-w-0">
                            <RecentUsersTable />
                        </div>
                    )}

                    {/* Recent User Activity */}

                    <div className="w-full min-w-0">
                        <RecentUserActivity
                            roleId={roleId}
                        />
                    </div>
                </div>

                {/* RIGHT COLUMN */}

                <div
                    className="
                        min-w-0
                        flex
                        flex-col
                        gap-4
                    "
                    style={{
                        flex: "1 1 344px",
                    }}
                >
                    <LatestTrainingAdded
                        trainingPath="/training"
                    />
                </div>
            </div>

            {/* =================================================
                ROW 6 - FLEET IN NUMBERS
            ================================================= */}

            <div className="w-full min-w-0">
                <FleetInNumbers
                    trainingAnalyticsPath="/training-dashboard"
                    competencyMatrixPath="/competency-matrix"
                    vesselReadinessPath="/competency-matrix"
                />
            </div>
        </div>
    );
}