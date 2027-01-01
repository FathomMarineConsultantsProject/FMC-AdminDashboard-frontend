import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { RefreshCw, X } from "lucide-react";

import {
    getDashboardSubscriptionRequests,
    approveDashboardSubscriptionRequest,
    declineDashboardSubscriptionRequest,
} from "./api";

import type {
    DashboardSubscriptionData,
    DashboardSubscriptionRequest,
} from "./api";

interface SubscriptionRequestsProps {
    subscriptionPath: string;
}

type ModalType = "approve" | "decline";

const formatDate = (value?: string | null) => {
    if (!value) return "—";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "—";
    }

    return date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "Asia/Kolkata",
    });
};

export default function SubscriptionRequests({
    subscriptionPath,
}: SubscriptionRequestsProps) {
    const navigate = useNavigate();

    const [data, setData] =
        useState<DashboardSubscriptionData | null>(null);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");

    const [selectedRequest, setSelectedRequest] =
        useState<DashboardSubscriptionRequest | null>(null);

    const [modalType, setModalType] =
        useState<ModalType>("approve");

    const [startDate, setStartDate] = useState("");

    const [endDate, setEndDate] = useState("");

    const [notes, setNotes] = useState("");

    const [submitting, setSubmitting] = useState(false);

    const [actionError, setActionError] = useState("");

    // ========================================================
    // FETCH DATA
    // ========================================================

    const fetchData = useCallback(
        async (signal?: AbortSignal) => {
            try {
                setLoading(true);
                setError("");

                const response =
                    await getDashboardSubscriptionRequests(signal);

                if (!signal?.aborted) {
                    setData(response);
                }
            } catch (err) {
                if (!signal?.aborted) {
                    console.error(
                        "Error fetching subscription requests:",
                        err
                    );

                    setError(
                        "Unable to load subscription requests."
                    );
                }
            } finally {
                if (!signal?.aborted) {
                    setLoading(false);
                }
            }
        },
        []
    );

    useEffect(() => {
        const controller = new AbortController();

        void fetchData(controller.signal);

        return () => controller.abort();
    }, [fetchData]);

    // ========================================================
    // OPEN MODAL
    // ========================================================

    const openModal = (
        request: DashboardSubscriptionRequest,
        type: ModalType
    ) => {
        setSelectedRequest(request);
        setModalType(type);
        setStartDate("");
        setEndDate("");
        setNotes("");
        setActionError("");
    };

    const closeModal = () => {
        if (submitting) return;

        setSelectedRequest(null);
        setActionError("");
    };

    // ========================================================
    // APPROVE OR DECLINE
    // ========================================================

    const handleSubmit = async () => {
        if (!selectedRequest || submitting) return;

        if (modalType === "approve") {
            if (!startDate || !endDate) {
                setActionError(
                    "Start date and end date are required."
                );

                return;
            }

            if (endDate < startDate) {
                setActionError(
                    "End date cannot be before the start date."
                );

                return;
            }
        }

        try {
            setSubmitting(true);
            setActionError("");

            if (modalType === "approve") {
                await approveDashboardSubscriptionRequest(
                    selectedRequest.request_id,
                    {
                        startDate,
                        endDate,
                        adminNotes: notes.trim() || undefined,
                    }
                );
            } else {
                await declineDashboardSubscriptionRequest(
                    selectedRequest.request_id,
                    notes.trim() || undefined
                );
            }

            setSelectedRequest(null);

            await fetchData();
        } catch (err) {
            console.error(
                "Subscription request action failed:",
                err
            );

            setActionError(
                "Unable to process the subscription request."
            );
        } finally {
            setSubmitting(false);
        }
    };

    const requests = data?.pending_requests ?? [];

    const subscriptions = data?.recent_subscriptions ?? [];

    return (
        <>
            <section
                className="
                    w-full
                    min-w-0
                    rounded-[6px]
                    border border-[#D9D9D9]
                    bg-white
                    p-5 sm:p-6
                "
            >
                {/* Header */}

                <div
                    className="
                        flex items-center
                        gap-3
                        mb-4
                    "
                >
                    <h2
                        className="
                            text-[20px]
                            font-semibold
                            text-black
                            leading-[1.4]
                            tracking-[0.3px]
                        "
                    >
                        Subscription requests
                    </h2>

                    {data && !error && (
                        <span
                            className="
                                inline-flex
                                items-center
                                justify-center
                                min-w-[30px]
                                h-[26px]
                                rounded-[3px]
                                bg-[#E7ECE9]
                                px-2
                                text-[15px]
                                font-medium
                                text-[#143D42]
                            "
                        >
                            {data.pending_count}
                        </span>
                    )}
                </div>

                {/* Loading State */}

                {loading && !data && (
                    <div className="animate-pulse space-y-4">
                        <div
                            className="
                                h-4 w-1/2
                                bg-gray-200 rounded
                            "
                        />

                        <div
                            className="
                                h-3 w-4/5
                                bg-gray-100 rounded
                            "
                        />

                        <div className="flex gap-2">
                            <div
                                className="
                                    flex-1 h-[48px]
                                    bg-gray-200
                                    rounded-[4px]
                                "
                            />

                            <div
                                className="
                                    w-[90px] h-[48px]
                                    bg-gray-100
                                    rounded-[4px]
                                "
                            />
                        </div>
                    </div>
                )}

                {/* Error State */}

                {error && (
                    <div
                        className="
                            flex items-center
                            justify-between
                            gap-3 py-3
                            text-[14px]
                            text-[#8B2525]
                        "
                    >
                        <p>{error}</p>

                        <button
                            type="button"
                            onClick={() => void fetchData()}
                            disabled={loading}
                            className="
                                flex items-center gap-1
                                font-medium
                                cursor-pointer
                                disabled:opacity-50
                            "
                        >
                            <RefreshCw size={14} />

                            Retry
                        </button>
                    </div>
                )}

                {/* Pending Subscription Requests */}

                {data && !error && (
                    <>
                        {requests.length === 0 && (
                            <p
                                className="
                                    py-3
                                    text-[15px]
                                    text-[#555555]
                                "
                            >
                                No pending subscription requests.
                            </p>
                        )}

                        <div
                            className="
                                max-h-[320px]
                                overflow-y-auto
                            "
                        >
                            {requests.map((request) => (
                                <div
                                    key={request.request_id}
                                    className="
                                        bg-white
                                        border-b border-[#D9D9D9]
                                        py-4
                                        first:pt-0
                                    "
                                >
                                    {/* Company Name */}

                                    <h3
                                        className="
                                            text-[17px]
                                            font-medium
                                            text-black
                                            leading-[1.5]
                                            tracking-[0.2px]
                                            break-words
                                        "
                                    >
                                        {request.company_name ||
                                            "Unknown company"}
                                    </h3>

                                    {/* Request Date */}

                                    <p
                                        className="
                                            mt-1
                                            text-[15px]
                                            font-normal
                                            text-[#555555]
                                            leading-[1.5]
                                            tracking-[0.2px]
                                        "
                                    >
                                        Requested{" "}

                                        {formatDate(
                                            request.requested_at
                                        )}

                                        {", waiting "}

                                        {request.waiting_days}{" "}

                                        {request.waiting_days === 1
                                            ? "day"
                                            : "days"}
                                    </p>

                                    {/* Action Buttons */}

                                    <div
                                        className="
                                            flex flex-wrap
                                            items-center
                                            gap-2.5
                                            mt-3
                                        "
                                    >
                                        {/* Approve */}

                                        <button
                                            type="button"
                                            onClick={() =>
                                                openModal(
                                                    request,
                                                    "approve"
                                                )
                                            }
                                            disabled={
                                                loading || submitting
                                            }
                                            className="
                                                flex-1
                                                min-w-[100px]
                                                min-h-[48px]
                                                rounded-[4px]
                                                bg-[#143D42]
                                                hover:bg-[#20565D]
                                                px-4 py-2.5
                                                text-[15px]
                                                font-semibold
                                                text-white
                                                tracking-[0.2px]
                                                cursor-pointer
                                                transition-colors
                                                duration-150
                                                disabled:opacity-50
                                                disabled:cursor-not-allowed
                                            "
                                        >
                                            Approve
                                        </button>

                                        {/* Decline */}

                                        <button
                                            type="button"
                                            onClick={() =>
                                                openModal(
                                                    request,
                                                    "decline"
                                                )
                                            }
                                            disabled={
                                                loading || submitting
                                            }
                                            className="
                                                shrink-0
                                                min-w-[88px]
                                                min-h-[48px]
                                                rounded-[4px]
                                                border border-[#B8B8B8]
                                                bg-white
                                                px-4 py-2.5
                                                text-[15px]
                                                font-medium
                                                text-black
                                                tracking-[0.2px]
                                                hover:bg-[#E5F3FC]
                                                hover:border-[#87BCE0]
                                                cursor-pointer
                                                transition-colors
                                                duration-150
                                                disabled:opacity-50
                                                disabled:cursor-not-allowed
                                            "
                                        >
                                            Decline
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Active and Expired Subscriptions */}

                        <div>
                            {subscriptions.map((subscription) => (
                                <div
                                    key={subscription.subscription_id}
                                    className="
                                        flex items-center
                                        justify-between
                                        gap-3
                                        border-b border-[#D9D9D9]
                                        py-3.5
                                        bg-white
                                    "
                                >
                                    <div className="min-w-0">
                                        {/* Company Name */}

                                        <h3
                                            className="
                                                text-[16px]
                                                font-medium
                                                text-black
                                                leading-[1.5]
                                                tracking-[0.2px]
                                                break-words
                                            "
                                        >
                                            {subscription.company_name ||
                                                "Unknown company"}
                                        </h3>

                                        {/* Subscription Date */}

                                        <p
                                            className="
                                                mt-1
                                                text-[15px]
                                                font-normal
                                                text-[#555555]
                                                tracking-[0.2px]
                                                leading-[1.4]
                                            "
                                        >
                                            {subscription.status ===
                                            "active"
                                                ? "Until "
                                                : "Ended "}

                                            {formatDate(
                                                subscription.end_date
                                            )}
                                        </p>
                                    </div>

                                    {/* Subscription Status */}

                                    <span
                                        className={`
                                            shrink-0
                                            inline-flex
                                            items-center
                                            justify-center
                                            min-w-[62px]
                                            rounded-[3px]
                                            px-3 py-1
                                            text-[13px]
                                            font-medium
                                            tracking-[0.2px]
                                            ${
                                                subscription.status ===
                                                "active"
                                                    ? "bg-[#E0EBE3] text-[#276749]"
                                                    : "bg-[#F5E2DD] text-[#8B3028]"
                                            }
                                        `}
                                    >
                                        {subscription.status ===
                                        "active"
                                            ? "Active"
                                            : "Ended"}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </>
                )}

                {/* All Subscriptions Link */}

                <div className="pt-5 pb-1">
                    <button
                        type="button"
                        onClick={() => navigate(subscriptionPath)}
                        className="
                            text-[16px]
                            font-medium
                            text-[#205C58]
                            tracking-[0.3px]
                            cursor-pointer
                            hover:underline
                            underline-offset-4
                        "
                    >
                        All subscriptions
                    </button>
                </div>
            </section>

            {/* Approval / Rejection Modal */}

            {selectedRequest && (
                <div
                    className="
                        fixed inset-0 z-50
                        flex items-center
                        justify-center
                        bg-black/40
                        p-4
                    "
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="subscription-modal-title"
                        className="
                            w-full max-w-md
                            rounded-[6px]
                            bg-white
                            shadow-xl
                            border border-[#D9D9D9]
                            p-6
                            max-h-[90vh]
                            overflow-y-auto
                        "
                    >
                        {/* Modal Header */}

                        <div
                            className="
                                flex items-start
                                justify-between
                                gap-3 mb-5
                            "
                        >
                            <div>
                                <h2
                                    id="subscription-modal-title"
                                    className="
                                        text-[20px]
                                        font-semibold
                                        text-black
                                    "
                                >
                                    {modalType === "approve"
                                        ? "Approve subscription"
                                        : "Decline subscription"}
                                </h2>

                                <p
                                    className="
                                        text-[15px]
                                        text-[#555555]
                                        mt-1
                                    "
                                >
                                    {selectedRequest.company_name}
                                </p>
                            </div>

                            <button
                                type="button"
                                aria-label="Close"
                                onClick={closeModal}
                                disabled={submitting}
                                className="
                                    cursor-pointer
                                    text-black
                                    disabled:opacity-50
                                "
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {/* Modal Form */}

                        <form
                            onSubmit={(event) => {
                                event.preventDefault();

                                void handleSubmit();
                            }}
                            className="space-y-4"
                        >
                            {modalType === "approve" ? (
                                <>
                                    {/* Start Date */}

                                    <div>
                                        <label
                                            htmlFor="subscription-start-date"
                                            className="
                                                block
                                                text-[15px]
                                                font-medium
                                                text-black
                                                mb-2
                                            "
                                        >
                                            Start date
                                        </label>

                                        <input
                                            id="subscription-start-date"
                                            type="date"
                                            required
                                            value={startDate}
                                            disabled={submitting}
                                            onChange={(event) =>
                                                setStartDate(
                                                    event.target.value
                                                )
                                            }
                                            className="
                                                w-full
                                                rounded-[4px]
                                                border border-[#B8B8B8]
                                                bg-white
                                                px-3 py-2.5
                                                text-[15px]
                                                text-black
                                            "
                                        />
                                    </div>

                                    {/* End Date */}

                                    <div>
                                        <label
                                            htmlFor="subscription-end-date"
                                            className="
                                                block
                                                text-[15px]
                                                font-medium
                                                text-black
                                                mb-2
                                            "
                                        >
                                            End date
                                        </label>

                                        <input
                                            id="subscription-end-date"
                                            type="date"
                                            required
                                            min={startDate || undefined}
                                            value={endDate}
                                            disabled={submitting}
                                            onChange={(event) =>
                                                setEndDate(
                                                    event.target.value
                                                )
                                            }
                                            className="
                                                w-full
                                                rounded-[4px]
                                                border border-[#B8B8B8]
                                                bg-white
                                                px-3 py-2.5
                                                text-[15px]
                                                text-black
                                            "
                                        />
                                    </div>
                                </>
                            ) : (
                                <p
                                    className="
                                        text-[15px]
                                        text-black
                                        leading-relaxed
                                    "
                                >
                                    Are you sure you want to decline
                                    this subscription request?
                                </p>
                            )}

                            {/* Notes */}

                            <div>
                                <label
                                    htmlFor="subscription-notes"
                                    className="
                                        block
                                        text-[15px]
                                        font-medium
                                        text-black
                                        mb-2
                                    "
                                >
                                    Notes (optional)
                                </label>

                                <textarea
                                    id="subscription-notes"
                                    rows={3}
                                    value={notes}
                                    disabled={submitting}
                                    onChange={(event) =>
                                        setNotes(event.target.value)
                                    }
                                    className="
                                        w-full
                                        rounded-[4px]
                                        border border-[#B8B8B8]
                                        bg-white
                                        px-3 py-2.5
                                        text-[15px]
                                        text-black
                                        resize-none
                                    "
                                />
                            </div>

                            {/* Action Error */}

                            {actionError && (
                                <p
                                    role="alert"
                                    className="
                                        rounded-[4px]
                                        bg-[#F5E2DD]
                                        p-3
                                        text-[14px]
                                        text-[#8B3028]
                                    "
                                >
                                    {actionError}
                                </p>
                            )}

                            {/* Modal Footer */}

                            <div
                                className="
                                    flex justify-end
                                    gap-3 pt-2
                                "
                            >
                                <button
                                    type="button"
                                    onClick={closeModal}
                                    disabled={submitting}
                                    className="
                                        rounded-[4px]
                                        border border-[#B8B8B8]
                                        bg-white
                                        px-5 py-2.5
                                        min-h-[44px]
                                        text-[15px]
                                        font-medium
                                        text-black
                                        cursor-pointer
                                        hover:bg-[#E5F3FC]
                                        transition-colors
                                        disabled:opacity-50
                                    "
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className={`
                                        rounded-[4px]
                                        px-5 py-2.5
                                        min-h-[44px]
                                        text-[15px]
                                        font-semibold
                                        text-white
                                        cursor-pointer
                                        transition-colors
                                        disabled:opacity-50
                                        disabled:cursor-not-allowed
                                        ${
                                            modalType === "approve"
                                                ? "bg-[#143D42] hover:bg-[#20565D]"
                                                : "bg-[#8B3028] hover:bg-[#752820]"
                                        }
                                    `}
                                >
                                    {submitting
                                        ? "Processing..."
                                        : modalType === "approve"
                                            ? "Approve"
                                            : "Decline"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
}