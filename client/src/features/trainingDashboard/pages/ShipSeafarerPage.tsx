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
    getShipSeafarers,
    getSeafarerTrainingDetails,
} from "../api/trainingDashboardApi";

import type {
    ShipSeafarer,
    ShipSeafarersResponse,
    SeafarerTrainingDetails,
} from "../types/trainingDashboard.types";

import SeafarerTrainingDetailsModal from "../components/SeafarerTrainingDetailsModal";

export default function ShipSeafarersPage() {
    const navigate = useNavigate();

    const { shipId } = useParams<{ shipId: string }>();

    /* ============================================================
       SHIP DATA
       ============================================================ */

    const [data, setData] =
        useState<ShipSeafarersResponse | null>(null);

    const [isLoading, setIsLoading] =
        useState(true);

    const [error, setError] =
        useState<string | null>(null);

    /* ============================================================
       SEAFARER MODAL
       ============================================================ */

    const [selectedSeafarer, setSelectedSeafarer] =
        useState<SeafarerTrainingDetails | null>(null);

    const [isModalOpen, setIsModalOpen] =
        useState(false);

    const [isModalLoading, setIsModalLoading] =
        useState(false);

    /* ============================================================
       FETCH SHIP SEAFARERS
       ============================================================ */

    useEffect(() => {
        if (!shipId) {
            setError("Ship ID is missing.");
            setIsLoading(false);
            return;
        }

        const loadShipSeafarers = async () => {
            try {
                setIsLoading(true);
                setError(null);

                const result =
                    await getShipSeafarers(
                        Number(shipId)
                    );

                setData(result);
            } catch (err) {
                console.error(
                    "Failed to load ship seafarers:",
                    err
                );

                setError(
                    "Failed to load seafarers for this ship."
                );
            } finally {
                setIsLoading(false);
            }
        };

        loadShipSeafarers();
    }, [shipId]);

    /* ============================================================
       SORT
       Lowest completion first
       ============================================================ */

    const seafarers = useMemo(() => {
        return [...(data?.crew ?? [])].sort(
            (a, b) =>
                (a.completionPercentage ?? 0) -
                (b.completionPercentage ?? 0)
        );
    }, [data?.crew]);

    /* ============================================================
       VIEW SEAFARER
       ============================================================ */

    const handleViewSeafarer = async (
        userId: number
    ) => {
        try {
            setIsModalOpen(true);
            setIsModalLoading(true);
            setSelectedSeafarer(null);

            const result =
                await getSeafarerTrainingDetails(
                    userId
                );

            setSelectedSeafarer(result);
        } catch (err) {
            console.error(
                "Failed to load seafarer details:",
                err
            );

            /*
             * Keep the modal closed if the details request fails.
             * No separate side drawer/error panel is rendered.
             */
            setIsModalOpen(false);
            setSelectedSeafarer(null);
        } finally {
            setIsModalLoading(false);
        }
    };

    /* ============================================================
       CLOSE MODAL
       ============================================================ */

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setSelectedSeafarer(null);
    };

    /* ============================================================
       LOADING
       ============================================================ */

    if (isLoading) {
        return (
            <div className="flex min-h-[500px] items-center justify-center">
                <div className="flex items-center gap-3 text-sm text-gray-500">
                    <Loader2
                        size={20}
                        className="animate-spin"
                    />

                    Loading seafarers...
                </div>
            </div>
        );
    }

    /* ============================================================
       ERROR
       ============================================================ */

    if (error) {
        return (
            <div className="p-6">
                <button
                    type="button"
                    onClick={() =>
                        navigate(
                            "/training/dashboard"
                        )
                    }
                    className="mb-6 flex items-center gap-2 text-sm font-medium text-[#061b5e] hover:underline"
                >
                    <ArrowLeft size={16} />

                    Back to Training Dashboard
                </button>

                <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-600">
                    {error}
                </div>
            </div>
        );
    }

    if (!data) {
        return null;
    }

    const {
        ship,
        summary,
    } = data;

    /* ============================================================
       PAGE
       ============================================================ */

    return (
        <>
            <div className="min-h-screen bg-[#f7f8fc] p-6">

                {/* ====================================================
                    BACK
                ==================================================== */}

                <button
                    type="button"
                    onClick={() =>
                        navigate(
                            "/training/dashboard/ships"
                        )
                    }
                    className="mb-5 flex items-center gap-2 text-sm font-medium text-[#061b5e] hover:underline"
                >
                    <ArrowLeft size={17} />

                    Back to Training Dashboard
                </button>

                {/* ====================================================
                    SHIP HEADER
                ==================================================== */}

                <div className="mb-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">

                    <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">

                        <div className="flex items-center gap-4">

                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#eef2ff] text-[#061b5e]">
                                <Ship size={24} />
                            </div>

                            <div>

                                <h1 className="text-xl font-semibold text-gray-900">
                                    {ship.shipName}
                                </h1>

                                <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-gray-500">

                                    {ship.shipType && (
                                        <span>
                                            {ship.shipType}
                                        </span>
                                    )}

                                    {ship.companyId && (
                                        <>
                                            <span className="hidden md:inline">
                                                •
                                            </span>

                                            <span>
                                                Company ID:{" "}
                                                {ship.companyId}
                                            </span>
                                        </>
                                    )}

                                </div>

                            </div>

                        </div>

                        <div className="flex items-center gap-2 text-sm text-gray-500">

                            <Users size={17} />

                            <span>
                                {seafarers.length} Seafarers
                            </span>

                        </div>

                    </div>

                </div>

                {/* ====================================================
                    TRAINING SUMMARY
                ==================================================== */}

                <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-5">

                    <SummaryCard
                        label="Assigned"
                        value={
                            summary.totalAssigned
                        }
                    />

                    <SummaryCard
                        label="Completed"
                        value={
                            summary.completed
                        }
                    />

                    <SummaryCard
                        label="In Progress"
                        value={
                            summary.inProgress
                        }
                    />

                    <SummaryCard
                        label="Not Started"
                        value={
                            summary.notStarted
                        }
                    />

                    <SummaryCard
                        label="Completion"
                        value={`${summary.completionPercentage}%`}
                    />

                </div>

                {/* ====================================================
                    SEAFARERS TABLE
                ==================================================== */}

                <div className="rounded-2xl border border-gray-200 bg-white shadow-sm">

                    {/* Table Header */}

                    <div className="flex items-center justify-between border-b border-gray-200 px-6 py-5">

                        <div>

                            <h2 className="text-base font-semibold text-gray-900">
                                Seafarers
                            </h2>

                            <p className="mt-1 text-xs text-gray-500">
                                Training activity for all seafarers
                                assigned to this ship
                            </p>

                        </div>

                        <div className="rounded-lg bg-gray-50 px-3 py-2 text-xs font-medium text-gray-600">
                            {seafarers.length} Total
                        </div>

                    </div>

                    {/* ==================================================
                        TABLE
                    ================================================== */}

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
                                        Assigned
                                    </th>

                                    <th className="px-4 py-4 text-center text-xs font-semibold uppercase tracking-wide text-gray-500">
                                        Completed
                                    </th>

                                    <th className="px-4 py-4 text-center text-xs font-semibold uppercase tracking-wide text-gray-500">
                                        Completion
                                    </th>

                                    <th className="px-6 py-4 text-center text-xs font-semibold uppercase tracking-wide text-gray-500">
                                        View
                                    </th>

                                </tr>

                            </thead>

                            <tbody className="divide-y divide-gray-100">

                                {seafarers.map(
                                    (
                                        seafarer: ShipSeafarer
                                    ) => (

                                        <tr
                                            key={
                                                seafarer.userId
                                            }
                                            className="transition-colors hover:bg-gray-50"
                                        >

                                            {/* Seafarer */}

                                            <td className="px-6 py-4">

                                                <div className="flex items-center gap-3">

                                                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#eef2ff] text-sm font-semibold text-[#061b5e]">

                                                        {getInitials(
                                                            seafarer.fullName
                                                        )}

                                                    </div>

                                                    <div>

                                                        <p className="text-sm font-medium text-gray-900">
                                                            {
                                                                seafarer.fullName
                                                            }
                                                        </p>

                                                    </div>

                                                </div>

                                            </td>

                                            {/* Seafarer ID */}

                                            <td className="px-4 py-4 text-sm text-gray-600">
                                                {
                                                    seafarer.seafarerId ||
                                                    "—"
                                                }
                                            </td>

                                            {/* Rank */}

                                            <td className="px-4 py-4 text-sm text-gray-700">
                                                {
                                                    seafarer.rank ||
                                                    "—"
                                                }
                                            </td>

                                            {/* Assigned */}

                                            <td className="px-4 py-4 text-center text-sm font-medium text-gray-900">
                                                {
                                                    seafarer.assigned
                                                }
                                            </td>

                                            {/* Completed */}

                                            <td className="px-4 py-4 text-center text-sm font-medium text-gray-900">
                                                {
                                                    seafarer.completed
                                                }
                                            </td>

                                            {/* Completion */}

                                            <td className="px-4 py-4">

                                                <div className="flex items-center justify-center gap-2">

                                                    <div className="h-1.5 w-16 overflow-hidden rounded-full bg-gray-200">

                                                        <div
                                                            className="h-full rounded-full bg-[#061b5e]"
                                                            style={{
                                                                width: `${Math.min(
                                                                    Math.max(
                                                                        seafarer.completionPercentage ??
                                                                            0,
                                                                        0
                                                                    ),
                                                                    100
                                                                )}%`,
                                                            }}
                                                        />

                                                    </div>

                                                    <span className="min-w-[42px] text-right text-xs font-semibold text-gray-700">

                                                        {
                                                            seafarer.completionPercentage ??
                                                            0
                                                        }
                                                        %

                                                    </span>

                                                </div>

                                            </td>

                                            {/* View */}

                                            <td className="px-6 py-4 text-center">

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleViewSeafarer(
                                                            seafarer.userId
                                                        )
                                                    }
                                                    disabled={
                                                        isModalLoading
                                                    }
                                                    className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium text-[#061b5e] transition hover:bg-[#eef2ff] disabled:cursor-not-allowed disabled:opacity-50"
                                                >

                                                    <Eye
                                                        size={15}
                                                    />

                                                    View

                                                </button>

                                            </td>

                                        </tr>

                                    )
                                )}

                            </tbody>

                        </table>

                    </div>

                    {/* ==================================================
                        EMPTY STATE
                    ================================================== */}

                    {seafarers.length === 0 && (

                        <div className="flex flex-col items-center justify-center px-6 py-16 text-center">

                            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-gray-100">

                                <Users
                                    size={22}
                                    className="text-gray-400"
                                />

                            </div>

                            <h3 className="text-sm font-semibold text-gray-800">
                                No seafarers found
                            </h3>

                            <p className="mt-1 text-xs text-gray-500">
                                There are no seafarers available
                                for this ship.
                            </p>

                        </div>

                    )}

                </div>

            </div>

            {/* ========================================================
                SEAFARER DETAILS MODAL
            ======================================================== */}

            {isModalOpen && (
                <SeafarerTrainingDetailsModal
                    isOpen={isModalOpen}
                    data={selectedSeafarer}
                    onClose={handleCloseModal}
                />
            )}

        </>
    );
}

/* ============================================================
   SUMMARY CARD
   ============================================================ */

interface SummaryCardProps {
    label: string;
    value: number | string;
}

function SummaryCard({
    label,
    value,
}: SummaryCardProps) {
    return (
        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">

            <p className="text-xs font-medium text-gray-500">
                {label}
            </p>

            <p className="mt-2 text-xl font-semibold text-gray-900">
                {value}
            </p>

        </div>
    );
}

/* ============================================================
   INITIALS
   ============================================================ */

function getInitials(name: string) {
    return name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map(
            (part) =>
                part.charAt(0).toUpperCase()
        )
        .join("");
}