import React, { useEffect, useState } from "react";

import {
    getSubscriptionRequests,
    approveSubscriptionRequest,
    rejectSubscriptionRequest,
    getCompanySubscription,
    updateSubscription,
    type SubscriptionRequest,
    type Subscription,
} from "../features/subscription/api";

const ManageSubscription: React.FC = () => {
    const [requests, setRequests] = useState<SubscriptionRequest[]>([]);

    const [selectedRequest, setSelectedRequest] =
        useState<SubscriptionRequest | null>(null);

    const [selectedSubscription, setSelectedSubscription] =
        useState<Subscription | null>(null);

    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [adminNotes, setAdminNotes] = useState("");

    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);

    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    // =====================================================
    // LOAD REQUESTS
    // =====================================================

    const loadRequests = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await getSubscriptionRequests();

            setRequests(response.requests || []);
        } catch (err: any) {
            console.error(
                "Failed to load subscription requests:",
                err
            );

            setError(
                err?.response?.data?.message ||
                "Failed to load subscription requests."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadRequests();
    }, []);

    // =====================================================
    // LOAD COMPANY SUBSCRIPTION
    // =====================================================

    const loadCompanySubscription = async (
        companyId: string
    ) => {
        try {
            const response =
                await getCompanySubscription(companyId);

            const subscription =
                response.subscription || null;

            setSelectedSubscription(subscription);

            if (subscription) {
                setStartDate(
                    subscription.startDate || ""
                );

                setEndDate(
                    subscription.endDate || ""
                );

                setAdminNotes(
                    subscription.notes || ""
                );
            }
        } catch (err: any) {
            console.error(
                "Failed to load company subscription:",
                err
            );

            setSelectedSubscription(null);
        }
    };

    // =====================================================
    // SELECT REQUEST
    // =====================================================

    const handleSelectRequest = async (
        request: SubscriptionRequest
    ) => {
        setSelectedRequest(request);

        setMessage("");
        setError("");

        setStartDate(
            request.startDate || ""
        );

        setEndDate(
            request.endDate || ""
        );

        setAdminNotes(
            request.adminNotes || ""
        );

        await loadCompanySubscription(
            request.companyId
        );
    };

    // =====================================================
    // APPROVE REQUEST
    // =====================================================

    const handleApprove = async () => {
        if (!selectedRequest) return;

        if (!startDate || !endDate) {
            setError(
                "Start date and end date are required."
            );
            return;
        }

        if (endDate < startDate) {
            setError(
                "End date cannot be before start date."
            );
            return;
        }

        try {
            setProcessing(true);
            setError("");
            setMessage("");

            await approveSubscriptionRequest(
                selectedRequest.requestId,
                {
                    startDate,
                    endDate,
                    adminNotes,
                }
            );

            setMessage(
                "Subscription approved successfully."
            );

            setSelectedRequest(null);
            setSelectedSubscription(null);

            setStartDate("");
            setEndDate("");
            setAdminNotes("");

            await loadRequests();
        } catch (err: any) {
            console.error(
                "Failed to approve subscription:",
                err
            );

            setError(
                err?.response?.data?.message ||
                "Failed to approve subscription."
            );
        } finally {
            setProcessing(false);
        }
    };

    // =====================================================
    // REJECT REQUEST
    // =====================================================

    const handleReject = async () => {
        if (!selectedRequest) return;

        try {
            setProcessing(true);
            setError("");
            setMessage("");

            await rejectSubscriptionRequest(
                selectedRequest.requestId,
                adminNotes
            );

            setMessage(
                "Subscription request rejected."
            );

            setSelectedRequest(null);
            setSelectedSubscription(null);

            await loadRequests();
        } catch (err: any) {
            console.error(
                "Failed to reject subscription:",
                err
            );

            setError(
                err?.response?.data?.message ||
                "Failed to reject subscription request."
            );
        } finally {
            setProcessing(false);
        }
    };

    // =====================================================
    // PAUSE / RESUME
    // =====================================================

    const handleStatusAction = async (
        action: "pause" | "resume"
    ) => {
        if (!selectedSubscription) {
            setError("Subscription not found.");
            return;
        }

        if (!selectedSubscription.subscriptionId) {
            setError("Subscription ID is missing.");
            return;
        }

        try {
            setProcessing(true);
            setError("");
            setMessage("");

            const response = await updateSubscription(
                selectedSubscription.subscriptionId,
                {
                    action,
                    notes: adminNotes || undefined,
                }
            );

            // Backend returns snake_case
            const subscription = response?.subscription;

            if (subscription) {
                setSelectedSubscription({
                    subscriptionId:
                        subscription.subscription_id,

                    companyId:
                        subscription.company_id,

                    companyName:
                        subscription.company_name ?? null,

                    startDate:
                        subscription.start_date
                            ? String(
                                subscription.start_date
                            ).split("T")[0]
                            : "",

                    endDate:
                        subscription.end_date
                            ? String(
                                subscription.end_date
                            ).split("T")[0]
                            : "",

                    status:
                        subscription.status,

                    createdAt:
                        subscription.created_at,

                    updatedAt:
                        subscription.updated_at,

                    createdBy:
                        subscription.created_by,

                    notes:
                        subscription.notes ?? null,
                });

                setStartDate(
                    subscription.start_date
                        ? String(
                            subscription.start_date
                        ).split("T")[0]
                        : ""
                );

                setEndDate(
                    subscription.end_date
                        ? String(
                            subscription.end_date
                        ).split("T")[0]
                        : ""
                );

                setAdminNotes(
                    subscription.notes ?? ""
                );
            }

            setMessage(
                response?.message ||
                (
                    action === "pause"
                        ? "Subscription paused successfully."
                        : "Subscription resumed successfully."
                )
            );
        } catch (err: any) {
            console.error(
                `Failed to ${action} subscription:`,
                err
            );

            setError(
                err?.response?.data?.message ||
                `Failed to ${action} subscription.`
            );
        } finally {
            setProcessing(false);
        }
    };

    // =====================================================
    // UPDATE TIMESPAN
    // =====================================================

    const handleTimespan = async () => {
        if (!selectedSubscription) {
            setError("Subscription not found.");
            return;
        }

        if (!startDate || !endDate) {
            setError(
                "Start date and end date are required."
            );
            return;
        }

        if (endDate < startDate) {
            setError(
                "End date cannot be before start date."
            );
            return;
        }

        try {
            setProcessing(true);
            setError("");
            setMessage("");

            const response =
                await updateSubscription(
                    selectedSubscription.subscriptionId,
                    {
                        action: "timespan",
                        startDate,
                        endDate,
                        notes:
                            adminNotes || undefined,
                    }
                );

            setMessage(
                response?.message ||
                "Subscription timespan updated successfully."
            );

            await loadCompanySubscription(
                selectedSubscription.companyId
            );
        } catch (err: any) {
            console.error(
                "Failed to update subscription timespan:",
                err
            );

            setError(
                err?.response?.data?.message ||
                "Failed to update subscription timespan."
            );
        } finally {
            setProcessing(false);
        }
    };

    // =====================================================
    // STATUS STYLE
    // =====================================================

    const getStatusClass = (
        status: Subscription["status"]
    ) => {
        switch (status) {
            case "active":
                return "bg-green-100 text-green-700";

            case "paused":
                return "bg-yellow-100 text-yellow-700";

            case "expired":
                return "bg-red-100 text-red-700";

            default:
                return "bg-gray-100 text-gray-700";
        }
    };

    // =====================================================
    // REQUEST STATUS STYLE
    // =====================================================

    const getRequestStatusClass = (
        status: SubscriptionRequest["status"]
    ) => {
        switch (status) {
            case "pending":
                return "bg-yellow-100 text-yellow-700";

            case "approved":
                return "bg-green-100 text-green-700";

            case "rejected":
                return "bg-red-100 text-red-700";

            default:
                return "bg-gray-100 text-gray-700";
        }
    };

    // =====================================================
    // UI
    // =====================================================

    return (
        <div className="min-h-screen bg-gray-50 p-6">

            <div className="mx-auto max-w-7xl">

                {/* =================================================
                    HEADER
                ================================================= */}

                <div className="mb-6">
                    <h1 className="text-3xl font-bold text-gray-900">
                        Subscription Management
                    </h1>

                    <p className="mt-1 text-gray-600">
                        Manage company subscriptions and
                        subscription requests.
                    </p>
                </div>

                {/* =================================================
                    SUCCESS MESSAGE
                ================================================= */}

                {message && (
                    <div className="mb-5 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
                        {message}
                    </div>
                )}

                {/* =================================================
                    ERROR MESSAGE
                ================================================= */}

                {error && (
                    <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                        {error}
                    </div>
                )}

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">

                    {/* =================================================
                        REQUEST LIST
                    ================================================= */}

                    <div className="rounded-xl bg-white p-5 shadow-sm lg:col-span-3">

                        <div className="mb-5 flex items-center justify-between">

                            <h2 className="text-xl font-semibold text-gray-900">
                                Subscription Requests
                            </h2>

                            <button
                                type="button"
                                onClick={loadRequests}
                                disabled={loading}
                                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                            >
                                Refresh
                            </button>

                        </div>

                        {loading ? (
                            <div className="py-10 text-center text-sm text-gray-500">
                                Loading requests...
                            </div>
                        ) : requests.length === 0 ? (
                            <div className="rounded-lg border border-dashed border-gray-300 p-8 text-center text-sm text-gray-500">
                                No subscription requests found.
                            </div>
                        ) : (
                            <div className="space-y-3">

                                {requests.map(
                                    (request) => (
                                        <div
                                            key={
                                                request.requestId
                                            }
                                            onClick={() =>
                                                handleSelectRequest(
                                                    request
                                                )
                                            }
                                            className={`cursor-pointer rounded-xl border p-4 transition ${selectedRequest?.requestId ===
                                                    request.requestId
                                                    ? "border-indigo-500 bg-indigo-50"
                                                    : "border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50"
                                                }`}
                                        >

                                            <div className="flex items-start justify-between gap-4">

                                                {/* COMPANY NAME */}

                                                <div>

                                                    <h3 className="font-semibold text-gray-900">
                                                        {request.companyName ||
                                                            "Unknown Company"}
                                                    </h3>

                                                    <p className="mt-1 text-sm text-gray-500">
                                                        Requested by:{" "}
                                                        {request.requestedBy ??
                                                            "-"}
                                                    </p>

                                                    <p className="mt-1 text-xs text-gray-400">
                                                        {request.requestedAt
                                                            ? new Date(
                                                                request.requestedAt
                                                            ).toLocaleString()
                                                            : "-"}
                                                    </p>

                                                </div>

                                                {/* REQUEST STATUS */}

                                                <span
                                                    className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium ${getRequestStatusClass(
                                                        request.status
                                                    )}`}
                                                >
                                                    {
                                                        request.status
                                                    }
                                                </span>

                                            </div>

                                        </div>
                                    )
                                )}

                            </div>
                        )}

                    </div>

                    {/* =================================================
                        MANAGE SUBSCRIPTION
                    ================================================= */}

                    <div className="rounded-xl bg-white p-5 shadow-sm lg:col-span-2">

                        <h2 className="mb-5 text-xl font-semibold text-gray-900">
                            Manage Subscription
                        </h2>

                        {!selectedRequest ? (
                            <div className="rounded-lg border border-dashed border-gray-300 p-8 text-center text-sm text-gray-500">
                                Select a subscription request
                                to manage the company
                                subscription.
                            </div>
                        ) : (
                            <div className="space-y-5">

                                {/* =================================================
                                    COMPANY
                                ================================================= */}

                                <div className="rounded-lg bg-gray-50 p-4">

                                    <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
                                        Company
                                    </p>

                                    <p className="mt-1 text-lg font-semibold text-gray-900">
                                        {selectedRequest.companyName ||
                                            "Unknown Company"}
                                    </p>

                                </div>

                                {/* =================================================
                                    CURRENT SUBSCRIPTION
                                ================================================= */}

                                {selectedSubscription ? (
                                    <div className="rounded-lg border border-gray-200 p-4">

                                        <div className="mb-4 flex items-center justify-between">

                                            <h3 className="font-semibold text-gray-900">
                                                Current Subscription
                                            </h3>

                                            <span
                                                className={`rounded-full px-3 py-1 text-xs font-medium ${getStatusClass(
                                                    selectedSubscription.status
                                                )}`}
                                            >
                                                {
                                                    selectedSubscription.status
                                                }
                                            </span>

                                        </div>

                                        <div className="space-y-2 text-sm">

                                            <div className="flex justify-between">

                                                <span className="text-gray-500">
                                                    Start Date
                                                </span>

                                                <span className="font-medium text-gray-900">
                                                    {
                                                        selectedSubscription.startDate
                                                    }
                                                </span>

                                            </div>

                                            <div className="flex justify-between">

                                                <span className="text-gray-500">
                                                    End Date
                                                </span>

                                                <span className="font-medium text-gray-900">
                                                    {
                                                        selectedSubscription.endDate
                                                    }
                                                </span>

                                            </div>

                                        </div>

                                    </div>
                                ) : (
                                    <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-4 text-sm text-yellow-700">
                                        No subscription found
                                        for this company.
                                    </div>
                                )}

                                {/* =================================================
                                    START DATE
                                ================================================= */}

                                <div>

                                    <label className="mb-2 block text-sm font-medium text-gray-700">
                                        Start Date
                                    </label>

                                    <input
                                        type="date"
                                        value={startDate}
                                        onChange={(e) =>
                                            setStartDate(
                                                e.target.value
                                            )
                                        }
                                        className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                                    />

                                </div>

                                {/* =================================================
                                    END DATE
                                ================================================= */}

                                <div>

                                    <label className="mb-2 block text-sm font-medium text-gray-700">
                                        End Date
                                    </label>

                                    <input
                                        type="date"
                                        value={endDate}
                                        onChange={(e) =>
                                            setEndDate(
                                                e.target.value
                                            )
                                        }
                                        className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                                    />

                                </div>

                                {/* =================================================
                                    NOTES
                                ================================================= */}

                                <div>

                                    <label className="mb-2 block text-sm font-medium text-gray-700">
                                        Notes
                                    </label>

                                    <textarea
                                        rows={3}
                                        value={adminNotes}
                                        onChange={(e) =>
                                            setAdminNotes(
                                                e.target.value
                                            )
                                        }
                                        placeholder="Add subscription notes..."
                                        className="w-full resize-none rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                                    />

                                </div>

                                {/* =================================================
                                    SUBSCRIPTION ACTIONS
                                ================================================= */}

                                {selectedSubscription && (
                                    <div className="space-y-3">

                                        {/* ACTIVE -> PAUSE */}

                                        {selectedSubscription.status ===
                                            "active" && (
                                                <button
                                                    type="button"
                                                    disabled={
                                                        processing
                                                    }
                                                    onClick={() =>
                                                        handleStatusAction(
                                                            "pause"
                                                        )
                                                    }
                                                    className="w-full rounded-lg bg-yellow-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-yellow-600 disabled:cursor-not-allowed disabled:opacity-50"
                                                >
                                                    {processing
                                                        ? "Processing..."
                                                        : "Pause Subscription"}
                                                </button>
                                            )}

                                        {/* PAUSED -> RESUME */}

                                        {selectedSubscription.status ===
                                            "paused" && (
                                                <button
                                                    type="button"
                                                    disabled={
                                                        processing
                                                    }
                                                    onClick={() =>
                                                        handleStatusAction(
                                                            "resume"
                                                        )
                                                    }
                                                    className="w-full rounded-lg bg-green-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
                                                >
                                                    {processing
                                                        ? "Processing..."
                                                        : "Resume Subscription"}
                                                </button>
                                            )}

                                        {/* EXPIRED */}

                                        {selectedSubscription.status ===
                                            "expired" && (
                                                <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                                                    This subscription
                                                    has expired.
                                                    Update the
                                                    timespan to
                                                    activate it
                                                    again.
                                                </div>
                                            )}

                                        {/* TIMESPAN ALWAYS AVAILABLE */}

                                        <button
                                            type="button"
                                            disabled={
                                                processing
                                            }
                                            onClick={
                                                handleTimespan
                                            }
                                            className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            {processing
                                                ? "Processing..."
                                                : "Update Timespan"}
                                        </button>

                                    </div>
                                )}

                                {/* =================================================
                                    REQUEST ACTIONS
                                ================================================= */}

                                {selectedRequest.status ===
                                    "pending" && (
                                        <div className="border-t border-gray-200 pt-5">

                                            <p className="mb-3 text-sm font-semibold text-gray-700">
                                                Request Actions
                                            </p>

                                            <div className="flex gap-3">

                                                <button
                                                    type="button"
                                                    disabled={
                                                        processing
                                                    }
                                                    onClick={
                                                        handleApprove
                                                    }
                                                    className="flex-1 rounded-lg bg-green-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
                                                >
                                                    {processing
                                                        ? "Processing..."
                                                        : "Approve"}
                                                </button>

                                                <button
                                                    type="button"
                                                    disabled={
                                                        processing
                                                    }
                                                    onClick={
                                                        handleReject
                                                    }
                                                    className="flex-1 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                                                >
                                                    {processing
                                                        ? "Processing..."
                                                        : "Reject"}
                                                </button>

                                            </div>

                                        </div>
                                    )}

                            </div>
                        )}

                    </div>

                </div>
            </div>
        </div>
    );
};

export default ManageSubscription;