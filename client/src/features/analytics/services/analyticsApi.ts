import api from "@/config/axios";

import {
    obj,
    type Row,
    type AnalyticsFilters,
} from "../types/analytics.types";

// ============================================================
// ANALYTICS API BASE PATH
// ============================================================

export const ANALYTICS_BASE = "/api/analytics";

// ============================================================
// QUERY PARAMETERS
// ============================================================

export type Query = AnalyticsFilters & {
    days?: number;
    excludeTest?: boolean;
    dateFrom?: string;
    dateTo?: string;
    rank?: string;
};

// ============================================================
// SHARED REQUEST HANDLER
// ============================================================

async function request(
    path: string,
    params: Query = {},
    signal?: AbortSignal
): Promise<Row> {
    const response = await api.get(
        `${ANALYTICS_BASE}${path}`,
        {
            params,
            signal,
        }
    );

    const envelope = obj(response.data);

    if (
        envelope.success !== true ||
        !envelope.data ||
        typeof envelope.data !== "object" ||
        Array.isArray(envelope.data)
    ) {
        throw new Error(
            String(
                envelope.message ||
                envelope.error ||
                "Unexpected analytics response"
            )
        );
    }

    return obj(envelope.data);
}

// ============================================================
// API ENDPOINTS
// ============================================================

export const endpoints = {
    // Executive Analytics
    executive: "/executive/combined",

    // Company Analytics
    companies: "/companies/combined",

    // Ships Analytics
    ships: "/ships/combined",
    shipCrew: "/ships/crew-register",

    // Crew Analytics
    crew: "/seafarers/combined",

    passport: (userId: string) =>
        `/seafarers/${encodeURIComponent(userId)}/passport`,

    // Training & Learning Analytics
    trainingOverview: "/training/overview",
    trainingPerformance: "/training/performance",
    trainingAssignments: "/training/assignments",

    // Assessment Analytics
    assessmentOverview: "/assessments/overview",
    assessmentPerformance: "/assessments/performance",
    assessmentAssignments: "/assessments/assignments",

    // Certificate & Compliance Analytics
    certificateOverview: "/certificates/overview",
    certificateRenewals: "/certificates/renewals",
    crewCertificates: "/certificates/crew",
    certificateCompliance: "/certificates/compliance",
} as const;

// ============================================================
// EXPORT REQUEST FUNCTION
// ============================================================

export const fetchAnalytics = request;