import { useState, useEffect, useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
    fetchCrewByShip,
    sendBulkCrewCredentials,
    regenerateUserPassword,
} from "./api";

import CrewEmailCell from "./CrewEmailCell";
import SendBulkCredentialsModal from "./SendBulkCredentialsModal";

import axios from "axios";

interface CrewMembers {
    user_id: string;
    seafarer_id: string;
    full_name: string;
    rank: string;
    trip: string;
    status: string;
    ship_id: string;
    embarkation_date: Date;
    disembarkation_date: Date;
}

// --------------------------------------------------
// Rank Sorting
// --------------------------------------------------

const RANK_PRIORITY: Record<string, number> = {
    MASTER: 1,
    MSTR: 1,

    "CHIEF ENGINEER": 2,
    CENG: 2,
    CHENG: 2,

    "CHIEF OFFICER": 3,
    COFF: 3,

    "SECOND OFFICER": 4,
    "2OFF": 4,
    "2/OFF": 4,

    "THIRD OFFICER": 5,
    "3OFF": 5,
    "3/OFF": 5,

    "DECK CADET": 6,
    TDCK: 6,

    "SECOND ENGINEER": 7,
    "2ENG": 7,

    "THIRD ENGINEER": 8,
    "3ENG": 8,

    "FOURTH ENGINEER": 9,
    "4ENG": 9,

    "ENGINE CADET": 10,
    GENG: 10,

    "ELECTRICAL ENGINEER": 11,
    EE: 11,
    ELEC: 11,

    BOSUN: 13,
    AB: 14,
    OS: 15,

    FITTER: 17,
    OILER: 18,
    WIPER: 19,

    COOK: 22,
    MESS: 24,
};

const getRankPriority = (rank: string) =>
    RANK_PRIORITY[rank?.toUpperCase().trim()] || 99;

// --------------------------------------------------
// Status
// --------------------------------------------------

const getStatusConfig = (rawStatus: string) => {
    const isActive =
        rawStatus?.toLowerCase() === "onboard";

    if (isActive) {
        return {
            label: "Active",
            className:
                "bg-emerald-100 text-emerald-700 border-emerald-200",
            dotColor: "bg-emerald-500",
        };
    }

    return {
        label: "Paused",
        className:
            "bg-amber-100 text-amber-700 border-amber-200",
        dotColor: "bg-amber-500",
    };
};

// --------------------------------------------------
// Component
// --------------------------------------------------

