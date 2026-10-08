import React, { useEffect, useState } from "react";
import axios from "axios";

interface Subscription {
    subscriptionId: string;
    companyId: string;
    startDate: string;
    endDate: string;
    status: "active" | "expired" | "not_started" | "cancelled";
    createdAt?: string;
    updatedAt?: string;
    createdBy?: number;
    notes?: string | null;
}

interface SubscriptionStatusResponse {
    hasAccess: boolean;
    status:
    | "active"
    | "expired"
    | "not_started"
    | "cancelled"
    | "not_subscribed";
    subscription: Subscription | null;
}

interface SubscriptionRequest {
    request_id: string;
    company_id: string;
    requested_by: number;
    requested_at: string;
    status: "pending" | "approved" | "rejected";
    processed_by?: number | null;
    processed_at?: string | null;
    start_date?: string | null;
    end_date?: string | null;
    admin_notes?: string | null;
}

const API_URL =
    import.meta.env.VITE_API_URL ||
    "https://fmc-lms-backend.vercel.app/api";

const Subscription: React.FC = () => {
    const [subscription, setSubscription] =
        useState<Subscription | null>(null);

    const [status, setStatus] =
        useState<SubscriptionStatusResponse["status"]>(
            "not_subscribed"
        );

    const [request, setRequest] =
        useState<SubscriptionRequest | null>(null);

    const [loading, setLoading] = useState(true);
    const [requesting, setRequesting] = useState(false);
    const [error, setError] = useState("");

    // ---------------------------------------------------------
    // AUTH HEADER
    // ---------------------------------------------------------

    const getAuthHeaders = () => {
        const token = localStorage.getItem("token");

        return {
            Authorization: `Bearer ${token}`,
        };
    };

    // ---------------------------------------------------------
    // GET SUBSCRIPTION STATUS
    // ---------------------------------------------------------

    const fetchSubscriptionStatus = async () => {
        const response =
            await axios.get<SubscriptionStatusResponse>(
                `${API_URL}/subscriptions/status`,
                {
                    headers: getAuthHeaders(),
                }
            );

        setSubscription(response.data.subscription);
        setStatus(response.data.status);
    };

    // ---------------------------------------------------------
    // GET SUBSCRIPTION REQUEST
    // ---------------------------------------------------------

    const fetchSubscriptionRequest = async () => {
        try {
            const response = await axios.get(
                `${API_URL}/subscriptions/request`,
                {
                    headers: getAuthHeaders(),
                }
            );

            setRequest(response.data.request || null);
        } catch (error) {
            console.error(
                "Failed to fetch subscription request:",
                error
            );
        }
    };

    // ---------------------------------------------------------
    // INITIAL LOAD
    // ---------------------------------------------------------

    useEffect(() => {
        const loadSubscriptionData = async () => {
            try {
                setLoading(true);
                setError("");

                await Promise.all([
                    fetchSubscriptionStatus(),
                    fetchSubscriptionRequest(),
                ]);
            } catch (error: any) {
                console.error(
                    "Failed to load subscription:",
                    error
                );

                setError(
                    error?.response?.data?.message ||
                    "Failed to load subscription information."
                );
            } finally {
                setLoading(false);
            }
        };

        loadSubscriptionData();
    }, []);

    // ---------------------------------------------------------
    // REQUEST / RE-SUBSCRIBE
    // ---------------------------------------------------------

    const handleRequestSubscription = async () => {
        try {
            setRequesting(true);
            setError("");

            const response = await axios.post(
                `${API_URL}/subscriptions/request`,
                {},
                {
                    headers: {
                        ...getAuthHeaders(),
                        "Content-Type": "application/json",
                    },
                }
            );

            setRequest(response.data.request);

            alert(
                "Subscription request submitted successfully."
            );
        } catch (error: any) {
            console.error(
                "Subscription request error:",
                error
            );

            const message =
                error?.response?.data?.message ||
                "Failed to submit subscription request.";

            setError(message);

            // If request already exists, refresh its status
            if (error?.response?.status === 409) {
                await fetchSubscriptionRequest();
            }
        } finally {
            setRequesting(false);
        }
    };

    // ---------------------------------------------------------
    // DATE FORMAT
    // ---------------------------------------------------------

    const formatDate = (date?: string | null) => {
        if (!date) {
            return "-";
        }

        return new Date(date).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "long",
            year: "numeric",
        });
    };

    // ---------------------------------------------------------
    // LOADING
    // ---------------------------------------------------------

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="text-center">
                    <div className="w-10 h-10 border-4 border-gray-300 border-t-gray-700 rounded-full animate-spin mx-auto mb-4" />

                    <p className="text-gray-600">
                        Loading ...
                    </p>
                </div>
            </div>
        );
    }

    // ---------------------------------------------------------
    // ERROR
    // ---------------------------------------------------------

    if (error && !subscription) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
                <div className="bg-white rounded-2xl shadow-md p-8 max-w-lg w-full text-center">
                    <h1 className="text-2xl font-bold text-gray-900 mb-3">
                        Subscription
                    </h1>

                    <p className="text-red-600 mb-6">
                        {error}
                    </p>

                    <button
                        onClick={() => window.location.reload()}
                        className="px-5 py-2.5 rounded-lg bg-gray-900 text-white hover:bg-gray-800 transition"
                    >
                        Try Again
                    </button>
                </div>
            </div>
        );
    }

    // ---------------------------------------------------------
    // ACTIVE
    // ---------------------------------------------------------

    if (status === "active") {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
                <div className="bg-white rounded-2xl shadow-md p-8 max-w-xl w-full">
                    <div className="text-center">
                        <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-5">
                            <span className="text-3xl text-green-600">
                                ✓
                            </span>
                        </div>

                        <h1 className="text-3xl font-bold text-gray-900 mb-3">
                            Subscription Active
                        </h1>

                        <p className="text-gray-600 mb-7">
                            Your company's subscription is currently
                            active.
                        </p>
                    </div>

                    {subscription && (
                        <div className="bg-gray-50 rounded-xl p-5 space-y-4">
                            <div className="flex justify-between gap-4">
                                <span className="text-gray-500">
                                    Start Date
                                </span>

                                <span className="font-medium text-gray-900">
                                    {formatDate(subscription.startDate)}
                                </span>
                            </div>

                            <div className="flex justify-between gap-4">
                                <span className="text-gray-500">
                                    End Date
                                </span>

                                <span className="font-medium text-gray-900">
                                    {formatDate(subscription.endDate)}
                                </span>
                            </div>

                            <div className="flex justify-between gap-4">
                                <span className="text-gray-500">
                                    Status
                                </span>

                                <span className="font-semibold text-green-600 capitalize">
                                    {subscription.status}
                                </span>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        );
    }

    // ---------------------------------------------------------
    // NOT STARTED
    // ---------------------------------------------------------

    if (status === "not_started") {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
                <div className="bg-white rounded-2xl shadow-md p-8 max-w-xl w-full text-center">
                    <div className="w-16 h-16 rounded-full bg-yellow-100 flex items-center justify-center mx-auto mb-5">
                        <span className="text-3xl">!</span>
                    </div>

                    <h1 className="text-3xl font-bold text-gray-900 mb-3">
                        Subscription Not Started
                    </h1>

                    <p className="text-gray-600 mb-6">
                        Your company's subscription will start on:
                    </p>

                    <p className="text-xl font-semibold text-gray-900">
                        {formatDate(subscription?.startDate)}
                    </p>

                    <p className="text-gray-500 mt-4">
                        You will be able to access the restricted
                        modules once the subscription starts.
                    </p>
                </div>
            </div>
        );
    }

    // ---------------------------------------------------------
    // EXPIRED / NOT SUBSCRIBED / CANCELLED
    // ---------------------------------------------------------

    const isPending =
        request?.status === "pending";

    const isRejected =
        request?.status === "rejected";

    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 py-10">
            <div className="bg-white rounded-2xl shadow-md p-8 max-w-xl w-full">
                <div className="text-center">
                    <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-5">
                        <span className="text-3xl text-red-600">
                            !
                        </span>
                    </div>

                    <h1 className="text-3xl font-bold text-gray-900 mb-3">
                        {status === "expired"
                            ? "Subscription Expired"
                            : status === "cancelled"
                                ? "Subscription Cancelled"
                                : "Subscription Required"}
                    </h1>

                    {/* {status === "expired" &&
                        subscription && (
                            <p className="text-gray-600">
                                Your company's subscription expired on{" "}
                                <span className="font-semibold">
                                    {formatDate(subscription.endDate)}
                                </span>
                                .
                            </p>
                        )} */}
                    {status === "expired" && (
                        <p className="text-gray-600 mb-7">
                            Subscription Expired
                            <br />
                            on
                            <br />
                            <span className="font-semibold text-gray-900">
                                8th October 2026
                            </span>
                        </p>
                    )}

                    {status === "not_subscribed" && (
                        <p className="text-gray-600">
                            Your company does not currently have an
                            active subscription.
                        </p>
                    )}

                    {status === "cancelled" && (
                        <p className="text-gray-600">
                            Your company's subscription has been
                            cancelled.
                        </p>
                    )}
                </div>

                {/* ------------------------------------------------- */}
                {/* EXISTING REQUEST */}
                {/* ------------------------------------------------- */}

                {isPending ? (
                    <div className="mt-7 bg-yellow-50 border border-yellow-200 rounded-xl p-5 text-center">
                        <h2 className="font-semibold text-yellow-800 mb-2">
                            Subscription Request Pending
                        </h2>

                        <p className="text-sm text-yellow-700">
                            Your subscription request has already been
                            submitted and is waiting for Super Admin
                            approval.
                        </p>

                        <p className="text-xs text-yellow-600 mt-3">
                            Requested on{" "}
                            {formatDate(request?.requested_at)}
                        </p>
                    </div>
                ) : (
                    <>
                        {isRejected && (
                            <div className="mt-7 bg-red-50 border border-red-200 rounded-xl p-5 text-center">
                                <h2 className="font-semibold text-red-800 mb-2">
                                    Previous Request Rejected
                                </h2>

                                {request?.admin_notes && (
                                    <p className="text-sm text-red-700">
                                        {request.admin_notes}
                                    </p>
                                )}
                            </div>
                        )}

                        {/* ------------------------------------------------- */}
                        {/* REQUEST BUTTON */}
                        {/* ------------------------------------------------- */}

                        <div className="mt-7 text-center">
                            <button
                                onClick={handleRequestSubscription}
                                disabled={requesting}
                                className="px-6 py-3 rounded-lg bg-gray-900 text-white font-medium hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition"
                            >
                                {requesting
                                    ? "Submitting..."
                                    : status === "expired"
                                        ? "Re-subscribe"
                                        : "Request Subscription"}
                            </button>
                        </div>
                    </>
                )}

                {/* ------------------------------------------------- */}
                {/* ERROR */}
                {/* ------------------------------------------------- */}

                {error && (
                    <p className="text-center text-sm text-red-600 mt-5">
                        {error}
                    </p>
                )}
            </div>
        </div>
    );
};

export default Subscription;