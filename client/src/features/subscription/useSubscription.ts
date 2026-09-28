import { useCallback, useEffect, useState } from "react";

import {
    getSubscriptionStatus,
    type Subscription,
    type SubscriptionStatusResponse,
} from "./api"

const useSubscription = (skip = false) => {
    const [hasAccess, setHasAccess] = useState<boolean>(false);

    const [status, setStatus] =
        useState<SubscriptionStatusResponse["status"]>(
            "not_subscribed"
        );

    const [subscription, setSubscription] =
        useState<Subscription | null>(null);

    const [loading, setLoading] = useState<boolean>(true);

    const [error, setError] = useState<string | null>(null);

    // =========================================================
    // FETCH SUBSCRIPTION STATUS
    // =========================================================

    const fetchSubscriptionStatus = useCallback(
        async () => {
            try {
                setLoading(true);
                setError(null);

                const data = await getSubscriptionStatus();

                setHasAccess(data.hasAccess);
                setStatus(data.status);
                setSubscription(data.subscription);
            } catch (error: any) {
                console.error(
                    "Failed to fetch subscription status:",
                    error
                );

                setHasAccess(false);
                setStatus("not_subscribed");
                setSubscription(null);

                setError(
                    error?.response?.data?.message ||
                    "Failed to fetch subscription status."
                );
            } finally {
                setLoading(false);
            }
        },
        []
    );

    // =========================================================
    // INITIAL LOAD
    // =========================================================

    useEffect(() => {
    if (skip) {
        setLoading(false);
        return;
    }

    fetchSubscriptionStatus();
}, [fetchSubscriptionStatus, skip]);

    // =========================================================
    // RETURN
    // =========================================================

    return {
        hasAccess,
        status,
        subscription,
        loading,
        error,
        refresh: fetchSubscriptionStatus,
    };
};

export default useSubscription;