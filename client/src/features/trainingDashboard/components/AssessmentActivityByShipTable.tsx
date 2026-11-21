import { useNavigate } from "react-router-dom";

import type { ShipAssessmentActivity } from "../types/trainingDashboard.types";

interface AssessmentActivityByShipTableProps {
  data: ShipAssessmentActivity[];
}

export default function AssessmentActivityByShipTable({
  data,
}: AssessmentActivityByShipTableProps) {
  const navigate = useNavigate();

  const topShips = [...(data ?? [])]
    .sort((a, b) => (a.passRate ?? 0) - (b.passRate ?? 0))
    .slice(0, 7);

  return (
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
        <div>
          <h3 className="text-sm font-semibold text-[#061b5e]">
            Assessment Activity by Ship
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Assessment performance across ships
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate("/assessments/dashboard/ships")}
          className="text-xs font-medium text-[#061b5e] hover:underline"
        >
          View All
        </button>
      </div>

      {/* Table */}
      {topShips.length === 0 ? (
        <div className="px-5 py-10 text-center">
          <p className="text-sm text-slate-400">
            No ship assessment data available.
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
              {topShips.map((ship) => {
                const passRate = ship.passRate ?? 0;

                return (
                  <tr
                    key={ship.shipId || ship.shipName}
                    className="border-b border-slate-100 last:border-b-0 hover:bg-slate-50"
                  >
                    <td className="px-5 py-4">
                      <p className="text-sm font-medium text-slate-700">
                        {ship.shipName || "Unassigned Vessel"}
                      </p>
                    </td>

                    <td className="px-4 py-4 text-right text-sm font-medium text-slate-700">
                      {formatNumber(ship.totalAttempts)}
                    </td>

                    <td className="px-4 py-4 text-right text-sm font-medium text-green-600">
                      {formatNumber(ship.passed)}
                    </td>

                    <td className="px-4 py-4 text-right text-sm font-medium text-blue-600">
                      {formatNumber(ship.inProgress)}
                    </td>

                    <td className="px-4 py-4 text-right text-sm font-medium text-slate-600">
                      {(ship.averagePercentage ?? 0).toFixed(0)}%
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