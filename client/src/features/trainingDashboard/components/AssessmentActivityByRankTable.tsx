import { useNavigate } from "react-router-dom";

import { getRankPriority } from "../api/trainingDashboardApi";
import type { RankAssessmentActivity } from "../types/trainingDashboard.types";

interface AssessmentActivityByRankTableProps {
  data: RankAssessmentActivity[];
}

export default function AssessmentActivityByRankTable({
  data,
}: AssessmentActivityByRankTableProps) {
  const navigate = useNavigate();

  const topRanks = [...(data ?? [])]
    .sort((a, b) => getRankPriority(a.rank) - getRankPriority(b.rank))
    .slice(0, 7);

  return (
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
        <div>
          <h3 className="text-sm font-semibold text-[#061b5e]">
            Assessment Activity by Rank
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Assessment performance across seafarer ranks
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate("/assessments/dashboard/ranks")}
          className="text-xs font-medium text-[#061b5e] hover:underline"
        >
          View All
        </button>
      </div>

      {/* Table */}
      {topRanks.length === 0 ? (
        <div className="px-5 py-10 text-center">
          <p className="text-sm text-slate-400">
            No rank assessment data available.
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
                  Attempts
                </th>
                <th className="px-4 py-3 text-right text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  Passed
                </th>
                <th className="px-4 py-3 text-right text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  In Progress
                </th>
                <th className="px-4 py-3 text-right text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  Avg Score
                </th>
                <th className="px-5 py-3 text-right text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  Pass Rate
                </th>
              </tr>
            </thead>

            <tbody>
              {topRanks.map((rankRow) => {
                const passRate = rankRow.passRate ?? 0;

                return (
                  <tr
                    key={rankRow.rank}
                    className="border-b border-slate-100 last:border-b-0 hover:bg-slate-50"
                  >
                    <td className="px-5 py-4">
                      <p className="text-sm font-medium text-slate-700">
                        {rankRow.rank || "Unknown Rank"}
                      </p>
                    </td>

                    <td className="px-4 py-4 text-right text-sm font-medium text-slate-700">
                      {formatNumber(rankRow.totalAttempts)}
                    </td>

                    <td className="px-4 py-4 text-right text-sm font-medium text-green-600">
                      {formatNumber(rankRow.passed)}
                    </td>

                    <td className="px-4 py-4 text-right text-sm font-medium text-blue-600">
                      {formatNumber(rankRow.inProgress)}
                    </td>

                    <td className="px-4 py-4 text-right text-sm font-medium text-slate-600">
                      {(rankRow.averagePercentage ?? 0).toFixed(0)}%
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-3">
                        <div className="h-1.5 w-16 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-[#061b5e]"
                            style={{
                              width: `${Math.min(
                                Math.max(passRate, 0),
                                100
                              )}%`,
                            }}
                          />
                        </div>

                        <span className="w-12 text-right text-sm font-semibold text-[#061b5e]">
                          {passRate.toFixed(0)}%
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

function formatNumber(value: number | null | undefined): string {
  return (value ?? 0).toLocaleString();
}