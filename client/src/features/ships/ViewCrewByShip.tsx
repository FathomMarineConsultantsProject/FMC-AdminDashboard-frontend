import { useState, useEffect, useMemo } from "react";
import type { ChangeEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";

import {
    fetchCrewByShip,
    sendBulkCrewCredentials,
    regenerateUserPassword,
    bulkUpdateUserEmails,
    sendCredentialsIndividually,
} from "./api";

import CrewEmailCell from "./CrewEmailCell";
import SendBulkCredentialsModal from "./SendBulkCredentialsModal";

// ======================================================
// TYPES
// ======================================================

interface CrewMembers {
    user_id: string;
    seafarer_id: string;
    full_name: string;
    rank: string;
    trip: string;
    status: string;
    ship_id: string;
    embarkation_date: Date | string | null;
    disembarkation_date: Date | string | null;
    email: string | null;
}

interface IndividualSendResult {
    user_id: number;
    full_name: string;
    email?: string;
    status: "sent" | "skipped" | "failed";
    reason?: string;
}

interface IndividualSendResponse {
    message: string;
    requested_count: number;
    sent_count: number;
    skipped_count: number;
    failed_count: number;
    results: IndividualSendResult[];
}

// ======================================================
// RANK SORTING
// ======================================================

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

const getRankPriority = (rank?: string) =>
    RANK_PRIORITY[rank?.toUpperCase().trim() || ""] || 99;

// ======================================================
// STATUS
// ======================================================

const getStatusConfig = (rawStatus?: string) => {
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

// ======================================================
// HELPERS
// ======================================================

const formatDate = (value: Date | string | null) => {
    if (!value) return "-";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "-";

    return date.toLocaleDateString();
};

const isValidEmail = (email: string) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

// ======================================================
// COMPONENT
// ======================================================

const ViewCrewByShip = () => {
    const navigate = useNavigate();
    const { shipId } = useParams();

    // ==================================================
    // CREW STATE
    // ==================================================

    const [crew, setCrew] = useState<CrewMembers[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // ==================================================
    // BULK SELECTION STATE
    // ==================================================

    const [selectedIds, setSelectedIds] = useState<string[]>([]);

    const [sendingBulk, setSendingBulk] = useState(false);

    const [showBulkEmailModal, setShowBulkEmailModal] =
        useState(false);

    // ==================================================
    // EMAIL EDITING STATE
    // ==================================================

    const [showEditEmailsModal, setShowEditEmailsModal] =
        useState(false);

    const [emailDrafts, setEmailDrafts] =
        useState<Record<string, string>>({});

    const [savingEmails, setSavingEmails] =
        useState(false);

    const [emailSaveError, setEmailSaveError] =
        useState<string | null>(null);

    // ==================================================
    // INDIVIDUAL CREDENTIAL EMAIL STATE
    // ==================================================

    const [sendingIndividual, setSendingIndividual] =
        useState(false);

    const [individualSendResult, setIndividualSendResult] =
        useState<IndividualSendResponse | null>(null);

    const [showIndividualSendModal, setShowIndividualSendModal] =
        useState(false);

    const [individualSendError, setIndividualSendError] =
        useState<string | null>(null);

    // ==================================================
    // PASSWORD REGENERATION STATE
    // ==================================================

    const [regeneratingId, setRegeneratingId] =
        useState<string | null>(null);

    // ==================================================
    // FETCH CREW
    // ==================================================

    useEffect(() => {
        const loadData = async () => {
            if (!shipId) {
                setLoading(false);
                return;
            }

            try {
                setLoading(true);
                setError(null);

                const allCrew = await fetchCrewByShip(shipId);

                setCrew(allCrew);

                console.log("All crew are", allCrew);
            } catch (error: unknown) {
                console.error("Failed to load crew:", error);

                setError(
                    error instanceof Error
                        ? error.message
                        : "Failed to load the crew data."
                );
            } finally {
                setLoading(false);
            }
        };

        loadData();
    }, [shipId]);

    // ==================================================
    // SORT CREW
    // ==================================================

    const sortedCrew = useMemo(() => {
        return [...crew].sort((a, b) => {
            return (
                getRankPriority(a.rank) -
                getRankPriority(b.rank)
            );
        });
    }, [crew]);

    // ==================================================
    // SELECTION HANDLERS
    // ==================================================

    const toggleSelection = (id: string) => {
        setSelectedIds((prev) => {
            if (prev.includes(id)) {
                return prev.filter((item) => item !== id);
            }

            if (prev.length >= 100) {
                alert("You can select a maximum of 100 crew members.");
                return prev;
            }

            return [...prev, id];
        });

        setIndividualSendResult(null);
    };

    const handleSelectAll = (
        e: ChangeEvent<HTMLInputElement>
    ) => {
        if (e.target.checked) {
            const first100 = sortedCrew
                .slice(0, 100)
                .map((member) => member.user_id);

            setSelectedIds(first100);

            if (sortedCrew.length > 100) {
                alert("Only the first 100 crew members were selected.");
            }
        } else {
            setSelectedIds([]);
        }

        setIndividualSendResult(null);
    };

    const isAllSelected =
        sortedCrew.length > 0 &&
        sortedCrew
            .slice(0, 100)
            .every((member) => selectedIds.includes(member.user_id));

    const selectedCrew = crew.filter((member) =>
        selectedIds.includes(member.user_id)
    );

    // ==================================================
    // EXISTING BULK EMAIL MODAL
    // DO NOT REMOVE THIS FUNCTIONALITY
    // ==================================================

    const handleOpenBulkEmailModal = () => {
        if (selectedIds.length === 0) {
            alert("Please select at least 1 crew member.");
            return;
        }

        setShowBulkEmailModal(true);
    };

    // ==================================================
    // EXISTING BULK CREDENTIAL EMAIL FUNCTION
    // DO NOT CHANGE THE EXISTING WORKFLOW
    // ==================================================

    const handleBulkSend = async (emails: string[]) => {
        if (selectedIds.length === 0) {
            alert("Please select at least 1 crew member.");
            return;
        }

        if (emails.length === 0) {
            alert("Please add at least one email address.");
            return;
        }

        try {
            setSendingBulk(true);

            await sendBulkCrewCredentials(
                selectedIds,
                emails
            );

            alert("Credentials sent successfully!");

            setSelectedIds([]);
            setShowBulkEmailModal(false);

        } catch (error: unknown) {
            let errorMessage =
                "An unexpected error occurred.";

            if (axios.isAxiosError(error)) {
                errorMessage =
                    error.response?.data?.error ||
                    error.message;
            } else if (error instanceof Error) {
                errorMessage = error.message;
            }

            alert(`Failed to send: ${errorMessage}`);

        } finally {
            setSendingBulk(false);
        }
    };

    // ==================================================
    // EDIT EMAILS - OPEN MODAL
    // ==================================================

    const handleOpenEditEmails = () => {
        const initialEmails: Record<string, string> = {};

        crew.forEach((member) => {
            initialEmails[member.user_id] =
                member.email || "";
        });

        setEmailDrafts(initialEmails);
        setEmailSaveError(null);
        setShowEditEmailsModal(true);
    };

    // ==================================================
    // EDIT EMAILS - HANDLE INPUT
    // ==================================================

    const handleEmailChange = (
        userId: string,
        email: string
    ) => {
        setEmailDrafts((prev) => ({
            ...prev,
            [userId]: email,
        }));
    };

    // ==================================================
    // EDIT EMAILS - SAVE
    // ==================================================

    const handleSaveEmails = async () => {
        const updates = crew
            .filter((member) => {
                const oldEmail = (member.email || "")
                    .trim()
                    .toLowerCase();

                const newEmail = (
                    emailDrafts[member.user_id] || ""
                )
                    .trim()
                    .toLowerCase();

                return oldEmail !== newEmail;
            })
            .map((member) => ({
                user_id: Number(member.user_id),
                email:
                    emailDrafts[member.user_id]?.trim() || null,
            }));

        if (updates.length === 0) {
            alert("No email changes to save.");
            return;
        }

        const invalidEmails = updates.filter(
            (item) =>
                item.email && !isValidEmail(item.email)
        );

        if (invalidEmails.length > 0) {
            setEmailSaveError(
                "Please enter valid email addresses."
            );
            return;
        }

        try {
            setSavingEmails(true);
            setEmailSaveError(null);

            await bulkUpdateUserEmails(updates);

            // Update local state after successful backend update.
            setCrew((prev) =>
                prev.map((member) => {
                    const updated = updates.find(
                        (item) =>
                            item.user_id === Number(member.user_id)
                    );

                    return updated
                        ? {
                              ...member,
                              email: updated.email,
                          }
                        : member;
                })
            );

            setShowEditEmailsModal(false);

            alert(
                `${updates.length} email address(es) updated successfully.`
            );

        } catch (error: unknown) {
            console.error("Failed to update emails:", error);

            setEmailSaveError(
                error instanceof Error
                    ? error.message
                    : "Failed to update email addresses."
            );

        } finally {
            setSavingEmails(false);
        }
    };

    // ==================================================
    // INDIVIDUAL CREDENTIAL EMAIL
    // EACH USER RECEIVES ONLY THEIR OWN CREDENTIALS
    // ==================================================

    // Open confirmation modal
    const handleSendIndividualCredentials = () => {
        if (selectedIds.length === 0 || selectedIds.length > 100) {
            return;
        }

        setIndividualSendResult(null);
        setIndividualSendError(null);
        setShowIndividualSendModal(true);
    };

    // Send credentials after confirmation
    const confirmSendIndividualCredentials = async () => {
        try {
            setSendingIndividual(true);
            setIndividualSendResult(null);
            setIndividualSendError(null);

            const response: IndividualSendResponse =
                await sendCredentialsIndividually(
                    selectedIds.map(Number)
                );

            setIndividualSendResult(response);
            setSelectedIds([]);

        } catch (error: unknown) {
            console.error(
                "Individual credential sending failed:",
                error
            );

            setIndividualSendError(
                error instanceof Error
                    ? error.message
                    : "Failed to send individual credentials."
            );

        } finally {
            setSendingIndividual(false);
        }
    };

    // ==================================================
    // EXISTING PASSWORD REGENERATION
    // DO NOT REMOVE
    // ==================================================

    const handleRegeneratePassword = async (
        userId: string,
        userName: string
    ) => {
        const confirmed = window.confirm(
            `Are you sure you want to regenerate the password for ${userName}? This will invalidate their current login.`
        );

        if (!confirmed) return;

        try {
            setRegeneratingId(userId);

            await regenerateUserPassword(userId);

            alert(
                `Password regenerated successfully for ${userName}.`
            );

        } catch (error: unknown) {
            let errorMessage =
                "Failed to regenerate password.";

            if (axios.isAxiosError(error)) {
                errorMessage =
                    error.response?.data?.error ||
                    error.message;
            } else if (error instanceof Error) {
                errorMessage = error.message;
            }

            alert(errorMessage);

        } finally {
            setRegeneratingId(null);
        }
    };

    // ==================================================
    // LOADING
    // ==================================================

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
            </div>
        );
    }

    // ==================================================
    // MAIN UI
    // ==================================================

    return (
        <div className="min-h-screen bg-slate-50 p-4 md:p-8">
            <div className="mx-auto max-w-7xl space-y-6">

                {/* ====================================== */}
                {/* HEADER */}
                {/* ====================================== */}

                <div className="
                    flex flex-col sm:flex-row
                    items-start sm:items-center
                    justify-between
                    gap-4
                    px-6 md:px-8 py-5
                    rounded-xl shadow-lg bg-white
                ">
                    <div>
                        <h1 className="text-2xl font-bold text-black tracking-tight">
                            Crew List
                        </h1>

                        <p className="text-sm text-slate-500 mt-1">
                            Manage crew details and email addresses
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">

                        {/* EDIT EMAILS */}

                        <button
                            onClick={handleOpenEditEmails}
                            disabled={crew.length === 0}
                            className="
                                bg-indigo-600 hover:bg-indigo-700
                                disabled:opacity-50
                                text-white px-4 py-2
                                rounded-lg text-sm font-semibold
                                transition-all
                            "
                        >
                            ✉ Edit Emails
                        </button>

                        {/* BACK */}

                        <button
                            onClick={() => navigate(-1)}
                            className="
                                bg-slate-100 hover:bg-slate-200
                                text-black px-4 py-2
                                rounded-lg text-sm font-medium
                                transition-all border border-slate-200
                            "
                        >
                            ← Back
                        </button>
                    </div>
                </div>

                {/* ====================================== */}
                {/* ERROR */}
                {/* ====================================== */}

                {error && (
                    <div className="
                        bg-red-50 border border-red-200
                        text-red-700 px-6 py-4 rounded-xl
                    ">
                        {error}
                    </div>
                )}

                {/* ====================================== */}
                {/* SELECTED USER ACTION BAR */}
                {/* TWO INDEPENDENT SEND BUTTONS */}
                {/* ====================================== */}

                {selectedIds.length > 0 && (
                    <div className="
                        bg-blue-50 border border-blue-100
                        p-4 rounded-xl
                        flex flex-col xl:flex-row
                        items-start xl:items-center
                        justify-between gap-4
                    ">

                        <div className="flex items-center gap-3">
                            <span className="
                                bg-blue-600 text-white
                                text-xs font-bold
                                px-3 py-1 rounded-full
                            ">
                                {selectedIds.length} Selected
                            </span>

                            <span className="
                                text-sm text-blue-900 font-medium
                            ">
                                Choose how to send credentials
                            </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-3">

                            {/* EXISTING BULK CREDENTIAL BUTTON */}

                            <button
                                onClick={handleOpenBulkEmailModal}
                                disabled={
                                    sendingBulk || sendingIndividual
                                }
                                className="
                                    bg-blue-600 hover:bg-blue-700
                                    disabled:opacity-50
                                    text-white px-5 py-2
                                    rounded-lg text-sm font-bold
                                    shadow-md transition-colors
                                "
                            >
                                {sendingBulk
                                    ? "Sending..."
                                    : "Send Bulk Credentials"}
                            </button>

                            {/* INDIVIDUAL CREDENTIAL BUTTON */}

                            <button
                                onClick={handleSendIndividualCredentials}
                                disabled={
                                    sendingBulk || sendingIndividual
                                }
                                className="
                                    bg-emerald-600 hover:bg-emerald-700
                                    disabled:opacity-50
                                    text-white px-5 py-2
                                    rounded-lg text-sm font-bold
                                    shadow-md transition-colors
                                "
                            >
                                {sendingIndividual
                                    ? "Sending..."
                                    : "Send Individual Credentials"}
                            </button>
                        </div>
                    </div>
                )}

                {/* ====================================== */}
                {/* CREW TABLE */}
                {/* ====================================== */}

                <div className="
                    bg-white rounded-xl shadow-sm
                    border border-slate-200 overflow-hidden
                ">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">

                            {/* TABLE HEADER */}

                            <thead>
                                <tr className="bg-blue-600 border-b border-slate-200">

                                    {/* SELECT ALL */}

                                    <th className="
                                        px-4 py-4 w-10 text-center
                                        border-b border-blue-700
                                    ">
                                        <input
                                            type="checkbox"
                                            checked={isAllSelected}
                                            onChange={handleSelectAll}
                                            className="
                                                w-4 h-4 rounded
                                                border-gray-300
                                                text-blue-600
                                                focus:ring-blue-500
                                                cursor-pointer
                                            "
                                        />
                                    </th>

                                    {[
                                        "Rank",
                                        "Full Name",
                                        "Email",
                                        "Seafarer ID",
                                        "Voyages",
                                        "Status",
                                        "Embarkation",
                                        "Disembarkation",
                                        "Credentials",
                                        "Regenerate Password",
                                    ].map((heading, index) => (
                                        <th
                                            key={index}
                                            className="
                                                px-5 py-4
                                                text-xs font-bold text-white
                                                uppercase tracking-wider
                                                border-b border-blue-700
                                                text-center align-middle
                                                whitespace-nowrap
                                            "
                                        >
                                            {heading}
                                        </th>
                                    ))}
                                </tr>
                            </thead>

                            {/* TABLE BODY */}

                            <tbody className="divide-y divide-slate-100">
                                {sortedCrew.length > 0 ? (
                                    sortedCrew.map((member) => {
                                        const statusConfig =
                                            getStatusConfig(member.status);

                                        const isSelected =
                                            selectedIds.includes(
                                                member.user_id
                                            );

                                        const isRegenerating =
                                            regeneratingId ===
                                            member.user_id;

                                        return (
                                            <tr
                                                key={member.user_id}
                                                className="
                                                    hover:bg-slate-50
                                                    transition-colors
                                                "
                                            >

                                                {/* SELECT CHECKBOX */}

                                                <td className="
                                                    px-4 py-4 text-center
                                                    align-middle
                                                ">
                                                    <input
                                                        type="checkbox"
                                                        checked={isSelected}
                                                        onChange={() =>
                                                            toggleSelection(
                                                                member.user_id
                                                            )
                                                        }
                                                        className="
                                                            w-4 h-4 rounded
                                                            border-gray-300
                                                            text-blue-600
                                                            focus:ring-blue-500
                                                            cursor-pointer
                                                        "
                                                    />
                                                </td>

                                                {/* RANK */}

                                                <td className="
                                                    px-5 py-4
                                                    text-sm font-bold
                                                    text-slate-700
                                                    text-center whitespace-nowrap
                                                ">
                                                    {member.rank || "-"}
                                                </td>

                                                {/* FULL NAME */}

                                                <td className="
                                                    px-5 py-4
                                                    text-sm font-medium
                                                    text-slate-900
                                                    text-center whitespace-nowrap
                                                ">
                                                    {member.full_name || "-"}
                                                </td>

                                                {/* EMAIL */}

                                                <td className="
                                                    px-5 py-4
                                                    text-sm text-slate-600
                                                    text-center whitespace-nowrap
                                                ">
                                                    {member.email ? (
                                                        member.email
                                                    ) : (
                                                        <span className="
                                                            text-amber-600 italic
                                                        ">
                                                            Not added
                                                        </span>
                                                    )}
                                                </td>

                                                {/* SEAFARER ID */}

                                                <td className="
                                                    px-5 py-4
                                                    text-sm text-slate-600
                                                    font-mono text-center
                                                    whitespace-nowrap
                                                ">
                                                    {member.seafarer_id || "-"}
                                                </td>

                                                {/* VOYAGES */}

                                                <td className="
                                                    px-5 py-4
                                                    text-sm text-slate-700
                                                    text-center whitespace-nowrap
                                                ">
                                                    {member.trip || "0"}
                                                </td>

                                                {/* STATUS */}

                                                <td className="
                                                    px-5 py-4
                                                    text-center whitespace-nowrap
                                                ">
                                                    <span className={`
                                                        px-3 py-1
                                                        rounded-full
                                                        text-xs font-bold
                                                        uppercase tracking-wide
                                                        inline-flex items-center
                                                        gap-1.5 border
                                                        ${statusConfig.className}
                                                    `}>
                                                        <span className={`
                                                            w-1.5 h-1.5
                                                            rounded-full
                                                            ${statusConfig.dotColor}
                                                        `} />

                                                        {statusConfig.label}
                                                    </span>
                                                </td>

                                                {/* EMBARKATION */}

                                                <td className="
                                                    px-5 py-4
                                                    text-sm text-slate-600
                                                    text-center whitespace-nowrap
                                                ">
                                                    {formatDate(
                                                        member.embarkation_date
                                                    )}
                                                </td>

                                                {/* DISEMBARKATION */}

                                                <td className="
                                                    px-5 py-4
                                                    text-sm text-slate-600
                                                    text-center whitespace-nowrap
                                                ">
                                                    {formatDate(
                                                        member.disembarkation_date
                                                    )}
                                                </td>

                                                {/* EXISTING CREDENTIAL COMPONENT */}

                                                <td className="
                                                    px-5 py-4
                                                    align-middle text-center
                                                    whitespace-nowrap
                                                ">
                                                    <div className="
                                                        flex justify-center
                                                    ">
                                                        <CrewEmailCell
                                                            userId={member.user_id}
                                                        />
                                                    </div>
                                                </td>

                                                {/* EXISTING REGENERATE PASSWORD */}

                                                <td className="
                                                    px-5 py-4
                                                    text-center whitespace-nowrap
                                                ">
                                                    <button
                                                        onClick={() =>
                                                            handleRegeneratePassword(
                                                                member.user_id,
                                                                member.full_name
                                                            )
                                                        }
                                                        disabled={isRegenerating}
                                                        title="Regenerate Password"
                                                        className="
                                                            text-slate-400
                                                            hover:text-blue-600
                                                            p-2 rounded-full
                                                            hover:bg-blue-50
                                                            transition-colors
                                                            disabled:opacity-50
                                                        "
                                                    >
                                                        {isRegenerating ? (
                                                            <div className="
                                                                animate-spin
                                                                h-5 w-5
                                                                border-2
                                                                border-blue-600
                                                                border-t-transparent
                                                                rounded-full
                                                            " />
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
                                                                    d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0013.803-3.7l3.181 3.182m0-4.991v4.99"
                                                                />
                                                            </svg>
                                                        )}
                                                    </button>
                                                </td>
                                            </tr>
                                        );
                                    })
                                ) : (
                                    <tr>
                                        <td
                                            colSpan={11}
                                            className="
                                                px-6 py-16
                                                text-center text-sm
                                                text-slate-500
                                                bg-slate-50/50
                                            "
                                        >
                                            <div className="
                                                flex flex-col items-center
                                                justify-center gap-2
                                            ">
                                                <span className="text-2xl">
                                                    🚢
                                                </span>

                                                <p>
                                                    No crew members currently
                                                    assigned to this ship.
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

            {/* ========================================== */}
            {/* EXISTING BULK CREDENTIAL MODAL */}
            {/* KEEP THIS FUNCTIONALITY */}
            {/* ========================================== */}

            <SendBulkCredentialsModal
                isOpen={showBulkEmailModal}
                selectedCount={selectedIds.length}
                sending={sendingBulk}
                onClose={() => setShowBulkEmailModal(false)}
                onSend={handleBulkSend}
            />

            {/* ========================================== */}
            {/* INDIVIDUAL CREDENTIAL EMAIL MODAL */}
            {/* ========================================== */}

            {showIndividualSendModal && (
                <div
                    className="
                        fixed inset-0 z-[100]
                        bg-slate-900/60 backdrop-blur-sm
                        flex items-center justify-center
                        p-4
                    "
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="individual-send-title"
                        className="
                            bg-white w-full max-w-2xl
                            rounded-2xl shadow-2xl overflow-hidden
                            max-h-[90vh] flex flex-col
                        "
                    >

                        {/* HEADER */}

                        <div className="
                            px-6 py-5 border-b
                            flex items-center justify-between gap-3
                        ">
                            <div>
                                <h2
                                    id="individual-send-title"
                                    className="text-xl font-bold text-slate-900"
                                >
                                    {individualSendResult
                                        ? "Credential Emails Processed"
                                        : individualSendError
                                            ? "Unable to Send Credentials"
                                            : "Confirm Credential Emails"}
                                </h2>

                                <p className="text-sm text-slate-500 mt-1">
                                    {individualSendResult
                                        ? "The email request has been processed."
                                        : "Review the selected crew members before sending."}
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => {
                                    if (sendingIndividual) return;

                                    setShowIndividualSendModal(false);
                                    setIndividualSendResult(null);
                                    setIndividualSendError(null);
                                }}
                                disabled={sendingIndividual}
                                aria-label="Close modal"
                                className="
                                    text-2xl text-slate-400
                                    hover:text-slate-700
                                    disabled:opacity-40
                                "
                            >
                                &times;
                            </button>
                        </div>

                        {/* BODY */}

                        <div className="p-6 overflow-y-auto space-y-5">

                            {/* SELECTED CREW CONFIRMATION */}

                            {!individualSendResult && !individualSendError && (
                                <>
                                    <div className="
                                        bg-emerald-50 border border-emerald-200
                                        rounded-xl p-4
                                    ">
                                        <p className="text-sm font-semibold text-emerald-800">
                                            {selectedCrew.length} crew member(s) selected
                                        </p>

                                        <p className="text-sm text-emerald-700 mt-1">
                                            Each crew member will receive a separate email containing only their own login credentials at their registered email address.
                                        </p>
                                    </div>

                                    <div>
                                        <h3 className="
                                            text-sm font-bold text-slate-800 mb-3
                                        ">
                                            Recipients
                                        </h3>

                                        <div className="
                                            border border-slate-200 rounded-xl
                                            divide-y max-h-64 overflow-y-auto
                                        ">
                                            {selectedCrew.map((member) => (
                                                <div
                                                    key={member.user_id}
                                                    className="
                                                        px-4 py-3
                                                        flex items-center justify-between
                                                        gap-3
                                                    "
                                                >
                                                    <div className="min-w-0">
                                                        <p className="
                                                            font-semibold text-sm text-slate-800
                                                        ">
                                                            {member.full_name}
                                                        </p>

                                                        <p className="text-xs text-slate-500 mt-1">
                                                            {member.rank || "Crew"}
                                                        </p>
                                                    </div>

                                                    <p className="
                                                        text-sm text-slate-600
                                                        text-right break-all
                                                    ">
                                                        {member.email || "No registered email"}
                                                    </p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </>
                            )}

                            {/* SENDING STATE */}

                            {sendingIndividual && (
                                <div className="
                                    flex items-center gap-3
                                    text-sm text-slate-600
                                    bg-slate-50 rounded-lg p-4
                                ">
                                    <span className="
                                        h-5 w-5 rounded-full border-2
                                        border-emerald-600 border-t-transparent
                                        animate-spin
                                    " />

                                    Sending individual credential emails...
                                </div>
                            )}

                            {/* ERROR MESSAGE */}

                            {individualSendError && (
                                <div className="
                                    bg-red-50 border border-red-200
                                    rounded-xl p-4
                                ">
                                    <p className="font-semibold text-red-800">
                                        The credential emails could not be processed.
                                    </p>

                                    <p className="text-sm text-red-700 mt-1">
                                        {individualSendError}
                                    </p>
                                </div>
                            )}

                            {/* SIMPLE SUCCESS MESSAGE */}

                            {individualSendResult && (
                                <div className="
                                    bg-emerald-50 border border-emerald-200
                                    rounded-xl p-5
                                ">
                                    <p className="font-semibold text-emerald-800">
                                        Credential email processing completed.
                                    </p>

                                    <p className="text-sm text-emerald-700 mt-1">
                                        {individualSendResult.message || "The email request has been processed."}
                                    </p>
                                </div>
                            )}
                        </div>

                        {/* FOOTER */}

                        <div className="
                            px-6 py-4 border-t bg-slate-50
                            flex justify-end gap-3
                        ">

                            {/* CONFIRMATION BUTTONS */}

                            {!individualSendResult && !individualSendError && (
                                <>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setShowIndividualSendModal(false)
                                        }
                                        disabled={sendingIndividual}
                                        className="
                                            px-5 py-2 rounded-lg text-sm font-semibold
                                            bg-white border border-slate-300
                                            text-slate-700 hover:bg-slate-100
                                            disabled:opacity-50
                                        "
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        type="button"
                                        onClick={confirmSendIndividualCredentials}
                                        disabled={
                                            sendingIndividual ||
                                            selectedCrew.length === 0
                                        }
                                        className="
                                            px-5 py-2 rounded-lg text-sm font-semibold
                                            bg-emerald-600 hover:bg-emerald-700
                                            text-white disabled:opacity-50
                                        "
                                    >
                                        {sendingIndividual
                                            ? "Sending..."
                                            : `Send ${selectedCrew.length} Emails`}
                                    </button>
                                </>
                            )}

                            {/* ERROR ACTIONS */}

                            {individualSendError && (
                                <>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setShowIndividualSendModal(false);
                                            setIndividualSendError(null);
                                        }}
                                        disabled={sendingIndividual}
                                        className="
                                            px-5 py-2 rounded-lg text-sm font-semibold
                                            border border-slate-300 text-slate-700
                                            disabled:opacity-50
                                        "
                                    >
                                        Close
                                    </button>

                                    <button
                                        type="button"
                                        onClick={confirmSendIndividualCredentials}
                                        disabled={sendingIndividual}
                                        className="
                                            px-5 py-2 rounded-lg text-sm font-semibold
                                            bg-emerald-600 hover:bg-emerald-700
                                            text-white disabled:opacity-50
                                        "
                                    >
                                        {sendingIndividual ? "Sending..." : "Retry"}
                                    </button>
                                </>
                            )}

                            {/* SUCCESS ACTION */}

                            {individualSendResult && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowIndividualSendModal(false);
                                        setIndividualSendResult(null);
                                        setIndividualSendError(null);
                                    }}
                                    className="
                                        px-6 py-2 rounded-lg text-sm font-semibold
                                        bg-slate-800 hover:bg-slate-900 text-white
                                    "
                                >
                                    Done
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* ========================================== */}
            {/* EDIT CREW EMAILS MODAL */}
            {/* ========================================== */}

            {showEditEmailsModal && (
                <div className="
                    fixed inset-0 z-50
                    bg-black/50
                    flex items-center justify-center
                    p-4
                ">
                    <div className="
                        bg-white w-full max-w-3xl
                        rounded-2xl shadow-2xl
                        max-h-[90vh]
                        flex flex-col
                    ">

                        {/* MODAL HEADER */}

                        <div className="
                            px-6 py-5 border-b
                            flex items-center justify-between gap-3
                        ">
                            <div>
                                <h2 className="
                                    text-xl font-bold text-slate-900
                                ">
                                    Manage Crew Emails
                                </h2>

                                <p className="
                                    text-sm text-slate-500 mt-1
                                ">
                                    Add or update email addresses for crew members.
                                </p>
                            </div>

                            <button
                                onClick={() =>
                                    setShowEditEmailsModal(false)
                                }
                                disabled={savingEmails}
                                className="
                                    text-2xl text-slate-400
                                    hover:text-slate-700
                                "
                            >
                                ×
                            </button>
                        </div>

                        {/* MODAL BODY */}

                        <div className="
                            px-5 sm:px-6 py-4
                            overflow-y-auto flex-1
                        ">
                            <div className="
                                grid grid-cols-12 gap-3
                                px-3 py-3
                                bg-slate-100 rounded-lg
                                text-xs font-bold uppercase
                                text-slate-600 mb-3
                            ">
                                <div className="col-span-5">
                                    Crew Member
                                </div>

                                <div className="col-span-7">
                                    Email Address
                                </div>
                            </div>

                            <div className="space-y-3">
                                {sortedCrew.map((member) => (
                                    <div
                                        key={member.user_id}
                                        className="
                                            grid grid-cols-12 gap-3
                                            items-center
                                            border border-slate-200
                                            rounded-lg p-3
                                            hover:bg-slate-50
                                        "
                                    >
                                        <div className="
                                            col-span-5 min-w-0
                                        ">
                                            <p className="
                                                font-semibold text-sm
                                                text-slate-900 truncate
                                            ">
                                                {member.full_name}
                                            </p>

                                            <p className="
                                                text-xs text-slate-500 mt-1
                                            ">
                                                {member.rank || "-"}
                                            </p>
                                        </div>

                                        <div className="col-span-7">
                                            <input
                                                type="email"
                                                value={
                                                    emailDrafts[member.user_id] ?? ""
                                                }
                                                onChange={(e) =>
                                                    handleEmailChange(
                                                        member.user_id,
                                                        e.target.value
                                                    )
                                                }
                                                disabled={savingEmails}
                                                placeholder="Enter email address"
                                                className="
                                                    w-full px-3 py-2
                                                    text-sm
                                                    border border-slate-300
                                                    rounded-lg outline-none
                                                    focus:ring-2
                                                    focus:ring-blue-500
                                                    focus:border-blue-500
                                                    disabled:bg-slate-100
                                                "
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {emailSaveError && (
                                <div className="
                                    mt-4 p-3
                                    bg-red-50 border border-red-200
                                    rounded-lg text-sm text-red-700
                                ">
                                    {emailSaveError}
                                </div>
                            )}
                        </div>

                        {/* MODAL FOOTER */}

                        <div className="
                            px-5 sm:px-6 py-4
                            border-t
                            flex flex-col sm:flex-row
                            items-center justify-between gap-3
                        ">
                            <p className="text-xs text-slate-500">
                                {crew.length} crew members
                            </p>

                            <div className="flex items-center gap-3">
                                <button
                                    onClick={() =>
                                        setShowEditEmailsModal(false)
                                    }
                                    disabled={savingEmails}
                                    className="
                                        px-4 py-2
                                        bg-slate-100 hover:bg-slate-200
                                        text-slate-700 rounded-lg
                                        text-sm font-semibold
                                        disabled:opacity-50
                                    "
                                >
                                    Cancel
                                </button>

                                <button
                                    onClick={handleSaveEmails}
                                    disabled={savingEmails}
                                    className="
                                        px-5 py-2
                                        bg-blue-600 hover:bg-blue-700
                                        text-white rounded-lg
                                        text-sm font-semibold
                                        disabled:opacity-50
                                    "
                                >
                                    {savingEmails
                                        ? "Saving..."
                                        : "Save Changes"}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

// ======================================================
// EXPORTS
// ======================================================

// Default export supports:
// import ViewCrewByShip from "./ViewCrewByShip";

export default ViewCrewByShip;

// Named export also supports:
// import { ViewCrewByShip } from "./ViewCrewByShip";

export { ViewCrewByShip };