const ViewCrewByShip = () => {
    const navigate = useNavigate();
    const { shipId } = useParams();

    // --------------------------------------------------
    // Crew state
    // --------------------------------------------------

    const [crew, setCrew] = useState<CrewMembers[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    // --------------------------------------------------
    // Bulk selection state
    // --------------------------------------------------

    const [selectedIds, setSelectedIds] =
        useState<string[]>([]);

    const [sendingBulk, setSendingBulk] =
        useState<boolean>(false);

    const [showBulkEmailModal, setShowBulkEmailModal] =
        useState<boolean>(false);

    // --------------------------------------------------
    // Password regeneration
    // --------------------------------------------------

    const [regeneratingId, setRegeneratingId] =
        useState<string | null>(null);

    // --------------------------------------------------
    // Fetch crew
    // --------------------------------------------------

    useEffect(() => {
        const loadData = async () => {
            if (!shipId) return;

            try {
                setLoading(true);
                setError(null);

                const allCrew =
                    await fetchCrewByShip(shipId);

                setCrew(allCrew);

                console.log("All crew are", allCrew);
            } catch (error) {
                console.error(error);
                setError(
                    "Failed to load the crew data"
                );
            } finally {
                setLoading(false);
            }
        };

        loadData();
    }, [shipId]);

    // --------------------------------------------------
    // Sort crew
    // --------------------------------------------------

    const sortedCrew = useMemo(() => {
        return [...crew].sort((a, b) => {
            return (
                getRankPriority(a.rank) -
                getRankPriority(b.rank)
            );
        });
    }, [crew]);

    // --------------------------------------------------
    // Toggle individual selection
    // --------------------------------------------------

    const toggleSelection = (id: string) => {
        setSelectedIds((prev) =>
            prev.includes(id)
                ? prev.filter((item) => item !== id)
                : [...prev, id]
        );
    };

    // --------------------------------------------------
    // Select all
    // --------------------------------------------------

    const handleSelectAll = (
        e: React.ChangeEvent<HTMLInputElement>
    ) => {
        if (e.target.checked) {
            setSelectedIds(
                sortedCrew.map((c) => c.user_id)
            );
        } else {
            setSelectedIds([]);
        }
    };

    // --------------------------------------------------
    // Open bulk email modal
    // --------------------------------------------------

    const handleOpenBulkEmailModal = () => {
        if (selectedIds.length === 0) {
            alert(
                "Please select at least 1 crew member."
            );
            return;
        }

        setShowBulkEmailModal(true);
    };

    // --------------------------------------------------
    // Send credentials to multiple emails
    // --------------------------------------------------

    const handleBulkSend = async (
        emails: string[]
    ) => {
        if (selectedIds.length === 0) {
            alert(
                "Please select at least 1 crew member."
            );
            return;
        }

        if (emails.length === 0) {
            alert(
                "Please add at least one email address."
            );
            return;
        }

        try {
            setSendingBulk(true);

            await sendBulkCrewCredentials(
                selectedIds,
                emails
            );

            alert(
                "Credentials sent successfully!"
            );

            // Clear selected crew
            setSelectedIds([]);

            // Close modal
            setShowBulkEmailModal(false);

        } catch (error: unknown) {

            let errorMessage =
                "An unexpected error occurred";

            if (axios.isAxiosError(error)) {
                errorMessage =
                    error.response?.data?.error ||
                    error.message;
            } else if (
                error instanceof Error
            ) {
                errorMessage = error.message;
            }

            alert(
                `Failed to send: ${errorMessage}`
            );

        } finally {
            setSendingBulk(false);
        }
    };

    // --------------------------------------------------
    // Regenerate password
    // --------------------------------------------------

    const handleRegeneratePassword = async (
        userId: string,
        userName: string
    ) => {
        const confirmed = window.confirm(
            `Are you sure you want to regenerate the password for ${userName}? This will invalidate their current login.`
        );

        if (!confirmed) {
            return;
        }

        try {
            setRegeneratingId(userId);

            await regenerateUserPassword(userId);

            alert(
                `Password regenerated successfully for ${userName}.`
            );

        } catch (error) {

            let errorMessage =
                "Failed to regenerate password";

            if (axios.isAxiosError(error)) {
                errorMessage =
                    error.response?.data?.error ||
                    error.message;
            } else if (
                error instanceof Error
            ) {
                errorMessage = error.message;
            }

            alert(errorMessage);

        } finally {
            setRegeneratingId(null);
        }
    };

    // --------------------------------------------------
    // Selection status
    // --------------------------------------------------

    const isAllSelected =
        sortedCrew.length > 0 &&
        selectedIds.length === sortedCrew.length;

    // --------------------------------------------------
    // Loading
    // --------------------------------------------------

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
            </div>
        );
    }

    // --------------------------------------------------
    // UI
    // --------------------------------------------------

    return (
        <div className="min-h-screen bg-slate-50 p-4 md:p-8">

            <div className="mx-auto max-w-7xl space-y-6">

                {/* ================================================= */}
                {/* Header */}
                {/* ================================================= */}

                <div className="flex items-center justify-between px-8 py-5 rounded-xl shadow-lg bg-white">

                    <div>
                        <h1 className="text-2xl font-bold text-black tracking-tight">
                            Crew List
                        </h1>
                    </div>

                    <button
                        onClick={() =>
                            navigate(-1)
                        }
                        className="
                            bg-slate-100
                            hover:bg-slate-200
                            text-black
                            px-4
                            py-2
                            rounded-lg
                            text-sm
                            font-medium
                            transition-all
                            border
                            border-slate-200
                            flex
                            items-center
                            gap-2
                        "
                    >
                        <span>←</span>
                        Back
                    </button>

                </div>

                {/* ================================================= */}
                {/* Bulk Action Bar */}
                {/* ================================================= */}

                {selectedIds.length > 0 && (
                    <div
                        className="
                            bg-blue-50
                            border
                            border-blue-100
                            p-4
                            rounded-xl
                            flex
                            flex-col
                            sm:flex-row
                            items-center
                            justify-between
                            gap-4
                            animate-fadeIn
                        "
                    >

                        <div className="flex items-center gap-3">

                            <span
                                className="
                                    bg-blue-600
                                    text-white
                                    text-xs
                                    font-bold
                                    px-3
                                    py-1
                                    rounded-full
                                "
                            >
                                {selectedIds.length} Selected
                            </span>

                            <span
                                className="
                                    text-sm
                                    text-blue-900
                                    font-medium
                                "
                            >
                                Send credentials to recipients
                            </span>

                        </div>

                        <button
                            onClick={
                                handleOpenBulkEmailModal
                            }
                            disabled={sendingBulk}
                            className="
                                bg-blue-600
                                hover:bg-blue-700
                                text-white
                                px-5
                                py-2
                                rounded-lg
                                text-sm
                                font-bold
                                shadow-md
                                transition-colors
                                disabled:opacity-50
                                flex
                                items-center
                                gap-2
                            "
                        >

                            <svg
                                className="w-4 h-4"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2v10a2 2 0 002 2z"
                                />
                            </svg>

                            Send Bulk Credentials

                        </button>

                    </div>
                )}

                {/* ================================================= */}
                {/* Error */}
                {/* ================================================= */}

                {error && (
                    <div
                        className="
                            bg-red-50
                            border
                            border-red-200
                            text-red-700
                            px-6
                            py-4
                            rounded-xl
                            flex
                            items-center
                            gap-3
                        "
                    >

                        <svg
                            className="w-5 h-5"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                        >
                            <path
                                fillRule="evenodd"
                                d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                                clipRule="evenodd"
                            />
                        </svg>

                        {error}

                    </div>
                )}

                {/* ================================================= */}
                {/* Crew Table */}
                {/* ================================================= */}

                <div
                    className="
                        bg-white
                        rounded-xl
                        shadow-sm
                        border
                        border-slate-200
                        overflow-hidden
                    "
                >

                    <div className="overflow-x-auto">

                        <table className="w-full text-left border-collapse">

                            {/* Table Header */}

                            <thead>

                                <tr className="bg-blue-600 border-b border-slate-200">

                                    <th
                                        className="
                                            px-4
                                            py-4
                                            w-10
                                            text-center
                                            border-b
                                            border-blue-700
                                            align-middle
                                        "
                                    >
                                        <input
                                            type="checkbox"
                                            className="
                                                w-4
                                                h-4
                                                rounded
                                                border-gray-300
                                                text-blue-600
                                                focus:ring-blue-500
                                                cursor-pointer
                                            "
                                            onChange={
                                                handleSelectAll
                                            }
                                            checked={
                                                isAllSelected
                                            }
                                        />
                                    </th>

                                    {[
                                        "Rank",
                                        "Full Name",
                                        "Seafarer ID",
                                        "Voyages",
                                        "Status",
                                        "Embarkation",
                                        "Disembarkation",
                                        "Credentials",
                                        "Regenerate password",
                                    ].map((h, i) => (
                                        <th
                                            key={i}
                                            className="
                                                px-6
                                                py-4
                                                text-xs
                                                font-bold
                                                text-white
                                                uppercase
                                                tracking-wider
                                                border-b
                                                border-blue-700
                                                text-center
                                                align-middle
                                                whitespace-nowrap
                                            "
                                        >
                                            {h}
                                        </th>
                                    ))}

                                </tr>

                            </thead>

                            {/* Table Body */}

                            <tbody className="divide-y divide-slate-100">

                                {sortedCrew.length > 0 ? (
                                    sortedCrew.map(
                                        (member) => {

                                            const statusConfig =
                                                getStatusConfig(
                                                    member.status
                                                );

                                            const isSelected =
                                                selectedIds.includes(
                                                    member.user_id
                                                );

                                            const isRegenerating =
                                                regeneratingId ===
                                                member.user_id;

                                            return (
                                                <tr
                                                    key={
                                                        member.user_id
                                                    }
                                                    className="
                                                        hover:bg-slate-50
                                                        transition-colors
                                                    "
                                                >

                                                    {/* Checkbox */}

                                                    <td
                                                        className="
                                                            px-4
                                                            py-4
                                                            text-center
                                                            align-middle
                                                        "
                                                    >
                                                        <input
                                                            type="checkbox"
                                                            className="
                                                                w-4
                                                                h-4
                                                                rounded
                                                                border-gray-300
                                                                text-blue-600
                                                                focus:ring-blue-500
                                                                cursor-pointer
                                                            "
                                                            checked={
                                                                isSelected
                                                            }
                                                            onChange={() =>
                                                                toggleSelection(
                                                                    member.user_id
                                                                )
                                                            }
                                                        />
                                                    </td>

                                                    {/* Rank */}

                                                    <td
                                                        className="
                                                            px-6
                                                            py-4
                                                            text-left
                                                            text-sm
                                                            text-slate-700
                                                            font-bold
                                                            text-center
                                                            whitespace-nowrap
                                                        "
                                                    >
                                                        {member.rank ||
                                                            "-"}
                                                    </td>

                                                    {/* Name */}

                                                    <td
                                                        className="
                                                            px-6
                                                            py-4
                                                            align-middle
                                                            text-sm
                                                            text-slate-900
                                                            font-medium
                                                            text-center
                                                            whitespace-nowrap
                                                        "
                                                    >
                                                        {member.full_name ||
                                                            "-"}
                                                    </td>

                                                    {/* Seafarer ID */}

                                                    <td
                                                        className="
                                                            px-6
                                                            py-4
                                                            align-middle
                                                            text-sm
                                                            text-slate-600
                                                            font-mono
                                                            text-center
                                                            whitespace-nowrap
                                                        "
                                                    >
                                                        {member.seafarer_id ||
                                                            "-"}
                                                    </td>

                                                    {/* Voyages */}

                                                    <td
                                                        className="
                                                            px-6
                                                            py-4
                                                            align-middle
                                                            text-sm
                                                            text-slate-700
                                                            text-center
                                                            whitespace-nowrap
                                                        "
                                                    >
                                                        {member.trip ||
                                                            "0"}
                                                    </td>

                                                    {/* Status */}

                                                    <td
                                                        className="
                                                            px-6
                                                            py-4
                                                            align-middle
                                                            text-center
                                                            whitespace-nowrap
                                                        "
                                                    >
                                                        <span
                                                            className={`
                                                                px-3
                                                                py-1
                                                                rounded-full
                                                                text-xs
                                                                font-bold
                                                                uppercase
                                                                tracking-wide
                                                                inline-flex
                                                                items-center
                                                                gap-1.5
                                                                border
                                                                ${statusConfig.className}
                                                            `}
                                                        >
                                                            <span
                                                                className={`
                                                                    w-1.5
                                                                    h-1.5
                                                                    rounded-full
                                                                    ${statusConfig.dotColor}
                                                                `}
                                                            />

                                                            {
                                                                statusConfig.label
                                                            }
                                                        </span>
                                                    </td>

                                                    {/* Embarkation */}

                                                    <td
                                                        className="
                                                            px-6
                                                            py-4
                                                            align-middle
                                                            text-sm
                                                            text-slate-600
                                                            text-center
                                                            whitespace-nowrap
                                                        "
                                                    >
                                                        {member.embarkation_date
                                                            ? new Date(
                                                                member.embarkation_date
                                                            ).toLocaleDateString()
                                                            : "-"}
                                                    </td>

                                                    {/* Disembarkation */}

                                                    <td
                                                        className="
                                                            px-6
                                                            py-4
                                                            align-middle
                                                            text-sm
                                                            text-slate-600
                                                            text-center
                                                            whitespace-nowrap
                                                        "
                                                    >
                                                        {member.disembarkation_date
                                                            ? new Date(
                                                                member.disembarkation_date
                                                            ).toLocaleDateString()
                                                            : "-"}
                                                    </td>

                                                    {/* Credentials */}

                                                    <td
                                                        className="
                                                            px-6
                                                            py-4
                                                            align-middle
                                                            text-center
                                                            whitespace-nowrap
                                                        "
                                                    >
                                                        <div className="flex justify-center">
                                                            <CrewEmailCell
                                                                userId={
                                                                    member.user_id
                                                                }
                                                            />
                                                        </div>
                                                    </td>

                                                    {/* Regenerate */}

                                                    <td
                                                        className="
                                                            px-6
                                                            py-4
                                                            align-middle
                                                            text-center
                                                            whitespace-nowrap
                                                        "
                                                    >
                                                        <button
                                                            onClick={() =>
                                                                handleRegeneratePassword(
                                                                    member.user_id,
                                                                    member.full_name
                                                                )
                                                            }
                                                            disabled={
                                                                isRegenerating
                                                            }
                                                            title="Regenerate Password"
                                                            className="
                                                                text-slate-400
                                                                hover:text-blue-600
                                                                p-2
                                                                rounded-full
                                                                hover:bg-blue-50
                                                                transition-colors
                                                                disabled:opacity-50
                                                            "
                                                        >

                                                            {isRegenerating ? (
                                                                <div
                                                                    className="
                                                                        animate-spin
                                                                        h-5
                                                                        w-5
                                                                        border-2
                                                                        border-blue-600
                                                                        border-t-transparent
                                                                        rounded-full
                                                                    "
                                                                />
                                                            ) : (
                                                                <svg
                                                                    xmlns="http://www.w3.org/2000/svg"
                                                                    fill="none"
                                                                    viewBox="0 0 24 24"
                                                                    strokeWidth={1.5}
                                                                    stroke="currentColor"
                                                                    className="w-5 h-5"
                                                                >
                                                                    <path
                                                                        strokeLinecap="round"
                                                                        strokeLinejoin="round"
                                                                        d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99"
                                                                    />
                                                                </svg>
                                                            )}

                                                        </button>
                                                    </td>

                                                </tr>
                                            );
                                        }
                                    )
                                ) : (
                                    <tr>

                                        <td
                                            colSpan={10}
                                            className="
                                                px-6
                                                py-16
                                                text-center
                                                text-sm
                                                text-slate-500
                                                bg-slate-50/50
                                            "
                                        >
                                            <div
                                                className="
                                                    flex
                                                    flex-col
                                                    items-center
                                                    justify-center
                                                    gap-2
                                                "
                                            >
                                                <span className="text-2xl">
                                                    🚢
                                                </span>

                                                <p>
                                                    No crew members
                                                    currently assigned
                                                    to this ship.
                                                </p>
                                            </div>
                                        </td>

                                    </tr>
                                )}

                            </tbody>

                        </table>

                    </div>

                </div>

            </div>

            {/* ================================================= */}
            {/* Bulk Credentials Modal */}
            {/* ================================================= */}

            <SendBulkCredentialsModal
                isOpen={showBulkEmailModal}
                selectedCount={selectedIds.length}
                sending={sendingBulk}
                onClose={() =>
                    setShowBulkEmailModal(false)
                }
                onSend={handleBulkSend}
            />

        </div>
    );
};

export default ViewCrewByShip;