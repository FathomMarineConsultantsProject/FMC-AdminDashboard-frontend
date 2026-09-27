import api from "@/config/axios";

// ======================================================
// TYPES
// ======================================================

export type SubscriptionStatus =
    | "active"
    | "paused"
    | "expired";

export type SubscriptionRequestStatus =
    | "pending"
    | "approved"
    | "rejected";

export type SubscriptionAction =
    | "pause"
    | "resume"
    | "timespan";

export interface SubscriptionRequest {
    requestId: string;
    companyId: string;
    companyName: string;
    requestedBy: number | null;
    requestedAt: string;
    status: SubscriptionRequestStatus;
    processedBy: number | null;
    processedAt: string | null;
    startDate: string | null;
    endDate: string | null;
    adminNotes: string | null;
}

export interface Subscription {
    subscriptionId: string;
    companyId: string;
    companyName?: string | null;
    startDate: string;
    endDate: string;
    status: SubscriptionStatus;
    createdAt?: string;
    updatedAt?: string;
    createdBy?: number;
    notes?: string | null;
}

export interface UpdateSubscriptionData {
    action: SubscriptionAction;
    startDate?: string;
    endDate?: string;
    notes?: string;
}
export interface SubscriptionStatusResponse {
    hasAccess: boolean;
    status:
        | "active"
        | "paused"
        | "expired"
        | "not_subscribed";
    subscription: Subscription | null;
}
// ======================================================
// DATE FORMATTER
// ======================================================

const formatDate = (
    value: string | null | undefined
): string => {
    if (!value) return "";

    const date = String(value);

    if (/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        return date;
    }

    if (date.includes("T")) {
        return date.split("T")[0];
    }

    return date;
};

// ======================================================
// GET ALL SUBSCRIPTION REQUESTS
// GET /api/subscriptions/admin/requests
// ======================================================

export const getSubscriptionRequests = async () => {
    const response = await api.get(
        "/api/subscriptions/admin/requests"
    );

    const requests = response.data?.requests || [];

    return {
        ...response.data,

        requests: requests.map((request: any) => ({
            requestId: request.request_id,

            companyId: request.company_id,

            // IMPORTANT:
            // Backend already sends company_name
            companyName: request.company_name || "Unknown Company",

            requestedBy: request.requested_by ?? null,

            requestedAt: request.requested_at,

            status: request.status,

            processedBy: request.processed_by ?? null,

            processedAt: request.processed_at ?? null,

            startDate: formatDate(request.start_date),

            endDate: formatDate(request.end_date),

            adminNotes: request.admin_notes ?? null,
        })),
    };
};

// ======================================================
// APPROVE SUBSCRIPTION REQUEST
// POST /api/subscriptions/admin/requests/:requestId/approve
// ======================================================

export const approveSubscriptionRequest = async (
    requestId: string,
    data: {
        startDate: string;
        endDate: string;
        adminNotes?: string;
    }
) => {
    const response = await api.post(
        `/api/subscriptions/admin/requests/${requestId}/approve`,
        data
    );

    return response.data;
};

// ======================================================
// REJECT SUBSCRIPTION REQUEST
// POST /api/subscriptions/admin/requests/:requestId/reject
// ======================================================

export const rejectSubscriptionRequest = async (
    requestId: string,
    adminNotes?: string
) => {
    const response = await api.post(
        `/api/subscriptions/admin/requests/${requestId}/reject`,
        {
            adminNotes,
        }
    );

    return response.data;
};

// ======================================================
// GET COMPANY SUBSCRIPTION
// GET /api/subscriptions/admin/company/:companyId
// ======================================================

export const getCompanySubscription = async (
    companyId: string
) => {
    const response = await api.get(
        `/api/subscriptions/admin/company/${companyId}`
    );

    const subscription = response.data?.subscription;

    if (!subscription) {
        return {
            ...response.data,
            subscription: null,
        };
    }

    const status = subscription.status as SubscriptionStatus;

    return {
        ...response.data,

        subscription: {
            subscriptionId: subscription.subscription_id,
            companyId: subscription.company_id,
            companyName: subscription.company_name ?? null,

            startDate: formatDate(
                subscription.start_date
            ),

            endDate: formatDate(
                subscription.end_date
            ),

            status,

            createdAt: subscription.created_at,
            updatedAt: subscription.updated_at,
            createdBy: subscription.created_by,
            notes: subscription.notes ?? null,
        } as Subscription,
    };
};

// ======================================================
// UPDATE SUBSCRIPTION
// PUT /api/subscriptions/admin/:subscriptionId
// ======================================================

export const updateSubscription = async (
    subscriptionId: string,
    data: UpdateSubscriptionData
) => {
    const response = await api.put(
        `/api/subscriptions/admin/${subscriptionId}`,
        data
    );

    return response.data;
};


export const getSubscriptionStatus =
    async (): Promise<SubscriptionStatusResponse> => {
        const response = await api.get<SubscriptionStatusResponse>(
            "/api/subscriptions/status"
        );

        return response.data;
    };