import { useNavigate } from "react-router-dom";

import type {
    ShipTrainingActivity,
} from "../types/trainingDashboard.types";

interface TrainingActivityByShipTableProps {
    data: ShipTrainingActivity[];
}

export default function TrainingActivityByShipTable({
    data,
}: TrainingActivityByShipTableProps) {
    const navigate = useNavigate();

    /**
     * Show only the top 7 ships on the dashboard.
     *
     * Lowest completion first so the dashboard highlights
     * ships requiring the most attention.
     */
    const topShips = [...(data ?? [])]
        .sort(
            (a, b) =>
                (a.completionPercentage ?? 0) -
                (b.completionPercentage ?? 0)
        )
        .slice(0, 7);

    return (
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            {/* =====================================================
                HEADER
            ====================================================== */}
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
                <div>
                    <h3 className="text-sm font-semibold text-[#061b5e]">
                        Training Activity by Ship
                    </h3>

                    <p className="mt-1 text-xs text-slate-500">
                        Training performance across ships
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() =>
                        navigate("/training/dashboard/ships")
                    }
                    className="text-xs font-medium text-[#061b5e] hover:underline"
                >
                    View All
                </button>
            </div>

            {/* =====================================================
                TABLE
            ====================================================== */}
            {topShips.length === 0 ? (
                <div className="px-5 py-10 text-center">
                    <p className="text-sm text-slate-400">
                        No ship training data available.
                    </p>
                </div>
            ) : (
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[760px]">
                        <thead>
                            <tr className="border-b border-slate-200 bg-slate-50">
                                <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                                    Ship
                                </th>

                                <th className="px-4 py-3 text-right text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                                    Assigned
                                </th>

                                <th className="px-4 py-3 text-right text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                                    Completed
                                </th>

                                <th className="px-4 py-3 text-right text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                                    In Progress
                                </th>

                                <th className="px-4 py-3 text-right text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                                    Not Started
                                </th>

                                <th className="px-5 py-3 text-right text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                                    Completion
                                </th>
                            </tr>
                        </thead>

                        <tbody>
                            {topShips.map((ship) => {
                                const completion =
                                    ship.completionPercentage ?? 0;

                                return (
                                    <tr
                                        key={ship.shipId}
                                        className="border-b border-slate-100 last:border-b-0 hover:bg-slate-50"
                                    >
                                        {/* Ship */}
                                        <td className="px-5 py-4">
                                            <div>
                                                <p className="text-sm font-medium text-slate-700">
                                                    {ship.shipName}
                                                </p>

                                                {/* {ship.shipType && (
                                                    <p className="mt-0.5 text-[11px] text-slate-400">
                                                        {ship.shipType}
                                                    </p>
                                                )} */}
                                            </div>
                                        </td>

                                        {/* Assigned */}
                                        <td className="px-4 py-4 text-right text-sm font-medium text-slate-700">
                                            {formatNumber(ship.assigned)}
                                        </td>

                                        {/* Completed */}
                                        <td className="px-4 py-4 text-right text-sm font-medium text-green-600">
                                            {formatNumber(ship.completed)}
                                        </td>

                                        {/* In Progress */}
                                        <td className="px-4 py-4 text-right text-sm font-medium text-blue-600">
                                            {formatNumber(ship.inProgress)}
                                        </td>

                                        {/* Not Started */}
                                        <td className="px-4 py-4 text-right text-sm font-medium text-slate-500">
                                            {formatNumber(ship.notStarted)}
                                        </td>

                                        {/* Completion */}
                                        <td className="px-5 py-4">
                                            <div className="flex items-center justify-end gap-3">
                                                <div className="h-1.5 w-16 overflow-hidden rounded-full bg-slate-100">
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
                                                    {completion.toFixed(0)}%
                                                </span>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}
        </section>
    );
}

function formatNumber(
    value: number | null | undefined
): string {
    return (value ?? 0).toLocaleString();
}