import { useEffect, useMemo, useState } from "react";
import api from "@/config/axios";

// =====================================================
// TYPES
// =====================================================

interface Company {
    companyId: string;
    name: string;
    ships: number;
    accounts: number;
}

interface CompanyPerformance {
    company_id: string;
    ready_crew: number;
    conditionally_ready_crew: number;
}

interface Vessel {
    ship_id: number;
    company_id: string;
    ship_name: string;
    ready_crew: number;
    conditionally_ready_crew: number;
    average_assessment_score: number | null;
}

interface OverviewData {
    companies: Company[];
    performance: CompanyPerformance[];
    vessels: Vessel[];
}

interface Props {
    companyId: string;
    onSelectCompany: (companyId: string) => void;
}

// =====================================================
// HELPERS
// =====================================================

const format = (n: number) => n.toLocaleString("en-IN");

const scoreText = (score: number | null) =>
    score == null ? "—" : `${Math.round(score)}%`;

const scoreColor = (score: number) => {
    const rounded = Math.round(score);

    if (rounded >= 80) return "bg-emerald-500";
    if (rounded >= 70) return "bg-blue-600";
    if (rounded >= 60) return "bg-amber-500";

    return "bg-red-500";
};

// =====================================================
// PROGRESS BAR
// =====================================================

function ProgressBar({
    value,
    max = 100,
    color = "bg-blue-600",
}: {
    value: number;
    max?: number;
    color?: string;
}) {
    const width =
        max > 0
            ? Math.min(100, Math.max(0, (value / max) * 100))
            : 0;

    return (
        <div
            aria-hidden="true"
            className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100"
        >
            <div
                className={`h-full rounded-full transition-all duration-300 ${color}`}
                style={{ width: `${width}%` }}
            />
        </div>
    );
}

// =====================================================
// KPI CARD
// =====================================================

function Metric({
    label,
    value,
    note,
    tone = "default",
}: {
    label: string;
    value: string;
    note?: string;
    tone?: "default" | "green" | "blue";
}) {
    const bg =
        tone === "green"
            ? "bg-emerald-50"
            : tone === "blue"
                ? "bg-blue-50"
                : "bg-slate-50";

    return (
        <div className={`min-w-0 rounded-xl p-3 ${bg}`}>
            <p className="text-xs font-medium text-slate-700">
                {label}
            </p>

            <p className="mt-1 break-words text-2xl font-bold leading-tight text-slate-900">
                {value}
            </p>

            {note && (
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    {note}
                </p>
            )}
        </div>
    );
}

// =====================================================
// CREW SHARE DONUT CHART
// =====================================================

function CrewShare({
    percent,
}: {
    percent: number | null;
}) {
    const value = Math.min(
        100,
        Math.max(0, percent ?? 0)
    );

    return (
        <div className="relative mx-auto h-36 w-36 shrink-0">
            <svg
                viewBox="0 0 120 120"
                className="h-full w-full"
                aria-hidden="true"
            >
                <circle
                    cx="60"
                    cy="60"
                    r="47"
                    fill="none"
                    stroke="#E5EDFA"
                    strokeWidth="15"
                />

                <circle
                    cx="60"
                    cy="60"
                    r="47"
                    fill="none"
                    stroke="#2563EB"
                    strokeWidth="15"
                    pathLength="100"
                    strokeDasharray={`${value} 100`}
                    transform="rotate(-90 60 60)"
                />
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-bold text-slate-900">
                    {percent == null
                        ? "—"
                        : `${Number(percent.toFixed(1))}%`}
                </span>

                <span className="text-xs text-slate-600">
                    of all accounts
                </span>
            </div>
        </div>
    );
}

// =====================================================
// MAIN COMPANY OVERVIEW COMPONENT
// =====================================================

