import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, Users } from "lucide-react";

import { useAssessmentDashboard } from "../hooks/useTrainingDashboard";
import {
  getAssessmentUsers,
  getSeafarerAssessmentDetails,
} from "../api/trainingDashboardApi";
import type {
  AssessmentUserRecord,
  RankAssessmentActivity,
  SeafarerAssessmentDetails,
} from "../types/trainingDashboard.types";
import SeafarerAssessmentDetailsModal from "../components/SeafarerAssessmentDetailsModal";

export default function AssessmentActivityByRankPage() {
  const navigate = useNavigate();
  const { data, isLoading, error } = useAssessmentDashboard({});

  const [selectedRank, setSelectedRank] =
    useState<RankAssessmentActivity | null>(null);
  const [rankUsers, setRankUsers] = useState<AssessmentUserRecord[]>([]);
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);

  const [selectedSeafarer, setSelectedSeafarer] =
    useState<SeafarerAssessmentDetails | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isModalLoading, setIsModalLoading] = useState(false);

  const ranks = data?.byRank ?? [];

  useEffect(() => {
    if (!selectedRank && ranks.length > 0) {
      handleSelectRank(ranks[0]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ranks.length]);

  const handleSelectRank = async (rankRow: RankAssessmentActivity) => {
    try {
      setSelectedRank(rankRow);
      setIsLoadingUsers(true);
      const res = await getAssessmentUsers({
        rank: rankRow.rank,
      });
      setRankUsers(res.users);
    } catch (err) {
      console.error("Failed to load users for rank:", err);
      setRankUsers([]);
    } finally {
      setIsLoadingUsers(false);
    }
  };

  const handleViewSeafarer = async (userId: number) => {
    try {
      setIsModalOpen(true);
      setIsModalLoading(true);
      setSelectedSeafarer(null);
      const details = await getSeafarerAssessmentDetails(userId);
      setSelectedSeafarer(details);
    } catch (err) {
      console.error("Failed to load seafarer assessment details:", err);
      setIsModalOpen(false);
    } finally {
      setIsModalLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <p className="text-sm text-slate-500">
          Loading rank assessment activity...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <p className="text-sm text-red-600">
          Failed to load rank assessment activity.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-6 p-6">
        {/* Header */}
        <div>
          <button
            type="button"
            onClick={() => navigate("/training-dashboard")}
            className="mb-3 text-sm font-medium text-[#061b5e] hover:underline"
          >
            ← Back to Dashboard
          </button>

          <h1 className="text-2xl font-semibold text-[#061b5e]">
            Assessment Activity by Rank
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Assessment performance across all ranks and their seafarers
          </p>
        </div>

        {/* Summary */}
        <div className="rounded-xl border border-slate-200 bg-white px-6 py-5 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Total Ranks
          </p>
          <p className="mt-1 text-2xl font-semibold text-[#061b5e]">
            {ranks.length.toLocaleString()}
          </p>
        </div>

        {/* All Ranks Table */}
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-5 py-4">
            <h2 className="text-sm font-semibold text-[#061b5e]">All Ranks</h2>
            <p className="mt-1 text-xs text-slate-500">
              Click View on any rank to inspect its users list
            </p>
          </div>

          {ranks.length === 0 ? (
            <div className="px-5 py-10 text-center">
              <p className="text-sm text-slate-400">
                No rank assessment data available.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1000px]">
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
                    {/* <th className="px-5 py-3 text-center text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                      View
                    </th> */}
                  </tr>
                </thead>

                <tbody>
                  {ranks.map((rankRow) => {
                    const passRate = rankRow.passRate ?? 0;
                    const isSelected = selectedRank?.rank === rankRow.rank;

                    return (
                      <tr
                        key={rankRow.rank}
                        className={`border-b border-slate-100 last:border-b-0 hover:bg-slate-50 ${
                          isSelected ? "bg-[#eef2ff]/40" : ""
                        }`}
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

                        {/* <td className="px-5 py-4 text-center">
                          <button
                            type="button"
                            onClick={() => handleSelectRank(rankRow)}
                            className="rounded-lg px-3 py-2 text-xs font-medium text-[#061b5e] transition-colors hover:bg-[#eef2ff] hover:underline"
                          >
                            View
                          </button>
                        </td> */}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Users List for Selected Rank */}
        {selectedRank && (
          <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <div className="flex items-center gap-2.5">
                <Users size={18} className="text-[#061b5e]" />
                <div>
                  <h2 className="text-sm font-semibold text-[#061b5e]">
                    Users — {selectedRank.rank || "Unknown Rank"}
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Seafarers and their assessment activity for this rank
                  </p>
                </div>
              </div>

              <span className="rounded-lg bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600">
                {rankUsers.length.toLocaleString()} Users
              </span>
            </div>

            {isLoadingUsers ? (
              <div className="px-5 py-10 text-center text-sm text-slate-500">
                Loading users...
              </div>
            ) : rankUsers.length === 0 ? (
              <div className="px-5 py-10 text-center text-sm text-slate-400">
                No users found for this rank.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[900px]">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50">
                      <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                        Seafarer
                      </th>
                      <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                        Ship
                      </th>
                      <th className="px-4 py-3 text-right text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                        Attempts
                      </th>
                      <th className="px-4 py-3 text-right text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                        Passed
                      </th>
                      <th className="px-4 py-3 text-right text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                        Avg Score
                      </th>
                      <th className="px-5 py-3 text-center text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                        Details
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {rankUsers.map((user) => (
                      <tr key={user.userId} className="hover:bg-slate-50">
                        <td className="px-5 py-3.5">
                          <p className="text-sm font-medium text-slate-800">
                            {user.fullName}
                          </p>
                          <p className="text-xs text-slate-400">
                            {user.seafarerId || `ID: ${user.userId}`}
                          </p>
                        </td>
                        <td className="px-4 py-3.5 text-sm text-slate-700">
                          {user.ship.shipName || "Unassigned"}
                        </td>
                        <td className="px-4 py-3.5 text-right text-sm font-medium text-slate-700">
                          {formatNumber(user.summary.totalAttempts)}
                        </td>
                        <td className="px-4 py-3.5 text-right text-sm font-medium text-green-600">
                          {formatNumber(user.summary.passed)}
                        </td>
                        <td className="px-4 py-3.5 text-right text-sm font-semibold text-[#061b5e]">
                          {user.summary.averagePercentage.toFixed(0)}%
                        </td>
                        <td className="px-5 py-3.5 text-center">
                          <button
                            type="button"
                            onClick={() => handleViewSeafarer(user.userId)}
                            disabled={isModalLoading}
                            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-[#061b5e] transition hover:bg-[#eef2ff]"
                          >
                            <Eye size={14} />
                            View
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}
      </div>

      {isModalOpen && (
        <SeafarerAssessmentDetailsModal
          isOpen={isModalOpen}
          data={selectedSeafarer}
          onClose={() => {
            setIsModalOpen(false);
            setSelectedSeafarer(null);
          }}
        />
      )}
    </>
  );
}

function formatNumber(value: number | null | undefined): string {
  return (value ?? 0).toLocaleString();
}