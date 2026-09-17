import { useEffect, useState } from "react";

import KpiSection from "@/features/trainingDashboard/components/KpiSection";
import OverallTrainingCompletionChart from "@/features/trainingDashboard/components/OverallTrainingCompletionChart";
import TrainingActivityByShipTable from "@/features/trainingDashboard/components/TrainingActivityByShipTable";
import TrainingActivityByRankTable from "@/features/trainingDashboard/components/TrainingActivityByRankTable";
import CompletionByCompanyChart from "@/features/trainingDashboard/components/CompletionByCompanyChart";
import { useTrainingDashboard } from "@/features/trainingDashboard/hooks/useTrainingDashboard";

import {
    fetchCompanyOptions,
    fetchShipOptions,
} from "../features/crew/api";

import type {
    DashboardFilters as DashboardFilterType,
} from "@/features/trainingDashboard/types/trainingDashboard.types";

interface CompanyOption {
    company_id: string;
    company_name: string;
}

interface ShipOption {
    ship_id: number;
    ship_name: string;
}

export default function TrainingDashboard() {
    // =========================================================
    // ROLE / USER SCOPE
    // =========================================================

    /*
     * Role 1 = Super Admin
     * Role 2 = Company Admin
     *
     * Backend remains the final authority for authorization.
     * These values control the dashboard UX and filter scope.
     */

    const role = localStorage.getItem("role");

    const loginCompanyId =
        localStorage.getItem("company_id") || undefined;

    const isSuperAdmin = role === "super_admin";
    const isAdmin = role === "admin";

    // =========================================================
    // FILTER STATE
    // =========================================================

    /*
     * Super Admin:
     *   Company = All Companies
     *   Ship    = All Ships
     *
     * Company Admin:
     *   Company = Their own company
     *   Ship    = All Ships
     */

    const [filters, setFilters] =
        useState<DashboardFilterType>(() => ({
            ...(isAdmin && loginCompanyId
                ? {
                    companyId: loginCompanyId,
                }
                : {}),
        }));

    // =========================================================
    // DROPDOWN DATA
    // =========================================================

    const [companies, setCompanies] =
        useState<CompanyOption[]>([]);

    const [ships, setShips] =
        useState<ShipOption[]>([]);

    const [isLoadingCompanies, setIsLoadingCompanies] =
        useState(false);

    const [isLoadingShips, setIsLoadingShips] =
        useState(false);

    // =========================================================
    // DASHBOARD DATA
    // =========================================================

    const {
        data,
        isLoading,
        error,
        refetch,
    } = useTrainingDashboard(filters);

    // =========================================================
    // LOAD COMPANIES
    // =========================================================

    useEffect(() => {
        const loadCompanies = async () => {
            try {
                setIsLoadingCompanies(true);

                const rows =
                    await fetchCompanyOptions();

                setCompanies(rows);
            } catch (error) {
                console.error(
                    "Failed to load company options:",
                    error
                );
            } finally {
                setIsLoadingCompanies(false);
            }
        };

        loadCompanies();
    }, []);

    // =========================================================
    // LOAD SHIPS
    // =========================================================

    useEffect(() => {
        const loadShips = async () => {
            try {
                setIsLoadingShips(true);

                /*
                 * Super Admin:
                 *   selected company OR all companies
                 *
                 * Company Admin:
                 *   their own company only
                 */

                const effectiveCompanyId =
                    isAdmin
                        ? loginCompanyId
                        : filters.companyId;

                const rows =
                    await fetchShipOptions(
                        effectiveCompanyId
                    );

                setShips(rows);
            } catch (error) {
                console.error(
                    "Failed to load ship options:",
                    error
                );

                setShips([]);
            } finally {
                setIsLoadingShips(false);
            }
        };

        loadShips();
    }, [
        filters.companyId,
        isAdmin,
        loginCompanyId,
    ]);

    // =========================================================
    // COMPANY CHANGE
    // =========================================================

    const handleCompanyChange = (
        companyId: string
    ) => {
        /*
         * Only Super Admin can change company.
         */

        if (!isSuperAdmin) {
            return;
        }

        setFilters({
            companyId:
                companyId || undefined,

            // Changing company resets selected ship
            shipId: undefined,
        });
    };

    // =========================================================
    // SHIP CHANGE
    // =========================================================

    const handleShipChange = (
        shipId: string
    ) => {
        setFilters((previous) => ({
            ...previous,

            shipId: shipId
                ? Number(shipId)
                : undefined,
        }));
    };

    // =========================================================
    // CLEAR FILTERS
    // =========================================================

    const handleClearFilters = () => {
        /*
         * Super Admin:
         *   Company -> All Companies
         *   Ship    -> All Ships
         *
         * Company Admin:
         *   Company -> Their own company
         *   Ship    -> All Ships
         */

        setFilters(
            isAdmin && loginCompanyId
                ? {
                    companyId:
                        loginCompanyId,
                }
                : {}
        );
    };

    // =========================================================
    // COMPANY NAME FOR ADMIN
    // =========================================================

    const adminCompanyName =
        companies.find(
            (company) =>
                String(
                    company.company_id
                ) ===
                String(loginCompanyId)
        )?.company_name ||
        "Your Company";

    // =========================================================
    // INITIAL LOADING
    // =========================================================

    if (isLoading && !data) {
        return (
            <div className="min-h-screen bg-slate-50">

                <div className="mx-auto max-w-[1600px] p-4 sm:p-6">

                    <header>
                        <h1 className="text-2xl font-bold text-[#061b5e]">
                            Training Dashboard
                        </h1>

                        <p className="mt-1 text-sm text-slate-500">
                            Monitor training activity and completion across
                            companies and ships.
                        </p>
                    </header>

                    <div className="mt-6 rounded-xl border border-slate-200 bg-white p-10">

                        <div className="flex flex-col items-center justify-center gap-3">

                            <div className="h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-[#061b5e]" />

                            <p className="text-sm text-slate-500">
                                Loading training dashboard...
                            </p>

                        </div>

                    </div>

                </div>

            </div>
        );
    }

    // =========================================================
    // ERROR
    // =========================================================

    if (error && !data) {
        return (
            <div className="min-h-screen bg-slate-50">

                <div className="mx-auto max-w-[1600px] p-4 sm:p-6">

                    <header>
                        <h1 className="text-2xl font-bold text-[#061b5e]">
                            Training Dashboard
                        </h1>
                    </header>

                    <div className="mt-6 rounded-xl border border-red-200 bg-white p-8 text-center">

                        <p className="text-sm font-semibold text-red-600">
                            Unable to load training dashboard
                        </p>

                        <p className="mt-2 text-sm text-slate-500">
                            Please try again.
                        </p>

                        <button
                            type="button"
                            onClick={() => refetch()}
                            className="mt-4 rounded-lg bg-[#061b5e] px-4 py-2 text-sm font-medium text-white"
                        >
                            Retry
                        </button>

                    </div>

                </div>

            </div>
        );
    }

    // =========================================================
    // EMPTY
    // =========================================================

    if (!data) {
        return (
            <div className="min-h-screen bg-slate-50">

                <div className="mx-auto max-w-[1600px] p-4 sm:p-6">

                    <h1 className="text-2xl font-bold text-[#061b5e]">
                        Training Dashboard
                    </h1>

                    <div className="mt-6 rounded-xl border border-slate-200 bg-white p-8 text-center">

                        <p className="text-sm text-slate-500">
                            No training dashboard data available.
                        </p>

                    </div>

                </div>

            </div>
        );
    }

    // =========================================================
    // DASHBOARD
    // =========================================================

    return (
        <div className="min-h-screen bg-slate-50">

            <div className="mx-auto max-w-[1600px] space-y-5 p-4 sm:p-6">

                {/* ===================================================
                    HEADER
                ==================================================== */}

                <header>

                    <h1 className="text-2xl font-bold text-[#061b5e]">
                        Training Dashboard
                    </h1>

                    <p className="mt-1 text-sm text-slate-500">
                        {isSuperAdmin
                            ? "Monitor training activity and completion across companies and ships."
                            : "Monitor training activity and completion across your company's ships."
                        }
                    </p>

                </header>

                {/* ===================================================
                    FILTERS
                ==================================================== */}

                <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">

                    <div className="mb-4 flex items-center justify-between">

                        <div>

                            <h2 className="text-sm font-semibold text-slate-800">
                                Filters
                            </h2>

                            <p className="mt-1 text-xs text-slate-500">
                                {isSuperAdmin
                                    ? "Filter training data by company or ship."
                                    : "Filter your company's training data by ship."
                                }
                            </p>

                        </div>

                        <button
                            type="button"
                            onClick={handleClearFilters}
                            className="text-xs font-medium text-[#061b5e] hover:underline"
                        >
                            Clear Filters
                        </button>

                    </div>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

                        {/* =================================================
                            COMPANY
                        ================================================== */}

                        <div>

                            <label
                                htmlFor="company-filter"
                                className="mb-1.5 block text-xs font-medium text-slate-600"
                            >
                                Company
                            </label>

                            {isSuperAdmin ? (

                                /*
                                 * SUPER ADMIN
                                 *
                                 * Can select:
                                 * - All Companies
                                 * - Individual Company
                                 */

                                <select
                                    id="company-filter"
                                    value={
                                        filters.companyId ??
                                        ""
                                    }
                                    onChange={(event) =>
                                        handleCompanyChange(
                                            event.target.value
                                        )
                                    }
                                    disabled={
                                        isLoadingCompanies
                                    }
                                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-[#061b5e]"
                                >

                                    <option value="">
                                        {isLoadingCompanies
                                            ? "Loading companies..."
                                            : "All Companies"
                                        }
                                    </option>

                                    {companies.map(
                                        (company) => (
                                            <option
                                                key={
                                                    company.company_id
                                                }
                                                value={
                                                    company.company_id
                                                }
                                            >
                                                {
                                                    company.company_name
                                                }
                                            </option>
                                        )
                                    )}

                                </select>

                            ) : (

                                /*
                                 * COMPANY ADMIN
                                 *
                                 * Company is fixed to the
                                 * logged-in user's company.
                                 *
                                 * It is NOT editable.
                                 */

                                <div className="flex min-h-[42px] items-center rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-700">

                                    {isLoadingCompanies
                                        ? "Loading company..."
                                        : adminCompanyName
                                    }

                                </div>
                            )}

                        </div>

                        {/* =================================================
                            SHIP
                        ================================================== */}

                        <div>

                            <label
                                htmlFor="ship-filter"
                                className="mb-1.5 block text-xs font-medium text-slate-600"
                            >
                                Ship
                            </label>

                            <select
                                id="ship-filter"
                                value={
                                    filters.shipId ??
                                    ""
                                }
                                onChange={(event) =>
                                    handleShipChange(
                                        event.target.value
                                    )
                                }
                                disabled={
                                    isLoadingShips
                                }
                                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-[#061b5e]"
                            >

                                <option value="">
                                    {isLoadingShips
                                        ? "Loading ships..."
                                        : "All Ships"
                                    }
                                </option>

                                {ships.map(
                                    (ship) => (
                                        <option
                                            key={
                                                ship.ship_id
                                            }
                                            value={
                                                ship.ship_id
                                            }
                                        >
                                            {
                                                ship.ship_name
                                            }
                                        </option>
                                    )
                                )}

                            </select>

                        </div>

                    </div>

                </section>

                {/* ===================================================
                    KPI
                ==================================================== */}

                <KpiSection
                    summary={data.summary}
                />

                {/* ===================================================
    CHARTS
==================================================== */}



                <div
                    className={
                        isSuperAdmin
                            ? "grid grid-cols-1 gap-5 xl:grid-cols-2"
                            : "grid grid-cols-1 gap-5"
                    }
                >
                    <OverallTrainingCompletionChart
                        summary={data.summary}
                    />

                    {isSuperAdmin && (
                        <CompletionByCompanyChart
                            data={data.byCompany ?? []}
                        />
                    )}
                </div>

                {/* ===================================================
                    TABLES
                ==================================================== */}

                <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">

                    <TrainingActivityByShipTable
                        data={data.byShip}
                    />

                    <TrainingActivityByRankTable
                        data={data.byRank}
                    />

                </div>

                {/* ===================================================
                    REFRESH INDICATOR
                ==================================================== */}

                {isLoading && (
                    <div className="fixed bottom-5 right-5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs text-slate-500 shadow-lg">
                        Updating dashboard...
                    </div>
                )}

            </div>

        </div>
    );
}