export default function CompanyOverview({
    companyId,
    onSelectCompany,
}: Props) {
    const [data, setData] = useState<OverviewData | null>(
        null
    );

    const [error, setError] = useState<string | null>(
        null
    );

    const [retry, setRetry] = useState(0);

    // =====================================================
    // FETCH ANALYTICS
    // =====================================================

    useEffect(() => {
        const controller = new AbortController();

        async function load() {
            setError(null);
            setData(null);

            try {
                // Fetch all companies authorized for the current user.
                // Do not apply the selected company or ship filter here.

                const [
                    companyRes,
                    performanceRes,
                    vesselRes,
                ] = await Promise.all([
                    api.get<{
                        data: {
                            companies: Company[];
                        };
                    }>("api/analytics-live/companies", {
                        signal: controller.signal,
                    }),

                    api.get<{
                        data: {
                            companyPerformanceMatrix: CompanyPerformance[];
                        };
                    }>("api/analytics/companies/combined", {
                        signal: controller.signal,
                    }),

                    api.get<{
                        data: {
                            vesselPerformanceMatrix: Vessel[];
                        };
                    }>("api/analytics/ships/combined", {
                        signal: controller.signal,
                    }),
                ]);

                if (!controller.signal.aborted) {
                    setData({
                        companies:
                            companyRes.data.data.companies,

                        performance:
                            performanceRes.data.data
                                .companyPerformanceMatrix,

                        vessels:
                            vesselRes.data.data
                                .vesselPerformanceMatrix,
                    });
                }
            } catch {
                if (!controller.signal.aborted) {
                    setError(
                        "Unable to load company analytics."
                    );
                }
            }
        }

        void load();

        return () => controller.abort();
    }, [retry]);

    // =====================================================
    // CALCULATE COMPANY AND SHIP OVERVIEW
    // =====================================================

    const overview = useMemo(() => {
        if (!data) return null;

        // Sort companies by crew accounts.
        const companies = [...data.companies].sort(
            (a, b) =>
                b.accounts - a.accounts ||
                a.name.localeCompare(b.name)
        );

        const selected = companies.find(
            (company) =>
                company.companyId === companyId
        );

        const visibleIds = new Set(
            selected
                ? [selected.companyId]
                : companies.map(
                    (company) => company.companyId
                )
        );

        // Total crew accounts.
        const totalAccounts = companies.reduce(
            (sum, company) => sum + company.accounts,
            0
        );

        const visible = companies.filter((company) =>
            visibleIds.has(company.companyId)
        );

        // Selected company or all-company accounts.
        const accounts = visible.reduce(
            (sum, company) => sum + company.accounts,
            0
        );

        // Total ships.
        const ships = visible.reduce(
            (sum, company) => sum + company.ships,
            0
        );

        // Readiness statistics.
        const performance = data.performance.filter(
            (company) =>
                visibleIds.has(company.company_id)
        );

        const fullyReady = performance.reduce(
            (sum, company) => sum + company.ready_crew,
            0
        );

        const conditional = performance.reduce(
            (sum, company) =>
                sum + company.conditionally_ready_crew,
            0
        );

        // Selected company vessels.
        const vessels = data.vessels
            .filter((vessel) =>
                visibleIds.has(vessel.company_id)
            )
            .sort((a, b) =>
                a.ship_name.localeCompare(b.ship_name)
            );

        // Only include vessels with valid scores.
        const scores = vessels
            .map(
                (vessel) =>
                    vessel.average_assessment_score
            )
            .filter(
                (score): score is number =>
                    score != null && Number.isFinite(score)
            );

        const averageScore = scores.length
            ? scores.reduce(
                (sum, score) => sum + score,
                0
            ) / scores.length
            : null;

        // Companies that have registered ships.
        const withFleet = companies.filter(
            (company) => company.ships > 0
        );

        return {
            companies,
            selected,
            withFleet,
            vessels,
            ships,
            accounts,
            totalAccounts,
            fullyReady,
            conditional,
            averageScore,

            scoredVessels: scores.length,

            share: totalAccounts
                ? (accounts / totalAccounts) * 100
                : null,

            maxAccounts: Math.max(
                1,
                ...withFleet.map(
                    (company) => company.accounts
                )
            ),
        };
    }, [data, companyId]);

    // =====================================================
    // ERROR STATE
    // =====================================================

    if (error) {
        return (
            <section
                role="alert"
                className="rounded-2xl border border-red-200 bg-white p-6"
            >
                <p className="text-sm text-red-600">
                    {error}
                </p>

                <button
                    type="button"
                    onClick={() => setRetry((n) => n + 1)}
                    className="mt-3 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium"
                >
                    Try again
                </button>
            </section>
        );
    }

    // =====================================================
    // LOADING STATE
    // =====================================================

    if (!overview) {
        return (
            <section
                role="status"
                className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-500"
            >
                Loading company analytics…
            </section>
        );
    }

    const {
        companies,
        selected,
        withFleet,
        vessels,
        ships,
        accounts,
        totalAccounts,
        fullyReady,
        conditional,
        averageScore,
        scoredVessels,
        share,
        maxAccounts,
    } = overview;

    // =====================================================
    // RENDER
    // =====================================================

    return (
        <section className="space-y-6 rounded-2xl border border-slate-200 bg-white p-4 text-slate-900 sm:p-6">

            {/* ========================================= */}
            {/* HEADER */}
            {/* ========================================= */}

            <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-2xl font-bold">
                            {selected?.name ?? "All companies"}
                        </h2>

                        <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                            LIVE
                        </span>

                        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium">
                            {companies.length}{" "}
                            {companies.length === 1
                                ? "company"
                                : "companies"}
                        </span>
                    </div>

                    <p className="mt-1 text-sm text-slate-600">
                        Select a company to view its fleet.
                    </p>
                </div>

                {companyId && (
                    <button
                        type="button"
                        onClick={() => onSelectCompany("")}
                        className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600"
                    >
                        All companies
                    </button>
                )}
            </div>

            {/* ========================================= */}
            {/* COMPANY CARDS */}
            {/* ========================================= */}

            <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
                {companies.map((company) => (
                    <button
                        key={company.companyId}
                        type="button"
                        aria-pressed={
                            company.companyId === companyId
                        }
                        onClick={() =>
                            onSelectCompany(company.companyId)
                        }
                        className={`min-w-0 rounded-xl border p-3 text-left transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600 ${company.companyId === companyId
                                ? "border-blue-600 bg-blue-50 ring-1 ring-blue-600"
                                : "border-slate-200 bg-white hover:border-blue-300 hover:bg-blue-50/40"
                            }`}
                    >
                        <p className="break-words text-sm font-semibold">
                            {company.name}
                        </p>

                        <p className="mt-1 text-xs text-slate-600">
                            {format(company.ships)}{" "}
                            {company.ships === 1
                                ? "ship"
                                : "ships"}{" "}
                            · {format(company.accounts)} crew accounts
                        </p>
                    </button>
                ))}

                {!companies.length && (
                    <p className="col-span-full text-sm text-slate-500">
                        No companies available.
                    </p>
                )}
            </div>

            {/* ========================================= */}
            {/* COMPANY SUMMARY AND FLEET COMPARISON */}
            {/* ========================================= */}

            <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">

                {/* LEFT SECTION */}

                <div className="space-y-3">
                    <div className="flex flex-col items-center gap-4 sm:flex-row">

                        {/* DONUT CHART */}

                        <CrewShare percent={share} />

                        {/* KPI CARDS */}

                        <div className="grid w-full min-w-0 flex-1 grid-cols-2 gap-3">
                            <Metric
                                label="Ships"
                                value={format(ships)}
                            />

                            <Metric
                                label="Crew accounts"
                                value={format(accounts)}
                            />

                            <Metric
                                label="Ready to sail"
                                value={format(
                                    fullyReady + conditional
                                )}
                                note={`${format(fullyReady)} fully, ${format(conditional)} conditionally`}
                                tone="green"
                            />

                            <Metric
                                label="Avg vessel score"
                                value={scoreText(averageScore)}
                                note={
                                    scoredVessels
                                        ? `Across ${scoredVessels} scored vessels`
                                        : "No assessment scores"
                                }
                                tone="blue"
                            />
                        </div>
                    </div>

                    <p className="text-xs leading-relaxed text-slate-500">
                        {format(totalAccounts)} accessible company
                        accounts, including company admins.
                        Readiness is matrix-based, not verified
                        operational clearance.
                    </p>
                </div>

                {/* RIGHT SECTION */}

                <div className="min-w-0">
                    <h3 className="mb-3 text-base font-semibold">
                        {selected
                            ? "Ships · average assessment score"
                            : "Companies with a fleet · select one"}
                    </h3>

                    <div className="grid grid-cols-1 gap-x-5 lg:grid-cols-2">

                        {/* SELECTED COMPANY - SHOW SHIPS */}

                        {selected ? (
                            vessels.length ? (
                                vessels.map((vessel) => {
                                    const ready =
                                        vessel.ready_crew +
                                        vessel.conditionally_ready_crew;

                                    const score =
                                        vessel.average_assessment_score;

                                    return (
                                        <div
                                            key={vessel.ship_id}
                                            className="grid min-h-[64px] grid-cols-[minmax(0,1.5fr)_minmax(44px,0.7fr)_auto] items-center gap-3 border-b border-slate-100 py-2"
                                        >
                                            <div className="min-w-0">
                                                <p className="break-words text-sm font-semibold">
                                                    {vessel.ship_name}
                                                </p>

                                                <p className="text-xs text-slate-600">
                                                    {ready
                                                        ? `${format(ready)} matrix-ready`
                                                        : "No ready crew"}
                                                </p>
                                            </div>

                                            <ProgressBar
                                                value={score ?? 0}
                                                color={
                                                    score == null
                                                        ? "bg-slate-200"
                                                        : scoreColor(score)
                                                }
                                            />

                                            <span className="min-w-[38px] text-right text-sm font-semibold">
                                                {scoreText(score)}
                                            </span>
                                        </div>
                                    );
                                })
                            ) : (
                                <p className="col-span-full rounded-lg bg-slate-50 p-4 text-sm text-slate-500">
                                    No ships registered for this company.
                                </p>
                            )
                        ) : (

                            /* ALL COMPANIES - SHOW COMPANY COMPARISON */

                            withFleet.length ? (
                                withFleet.map((company) => (
                                    <button
                                        key={company.companyId}
                                        type="button"
                                        onClick={() =>
                                            onSelectCompany(
                                                company.companyId
                                            )
                                        }
                                        className="grid min-h-[64px] grid-cols-[minmax(0,1.5fr)_minmax(44px,0.7fr)_auto] items-center gap-3 border-b border-slate-100 py-2 text-left hover:bg-slate-50 focus-visible:outline focus-visible:outline-blue-600"
                                    >
                                        <div className="min-w-0">
                                            <p className="break-words text-sm font-semibold">
                                                {company.name}
                                            </p>

                                            <p className="text-xs text-slate-600">
                                                {format(company.ships)} ships ·{" "}
                                                {format(company.accounts)} accounts
                                            </p>
                                        </div>

                                        <ProgressBar
                                            value={company.accounts}
                                            max={maxAccounts}
                                        />

                                        <span className="min-w-[38px] text-right text-sm font-semibold">
                                            {format(company.accounts)}
                                        </span>
                                    </button>
                                ))
                            ) : (
                                <p className="col-span-full rounded-lg bg-slate-50 p-4 text-sm text-slate-500">
                                    No companies have registered ships.
                                </p>
                            )
                        )}
                    </div>
                </div>
            </div>
        </section>
    );
}