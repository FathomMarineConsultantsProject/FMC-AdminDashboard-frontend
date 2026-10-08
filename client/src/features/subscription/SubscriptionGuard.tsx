import React from "react";
import { useState } from "react";
import useSubscription from "./useSubscription";
import api from "@/config/axios";

interface SubscriptionGuardProps {
    children: React.ReactNode;
}

const SubscriptionGuard: React.FC<SubscriptionGuardProps> = ({
    children,
}) => {
    const {
        hasAccess,
        status,
        loading,
        refresh,
    } = useSubscription();

    const [requesting, setRequesting] = useState(false);
    const [requestMessage, setRequestMessage] = useState("");
    const [requestError, setRequestError] = useState("");

    const role = localStorage.getItem("role");
    const isSuperAdmin = role === "super_admin";

    if (isSuperAdmin) {
        return <>{children}</>;
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="w-10 h-10 border-4 border-gray-300 border-t-gray-700 rounded-full animate-spin mx-auto mb-4" />

                    <p className="text-gray-600">
                        Checking subscription...
                    </p>
                </div>
            </div>
        );
    }

    if (hasAccess) {
        return <>{children}</>;
    }

    const handleRequestSubscription = async () => {
        try {
            setRequesting(true);
            setRequestMessage("");
            setRequestError("");

            const response = await api.post(
                "/api/subscriptions/request"
            );

            setRequestMessage(
                response.data?.message ||
                "Subscription request submitted successfully."
            );

            await refresh();
        } catch (error: any) {
            console.error(
                "Subscription request error:",
                error
            );

            setRequestError(
                error?.response?.data?.message ||
                "Failed to submit subscription request."
            );

            // Refresh in case a request was already pending
            if (error?.response?.status === 409) {
                await refresh();
            }
        } finally {
            setRequesting(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 py-10">
            <div className="bg-white rounded-2xl shadow-md p-8 max-w-xl w-full text-center">

                <div className="w-16 h-16 rounded-full bg-yellow-100 flex items-center justify-center mx-auto mb-5">
                    <span className="text-3xl text-yellow-600">
                        !
                    </span>
                </div>

                <h1 className="text-3xl font-bold text-gray-900 mb-3">
                    Subscription Unavailable
                </h1>

                <p className="text-gray-600 mb-3">
                    Your company does not currently have access
                    to this module.
                </p>

                {/* <p className="text-sm text-gray-500 mb-6">
                    Current subscription status:{" "}
                    <span className="font-semibold capitalize">
                        {status}
                    </span>
                </p> */}

                {/* {status === "paused" && (
                    <p className="text-sm text-gray-600 mb-6">
                        Your subscription is currently paused.
                        Please request a new subscription to regain
                        access.
                    </p>
                )}

                {status === "expired" && (
                    <p className="text-sm text-gray-600 mb-6">
                        Your subscription has expired.
                        Please request a new subscription to regain
                        access.
                    </p>
                )} */}

                {status === "paused" && (
                    <p className="text-sm text-gray-600 mb-6">
                        Subscription Expired
                        <br />
                        on
                        <br />
                        <span className="font-semibold text-gray-900">
                            8th October 2026
                        </span>
                    </p>
                )}

                {status === "expired" && (
                    <p className="text-sm text-gray-600 mb-6">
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
                    <p className="text-sm text-gray-600 mb-6">
                        Your company does not currently have a subscription.
                    </p>
                )}

                {requestMessage && (
                    <div className="mb-5 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
                        {requestMessage}
                    </div>
                )}

                {requestError && (
                    <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                        {requestError}
                    </div>
                )}

                <button
                    type="button"
                    onClick={handleRequestSubscription}
                    disabled={requesting}
                    className="px-6 py-3 rounded-lg bg-gray-900 text-white font-medium hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition"
                >
                    {requesting
                        ? "Submitting..."
                        : "Request Subscription"}
                </button>

            </div>
        </div>
    );
};

export default SubscriptionGuard;