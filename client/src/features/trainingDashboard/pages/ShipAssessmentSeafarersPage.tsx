import { useEffect, useMemo, useState } from "react";
import {
    ArrowLeft,
    Users,
    Ship,
    Loader2,
    Eye,
} from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";

import {
    getAssessmentUsers,
    getSeafarerAssessmentDetails,
} from "../api/trainingDashboardApi";

import type {
    AssessmentUserRecord,
    SeafarerAssessmentDetails,
} from "../types/trainingDashboard.types";

import SeafarerAssessmentDetailsModal from "../components/SeafarerAssessmentDetailsModal";

export default function ShipAssessmentSeafarersPage() {
    const navigate = useNavigate();
    const { shipId } = useParams<{ shipId: string }>();

    const [users, setUsers] = useState<AssessmentUserRecord[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [selectedSeafarer, setSelectedSeafarer] =
        useState<SeafarerAssessmentDetails | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isModalLoading, setIsModalLoading] = useState(false);

    useEffect(() => {
        if (!shipId) {
            setError("Ship ID is missing.");
            setIsLoading(false);
            return;
        }

        const loadShipAssessmentUsers = async () => {
            try {
                setIsLoading(true);
                setError(null);

                const result = await getAssessmentUsers({
                    shipId: shipId === "unassigned" ? "unassigned" : Number(shipId),
                });

                setUsers(result.users);
            } catch (err) {
                console.error("Failed to load ship assessment seafarers:", err);
                setError("Failed to load seafarers for this ship.");
            } finally {
                setIsLoading(false);
            }
        };

        loadShipAssessmentUsers();
    }, [shipId]);

    const seafarers = useMemo(() => {
        return [...users].sort(
            (a, b) => (a.summary.passRate ?? 0) - (b.summary.passRate ?? 0)
        );
    }, [users]);

    const shipInfo = useMemo(() => {
        const first = users[0];
        return {
            shipName:
                first?.ship.shipName ||
                (shipId === "unassigned" ? "Unassigned Vessel" : `Ship #${shipId}`),
            shipType: first?.ship.shipType || null,
            companyId: first?.company.companyId || null,
        };
    }, [users, shipId]);

    const summary = useMemo(() => {
        let totalAttempts = 0;
        let evaluated = 0;
        let inProgress = 0;
        let passed = 0;

        for (const u of users) {
            totalAttempts += u.summary.totalAttempts;
            evaluated += u.summary.evaluated;
            inProgress += u.summary.inProgress;
            passed += u.summary.passed;
        }

        const passRate =
            evaluated > 0 ? Number(((passed / evaluated) * 100).toFixed(0)) : 0;

        return {
            totalAttempts,
            passed,
            inProgress,
            evaluated,
            passRate,
        };
    }, [users]);

    const handleViewSeafarer = async (userId: number) => {
        try {
            setIsModalOpen(true);
            setIsModalLoading(true);
            setSelectedSeafarer(null);

            const result = await getSeafarerAssessmentDetails(userId);
            setSelectedSeafarer(result);
        } catch (err) {
            console.error("Failed to load seafarer assessment details:", err);
            setIsModalOpen(false);
            setSelectedSeafarer(null);
        } finally {
            setIsModalLoading(false);
        }
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setSelectedSeafarer(null);
    };

    if (isLoading) {
        return (
            <div className="flex min-h-[500px] items-center justify-center">
                <div className="flex items-center gap-3 text-sm text-gray-500">
                    <Loader2 size={20} className="animate-spin" />
                    Loading seafarers...
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="p-6">
                <button
                    type="button"
                    onClick={() => navigate("/assessments/dashboard/ships")}
                    className="mb-6 flex items-center gap-2 text-sm font-medium text-[#061b5e] hover:underline"
                >
                    <ArrowLeft size={16} />
                    Back to Ships
                </button>

                <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-600">
                    {error}
                </div>
            </div>
        );
    }

    return (
        <>
            <div className="min-h-screen bg-[#f7f8fc] p-6">
                {/* Back */}
                <button
                    type="button"
                    onClick={() => navigate("/assessments/dashboard/ships")}
                    className="mb-5 flex items-center gap-2 text-sm font-medium text-[#061b5e] hover:underline"
                >
                    <ArrowLeft size={17} />
                    Back to Assessment by Ship
                </button>

                {/* Ship Header */}
                <div className="mb-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                    <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
                        <div className="flex items-center gap-4">
                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#eef2ff] text-[#061b5e]">
                                <Ship size={24} />
                            </div>

                            <div>
                                <h1 className="text-xl font-semibold text-gray-900">
                                    {shipInfo.shipName}
                                </h1>

                                <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-gray-500">
                                    {shipInfo.shipType && <span>{shipInfo.shipType}</span>}

                                    {shipInfo.companyId && (
                                        <>
                                            {shipInfo.shipType && (
                                                <span className="hidden md:inline">•</span>
                                            )}
                                            <span>Company ID: {shipInfo.companyId}</span>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center gap-2 text-sm text-gray-500">
                            <Users size={17} />
                            <span>{seafarers.length} Seafarers</span>
                        </div>
                    </div>
                </div>

                {/* Assessment Summary */}
                <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-5">
                    <SummaryCard label="Attempted" value={summary.totalAttempts} />
                    <SummaryCard label="Passed" value={summary.passed} />
                    <SummaryCard label="In Progress" value={summary.inProgress} />
                    <SummaryCard label="Evaluated" value={summary.evaluated} />
                    <SummaryCard label="Pass Rate" value={`${summary.passRate}%`} />
                </div>

                {/* Seafarers Table */}
                <div className="rounded-2xl border border-gray-200 bg-white shadow-sm">
                    <div className="flex items-center justify-between border-b border-gray-200 px-6 py-5">
                        <div>
                            <h2 className="text-base font-semibold text-gray-900">
                                Seafarers
                            </h2>
                            <p className="mt-1 text-xs text-gray-500">
                                Assessment activity for all seafarers assigned to this ship
                            </p>
                        </div>

                        <div className="rounded-lg bg-gray-50 px-3 py-2 text-xs font-medium text-gray-600">
                            {seafarers.length} Total
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[900px]">
                            <thead>
                                <tr className="border-b border-gray-200 bg-gray-50">
                                    <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                                        Seafarer
                                    </th>
                                    <th className="px-4 py-4 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                                        Seafarer ID
                                    </th>
                                    <th className="px-4 py-4 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                                        Rank
                                    </th>
                                    <th className="px-4 py-4 text-center text-xs font-semibold uppercase tracking-wide text-gray-500">
                                        Attempted
                                    </th>
                                    <th className="px-4 py-4 text-center text-xs font-semibold uppercase tracking-wide text-gray-500">
                                        Passed
                                    </th>
                                    <th className="px-4 py-4 text-center text-xs font-semibold uppercase tracking-wide text-gray-500">
                                        Pass Rate
                                    </th>
                                    <th className="px-6 py-4 text-center text-xs font-semibold uppercase tracking-wide text-gray-500">
                                        View
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-gray-100">
                                {seafarers.map((seafarer) => (
                                    <tr
                                        key={seafarer.userId}
                                        className="transition-colors hover:bg-gray-50"
                                    >
                                        {/* Seafarer */}
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#eef2ff] text-sm font-semibold text-[#061b5e]">
                                                    {getInitials(seafarer.fullName)}
                                                </div>
                                                <div>
                                                    <p className="text-sm font-medium text-gray-900">
                                                        {seafarer.fullName}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>

                                        {/* Seafarer ID */}
                                        <td className="px-4 py-4 text-sm text-gray-600">
                                            {seafarer.seafarerId || "—"}
                                        </td>

                                        {/* Rank */}
                                        <td className="px-4 py-4 text-sm text-gray-700">
                                            {seafarer.rank || "—"}
                                        </td>

                                        {/* Attempted */}
                                        <td className="px-4 py-4 text-center text-sm font-medium text-gray-900">
                                            {seafarer.summary.totalAttempts}
                                        </td>

                                        {/* Passed */}
                                        <td className="px-4 py-4 text-center text-sm font-medium text-gray-900">
                                            {seafarer.summary.passed}
                                        </td>

                                        {/* Pass Rate */}
                                        <td className="px-4 py-4">
                                            <div className="flex items-center justify-center gap-2">
                                                <div className="h-1.5 w-16 overflow-hidden rounded-full bg-gray-200">
                                                    <div
                                                        className="h-full rounded-full bg-[#061b5e]"
                                                        style={{
                                                            width: `${Math.min(
                                                                Math.max(seafarer.summary.passRate ?? 0, 0),
                                                                100
                                                            )}%`,
                                                        }}
                                                    />
                                                </div>
                                                <span className="min-w-[42px] text-right text-xs font-semibold text-gray-700">
                                                    {(seafarer.summary.passRate ?? 0).toFixed(0)}%
                                                </span>
                                            </div>
                                        </td>

                                        {/* View */}
                                        <td className="px-6 py-4 text-center">
                                            <button
                                                type="button"
                                                onClick={() => handleViewSeafarer(seafarer.userId)}
                                                disabled={isModalLoading}
                                                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium text-[#061b5e] transition hover:bg-[#eef2ff] disabled:cursor-not-allowed disabled:opacity-50"
                                            >
                                                <Eye size={15} />
                                                View
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {seafarers.length === 0 && (
                        <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
                            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-gray-100">
                                <Users size={22} className="text-gray-400" />
                            </div>
                            <h3 className="text-sm font-semibold text-gray-800">
                                No seafarers found
                            </h3>
                            <p className="mt-1 text-xs text-gray-500">
                                There are no seafarers available for this ship.
                            </p>
                        </div>
                    )}
                </div>
            </div>

            {isModalOpen && (
                <SeafarerAssessmentDetailsModal
                    isOpen={isModalOpen}
                    data={selectedSeafarer}
                    onClose={handleCloseModal}
                />
            )}
        </>
    );
}

function SummaryCard({
    label,
    value,
}: {
    label: string;
    value: number | string;
}) {
    return (
        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-medium text-gray-500">{label}</p>
            <p className="mt-2 text-xl font-semibold text-gray-900">{value}</p>
        </div>
    );
}

function getInitials(name: string) {
    return name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part.charAt(0).toUpperCase())
        .join("");
}