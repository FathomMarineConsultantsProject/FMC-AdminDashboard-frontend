import { useNavigate } from "react-router-dom";

import { useTrainingDashboard } from "../hooks/useTrainingDashboard";

export default function TrainingActivityByShipPage() {
    const navigate = useNavigate();

    const {
        data,
        isLoading,
        error,
    } = useTrainingDashboard({});

    if (isLoading) {
        return (
            <div className="p-6">
                <p className="text-sm text-slate-500">
                    Loading ship training activity...
                </p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="p-6">
                <p className="text-sm text-red-600">
                    Failed to load ship training activity.
                </p>
            </div>
        );
    }

    const ships = data?.byShip ?? [];

    return (
        <div className="space-y-6 p-6">

            {/* =====================================================
                HEADER
            ====================================================== */}

            <div>
                <button
                    type="button"
                    onClick={() =>
                        navigate("/training-dashboard")
                    }
                    className="mb-3 text-sm font-medium text-[#061b5e] hover:underline"
                >
                    ← Back to Dashboard
                </button>

                <h1 className="text-2xl font-semibold text-[#061b5e]">
                    Training Activity by Ship
                </h1>

                <p className="mt-1 text-sm text-slate-500">
                    Training performance across all ships
                </p>
            </div>


            {/* =====================================================
                SUMMARY
            ====================================================== */}

            <div className="rounded-xl border border-slate-200 bg-white px-6 py-5 shadow-sm">
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                    Total Ships
                </p>

                <p className="mt-1 text-2xl font-semibold text-[#061b5e]">
                    {ships.length.toLocaleString()}
                </p>
            </div>


            {/* =====================================================
                FULL TABLE
            ====================================================== */}

            <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

                <div className="border-b border-slate-200 px-5 py-4">
                    <h2 className="text-sm font-semibold text-[#061b5e]">
                        All Ships
                    </h2>

                    <p className="mt-1 text-xs text-slate-500">
                        Complete training activity for every ship
                    </p>
                </div>


                {/* =================================================
                    EMPTY STATE
                ================================================== */}

                {ships.length === 0 ? (
                    <div className="px-5 py-10 text-center">
                        <p className="text-sm text-slate-400">
                            No ship training data available.
                        </p>
                    </div>
                ) : (

                    /* =================================================
                       TABLE
                    ================================================== */

                    <div className="overflow-x-auto">

                        <table className="w-full min-w-[1000px]">

                            <thead>
                                <tr className="border-b border-slate-200 bg-slate-50">

                                    {/* Ship */}

                                    <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                                        Ship
                                    </th>


                                    {/* Assigned */}

                                    <th className="px-4 py-3 text-right text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                                        Assigned
                                    </th>


                                    {/* Completed */}

                                    <th className="px-4 py-3 text-right text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                                        Completed
                                    </th>


                                    {/* In Progress */}

                                    <th className="px-4 py-3 text-right text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                                        In Progress
                                    </th>


                                    {/* Not Started */}

                                    <th className="px-4 py-3 text-right text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                                        Not Started
                                    </th>


                                    {/* Completion */}

                                    <th className="px-5 py-3 text-right text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                                        Completion
                                    </th>


                                    {/* View */}

                                    <th className="px-5 py-3 text-center text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                                        View
                                    </th>

                                </tr>
                            </thead>


                            <tbody>

                                {ships.map((ship) => {

                                    const completion =
                                        ship.completionPercentage ?? 0;

                                    return (
                                        <tr
                                            key={ship.shipId}
                                            className="border-b border-slate-100 last:border-b-0 hover:bg-slate-50"
                                        >

                                            {/* =================================================
                                                SHIP
                                            ================================================== */}

                                            <td className="px-5 py-4">

                                                <div>

                                                    <p className="text-sm font-medium text-slate-700">
                                                        {ship.shipName ||
                                                            "Unassigned Vessel"}
                                                    </p>

                                                    {ship.shipType && (
                                                        <p className="mt-0.5 text-[11px] text-slate-400">
                                                            {ship.shipType}
                                                        </p>
                                                    )}

                                                </div>

                                            </td>


                                            {/* =================================================
                                                ASSIGNED
                                            ================================================== */}

                                            <td className="px-4 py-4 text-right text-sm font-medium text-slate-700">
                                                {formatNumber(
                                                    ship.assigned
                                                )}
                                            </td>


                                            {/* =================================================
                                                COMPLETED
                                            ================================================== */}

                                            <td className="px-4 py-4 text-right text-sm font-medium text-green-600">
                                                {formatNumber(
                                                    ship.completed
                                                )}
                                            </td>


                                            {/* =================================================
                                                IN PROGRESS
                                            ================================================== */}

                                            <td className="px-4 py-4 text-right text-sm font-medium text-blue-600">
                                                {formatNumber(
                                                    ship.inProgress
                                                )}
                                            </td>


                                            {/* =================================================
                                                NOT STARTED
                                            ================================================== */}

                                            <td className="px-4 py-4 text-right text-sm font-medium text-slate-500">
                                                {formatNumber(
                                                    ship.notStarted
                                                )}
                                            </td>


                                            {/* =================================================
                                                COMPLETION
                                            ================================================== */}

                                            <td className="px-5 py-4">

                                                <div className="flex items-center justify-end gap-3">

                                                    <div className="h-1.5 w-20 overflow-hidden rounded-full bg-slate-100">

                                                        <div
                                                            className="h-full rounded-full bg-[#061b5e]"
                                                            style={{
                                                                width: `${Math.min(
                                                                    Math.max(
                                                                        completion,
                                                                        0
                                                                    ),
                                                                    100
                                                                )}%`,
                                                            }}
                                                        />

                                                    </div>

                                                    <span className="w-12 text-right text-sm font-semibold text-[#061b5e]">
                                                        {completion.toFixed(
                                                            0
                                                        )}
                                                        %
                                                    </span>

                                                </div>

                                            </td>


                                            {/* =================================================
                                                VIEW
                                            ================================================== */}

                                            <td className="px-5 py-4 text-center">

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        navigate(
                                                            `/training/dashboard/ships/${ship.shipId}`
                                                        )
                                                    }
                                                    className="rounded-lg px-3 py-2 text-xs font-medium text-[#061b5e] transition-colors hover:bg-[#eef2ff] hover:underline"
                                                >
                                                    View
                                                </button>

                                            </td>

                                        </tr>
                                    );
                                })}

                            </tbody>

                        </table>

                    </div>
                )}


                {/* =================================================
                    FOOTER
                ================================================== */}

                {ships.length > 0 && (
                    <div className="border-t border-slate-200 px-5 py-3">

                        <p className="text-xs text-slate-500">

                            Showing all{" "}

                            <span className="font-medium text-slate-700">
                                {ships.length.toLocaleString()}
                            </span>{" "}

                            ships

                        </p>

                    </div>
                )}

            </section>

        </div>
    );
}


/* ============================================================
   FORMAT NUMBER
   ============================================================ */

function formatNumber(
    value: number | null | undefined
): string {
    return (value ?? 0).toLocaleString();
}