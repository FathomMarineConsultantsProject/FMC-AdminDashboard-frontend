import { useNavigate } from "react-router-dom";

import type {
    RankTrainingActivity,
} from "../types/trainingDashboard.types";

interface TrainingActivityByRankTableProps {
    data: RankTrainingActivity[];
}

export default function TrainingActivityByRankTable({
    data,
}: TrainingActivityByRankTableProps) {
    const navigate = useNavigate();

    /**
     * Show only the top 7 ranks on the dashboard.
     *
     * Lowest completion first so the dashboard highlights
     * ranks requiring the most attention.
     */
    const RANK_PRIORITY: Record<string, number> = {
    "MASTER": 1, "MSTR": 1,
    "CHIEF ENGINEER": 2, "CENG": 2, "CHENG": 2,
    "CHIEF OFFICER": 3, "COFF": 3,
    "SECOND OFFICER": 4, "2OFF": 4, "2/OFF": 4,
    "THIRD OFFICER": 5, "3OFF": 5, "3/OFF": 5, "A3OFF": 5,
    "DECK CADET": 6, "TDCK": 6,
    "SECOND ENGINEER": 7, "2ENG": 7,
    "THIRD ENGINEER": 8, "3ENG": 8,
    "FOURTH ENGINEER": 9, "4ENG": 9, "A4ENG": 9,
    "ENGINE CADET": 10, "GENG": 10, "GRES": 10,
    "ELECTRICAL ENGINEER": 11, "EE": 11, "ELEC": 11,
    "ELECTRICIAN": 11, "J/EE": 11, "JELE": 11,
    "ASSISTANT ELECTRICIAN": 12,
    "BOSUN": 13, "BOSN": 13,
    "AB": 14, "ABLE": 14,
    "OS": 15, "TRAINEE OS": 16,
    "FITTER": 17, "FITER": 17, "FTR": 17, "FTTR": 17,
    "OILER": 18, "WIPER": 19, "REASS": 20, "ORSE": 21,
    "CHCK": 22, "CCOK": 22, "COOK": 22,
    "2COK": 23, "2/COK": 23,
    "MESS": 24, "STEWARD": 24, "SUPY": 25,
};

const getRankPriority = (rank?: string | null) =>
    RANK_PRIORITY[(rank ?? "").toUpperCase().trim()] ?? 99;

const topRanks = [...(data ?? [])]
    .sort(
        (a, b) =>
            getRankPriority(a.rank) - getRankPriority(b.rank)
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
                        Training Activity by Rank
                    </h3>

                    <p className="mt-1 text-xs text-slate-500">
                        Training performance across seafarer ranks
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() =>
                        navigate("/training/dashboard/ranks")
                    }
                    className="text-xs font-medium text-[#061b5e] hover:underline"
                >
                    View All
                </button>
            </div>

            {/* =====================================================
                TABLE
            ====================================================== */}
            {topRanks.length === 0 ? (
                <div className="px-5 py-10 text-center">
                    <p className="text-sm text-slate-400">
                        No rank training data available.
                    </p>
                </div>
            ) : (
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[760px]">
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
                            {topRanks.map((rank) => {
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
                                            {formatNumber(rank.assigned)}
                                        </td>

                                        {/* Completed */}
                                        <td className="px-4 py-4 text-right text-sm font-medium text-green-600">
                                            {formatNumber(rank.completed)}
                                        </td>

                                        {/* In Progress */}
                                        <td className="px-4 py-4 text-right text-sm font-medium text-blue-600">
                                            {formatNumber(rank.inProgress)}
                                        </td>

                                        {/* Not Started */}
                                        <td className="px-4 py-4 text-right text-sm font-medium text-slate-500">
                                            {formatNumber(rank.notStarted)}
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