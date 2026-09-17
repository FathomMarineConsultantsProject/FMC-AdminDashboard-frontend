import { useNavigate } from "react-router-dom";

import { useTrainingDashboard } from "../hooks/useTrainingDashboard";

export default function TrainingActivityByRankPage() {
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
                    Loading rank training activity...
                </p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="p-6">
                <p className="text-sm text-red-600">
                    Failed to load rank training activity.
                </p>
            </div>
        );
    }

    const ranks = data?.byRank ?? [];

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
                    Training Activity by Rank
                </h1>

                <p className="mt-1 text-sm text-slate-500">
                    Training performance across all ranks
                </p>
            </div>

            {/* =====================================================
                SUMMARY
            ====================================================== */}
            <div className="rounded-xl border border-slate-200 bg-white px-6 py-5 shadow-sm">
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                    Total Ranks
                </p>

                <p className="mt-1 text-2xl font-semibold text-[#061b5e]">
                    {ranks.length.toLocaleString()}
                </p>
            </div>

            {/* =====================================================
                FULL TABLE
            ====================================================== */}
            <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                <div className="border-b border-slate-200 px-5 py-4">
                    <h2 className="text-sm font-semibold text-[#061b5e]">
                        All Ranks
                    </h2>

                    <p className="mt-1 text-xs text-slate-500">
                        Complete training activity for every rank
                    </p>
                </div>

                {ranks.length === 0 ? (
                    <div className="px-5 py-10 text-center">
                        <p className="text-sm text-slate-400">
                            No rank training data available.
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[900px]">
                            <thead>
                                <tr className="border-b border-slate-200 bg-slate-50">
                                    <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                                        Rank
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
                                {ranks.map((rank) => {
                                    const completion =
                                        rank.completionPercentage ?? 0;

                                    return (
                                        <tr
                                            key={rank.rank}
                                            className="border-b border-slate-100 last:border-b-0 hover:bg-slate-50"
                                        >
                                            {/* Rank */}
                                            <td className="px-5 py-4">
                                                <p className="text-sm font-medium text-slate-700">
                                                    {rank.rank ||
                                                        "Unknown Rank"}
                                                </p>
                                            </td>

                                            {/* Assigned */}
                                            <td className="px-4 py-4 text-right text-sm font-medium text-slate-700">
                                                {formatNumber(
                                                    rank.assigned
                                                )}
                                            </td>

                                            {/* Completed */}
                                            <td className="px-4 py-4 text-right text-sm font-medium text-green-600">
                                                {formatNumber(
                                                    rank.completed
                                                )}
                                            </td>

                                            {/* In Progress */}
                                            <td className="px-4 py-4 text-right text-sm font-medium text-blue-600">
                                                {formatNumber(
                                                    rank.inProgress
                                                )}
                                            </td>

                                            {/* Not Started */}
                                            <td className="px-4 py-4 text-right text-sm font-medium text-slate-500">
                                                {formatNumber(
                                                    rank.notStarted
                                                )}
                                            </td>

                                            {/* Completion */}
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
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* =====================================================
                    FOOTER
                ====================================================== */}
                {ranks.length > 0 && (
                    <div className="border-t border-slate-200 px-5 py-3">
                        <p className="text-xs text-slate-500">
                            Showing all{" "}
                            <span className="font-medium text-slate-700">
                                {ranks.length.toLocaleString()}
                            </span>{" "}
                            ranks
                        </p>
                    </div>
                )}
            </section>
        </div>
    );
}

function formatNumber(
    value: number | null | undefined
): string {
    return (value ?? 0).toLocaleString();
}