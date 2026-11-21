import { useNavigate } from "react-router-dom";
import { useAssessmentDashboard } from "../hooks/useTrainingDashboard";

export default function AssessmentActivityByShipPage() {
  const navigate = useNavigate();
  const { data, isLoading, error } = useAssessmentDashboard({});

  if (isLoading) {
    return (
      <div className="p-6">
        <p className="text-sm text-slate-500">
          Loading ship assessment activity...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <p className="text-sm text-red-600">
          Failed to load ship assessment activity.
        </p>
      </div>
    );
  }

  const ships = data?.byShip ?? [];

  return (
    <div className="space-y-6 p-6">
      <div>
        <button
          type="button"
          onClick={() => navigate("/training-dashboard")}
          className="mb-3 text-sm font-medium text-[#061b5e] hover:underline"
        >
          ← Back to Dashboard
        </button>

        <h1 className="text-2xl font-semibold text-[#061b5e]">
          Assessment Activity by Ship
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Assessment performance across all ships
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white px-6 py-5 shadow-sm">
        <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
          Total Ships
        </p>
        <p className="mt-1 text-2xl font-semibold text-[#061b5e]">
          {ships.length.toLocaleString()}
        </p>
      </div>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-5 py-4">
          <h2 className="text-sm font-semibold text-[#061b5e]">All Ships</h2>
          <p className="mt-1 text-xs text-slate-500">
            Complete assessment activity for every ship
          </p>
        </div>

        {ships.length === 0 ? (
          <div className="px-5 py-10 text-center">
            <p className="text-sm text-slate-400">
              No ship assessment data available.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1000px]">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50">
                  <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    Ship
                  </th>
                  <th className="px-4 py-3 text-right text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    Attempted
                  </th>
                  <th className="px-4 py-3 text-right text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    Passed
                  </th>
                  <th className="px-4 py-3 text-right text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    In Progress
                  </th>
                  <th className="px-4 py-3 text-right text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    Evaluated
                  </th>
                  <th className="px-5 py-3 text-right text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    Pass Rate
                  </th>
                  <th className="px-5 py-3 text-center text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    View
                  </th>
                </tr>
              </thead>

              <tbody>
                {ships.map((ship) => {
                  const passRate = ship.passRate ?? 0;

                  return (
                    <tr
                      key={ship.shipId || ship.shipName}
                      className="border-b border-slate-100 last:border-b-0 hover:bg-slate-50"
                    >
                      <td className="px-5 py-4">
                        <div>
                          <p className="text-sm font-medium text-slate-700">
                            {ship.shipName || "Unassigned Vessel"}
                          </p>
                          {ship.shipType && (
                            <p className="mt-0.5 text-[11px] text-slate-400">
                              {ship.shipType}
                            </p>
                          )}
                        </div>
                      </td>

                      <td className="px-4 py-4 text-right text-sm font-medium text-slate-700">
                        {(ship.totalAttempts ?? 0).toLocaleString()}
                      </td>

                      <td className="px-4 py-4 text-right text-sm font-medium text-green-600">
                        {(ship.passed ?? 0).toLocaleString()}
                      </td>

                      <td className="px-4 py-4 text-right text-sm font-medium text-blue-600">
                        {(ship.inProgress ?? 0).toLocaleString()}
                      </td>

                      <td className="px-4 py-4 text-right text-sm font-medium text-slate-500">
                        {(ship.evaluated ?? 0).toLocaleString()}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-3">
                          <div className="h-1.5 w-20 overflow-hidden rounded-full bg-slate-100">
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

                      <td className="px-5 py-4 text-center">
                        <button
                          type="button"
                          onClick={() =>
                            navigate(
                              `/assessments/report/ships/${
                                ship.shipId || "unassigned"
                              }`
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