import api from "@/config/axios";
import { isAxiosError } from "axios";
// ======================================================
// DROPDOWN OPTIONS
// ======================================================

export interface Option {
    id: string;
    name: string;
}

// ======================================================
// SEAMILES FILTERS
// ======================================================

export interface SeaMilesFilters {
    companyId?: string | null;
    shipId?: number | string | null;
    shipType?: string | null;
    rank?: string | null;
    crewStatus?: string | null;
    excludeTest?: boolean;
}

// ======================================================
// SEAMILES TIER
// ======================================================

export interface SeaMilesTier {
    tier_id: number;
    name: string;
    min_seamiles: number;
}

// ======================================================
// NEXT BEST ACTION
// ======================================================

export interface SeaMilesNextAction {
    title: string;
    type?: "TRAINING" | "ASSESSMENT";
    reference_id?: string | number;
    due_date?: string | null;
}

// ======================================================
// SEAFARER WALLET
// ======================================================

export interface SeaMilesWallet {
    user_id: number | string;

    // Balance
    total_seamiles: number | null;
    lifetime_earned: number | null;
    lifetime_spent: number | null;

    // Earnings
    earned_today?: number | null;
    earned_this_week: number | null;
    earned_this_month: number | null;

    // Learning engagement
    learning_streak?: number | null;
    department?: string | null;

    // Tier progression
    current_tier?: SeaMilesTier | null;
    next_tier?: SeaMilesTier | null;

    seamiles_to_next_tier?: number | null;
    progress_percentage?: number | null;

    // All five tier definitions
    tiers?: SeaMilesTier[];

    // Recommended action
    next_best_action?: SeaMilesNextAction | null;
}

// ======================================================
// SHIP LEADERBOARD
// ======================================================

export interface ShipLeaderboard {
    rank: number;

    ship_id: number;
    ship_name: string;

    company_id?: string | null;
    company_name: string | null;

    crew_count?: number | null;
    earning_crew_count?: number | null;

    total_seamiles_earned: number;

    average_seamiles_per_crew?: number | null;
}
// ======================================================
// SEAMILES KPI SUMMARY
// ======================================================

export interface SeaMilesSummary {
    total_crew: number;

    total_seamiles_held: number;

    people_with_seamiles: number;

    average_seamiles_held: number | null;

    not_ready_crew: number;

    readiness_total: number;

    not_ready_percentage: number | null;
}

// ======================================================
// SEAMILES TIER DISTRIBUTION
// ======================================================

export interface SeaMilesTierDistribution
    extends SeaMilesTier {

    max_seamiles_exclusive: number | null;

    crew_count: number;
}

// ======================================================
// COMPANY LEADERBOARD
// ======================================================

export interface CompanyLeaderboard {
    rank: number;

    company_id: string;
    company_name: string;

    crew_count: number;

    earning_crew_count: number;

    total_seamiles_earned: number;
}

// ======================================================
// CREW LEADERBOARD
// ======================================================

export interface CrewLeaderboard {
    rank: number;

    user_id: number | string;

    full_name: string | null;

    crew_rank: string | null;

    company_id: string;
    company_name: string | null;

    ship_id: number | null;
    ship_name: string | null;

    total_seamiles_earned: number;

    total_seamiles_spent: number;

    current_balance: number;

    current_tier: number;

    tier_name: string;
}
// ======================================================
// SEAMILES LEADERBOARDS
// ======================================================

export interface SeaMilesLeaderboards {
    ships: ShipLeaderboard[];

    companies: CompanyLeaderboard[];

    crew: CrewLeaderboard[];
}
// ======================================================
// SEAMILES FLEET ANALYTICS
// ======================================================

export interface SeaMilesFleet {

    // ==================================================
    // EXISTING FIELDS
    // ==================================================

    total_crew: number | null;

    active_crew_last_15_days: number | null;

    pending_training: number | null;

    not_ready_crew: number | null;

    readiness_total: number | null;

    // Existing monthly top 5 ship leaderboard
    leaderboard: ShipLeaderboard[];

    total_seamiles_earned?: number | null;

    total_seamiles_spent?: number | null;

    earned_this_month?: number | null;

    // ==================================================
    // NEW KPI SUMMARY
    // ==================================================

    summary: SeaMilesSummary;

    // ==================================================
    // FIVE-TIER DISTRIBUTION
    // ==================================================

    tier_distribution: SeaMilesTierDistribution[];

    // ==================================================
    // LIFETIME TOP 10 LEADERBOARDS
    // ==================================================

    leaderboards: SeaMilesLeaderboards;
}

// ======================================================
// GENERIC API RESPONSE
// ======================================================

interface SeaMilesResponse<T> {
    success: boolean;
    data?: T;
    message?: string;
}

// ======================================================
// BUILD SEAMILES FILTER QUERY
// ======================================================

export const buildSeaMilesQuery = (
    filters?: SeaMilesFilters
): string => {
    const params = new URLSearchParams();

    if (filters?.companyId) {
        params.set(
            "companyId",
            filters.companyId
        );
    }

    if (
        filters?.shipId != null &&
        filters.shipId !== ""
    ) {
        params.set(
            "shipId",
            String(filters.shipId)
        );
    }

    if (filters?.shipType) {
        params.set(
            "shipType",
            filters.shipType
        );
    }

    if (filters?.rank?.trim()) {
        params.set(
            "rank",
            filters.rank.trim()
        );
    }

    if (filters?.crewStatus) {
        params.set(
            "crewStatus",
            filters.crewStatus
        );
    }

    if (filters?.excludeTest != null) {
        params.set(
            "excludeTest",
            String(filters.excludeTest)
        );
    }

    return params.toString();
};

// ======================================================
// GET CURRENT USER SEAMILES WALLET
// ======================================================

export const getMySeaMilesWallet = async (
    signal?: AbortSignal
): Promise<SeaMilesWallet> => {
    try {
        const res = await api.get<
            SeaMilesResponse<SeaMilesWallet>
        >(
            "/api/seamiles/wallet",
            {
                signal,
            }
        );

        if (
            !res.data.success ||
            !res.data.data
        ) {
            throw new Error(
                res.data.message ||
                "Failed to fetch SeaMiles wallet"
            );
        }

        return res.data.data;

    } catch (error) {
        if (!signal?.aborted) {
            console.error(
                "getMySeaMilesWallet error:",
                error
            );
        }

        throw error;
    }
};

// ======================================================
// GET SEAMILES & TRAINING ENGAGEMENT
// ======================================================

export const getSeaMilesEngagement = async (
    query = "",
    signal?: AbortSignal
): Promise<SeaMilesFleet> => {
    try {
        const res = await api.get<
            SeaMilesResponse<SeaMilesFleet>
        >(
            "/api/analytics-live/seamiles",
            {
                params: new URLSearchParams(query),
                signal,
            }
        );

        if (
            !res.data.success ||
            !res.data.data
        ) {
            throw new Error(
                res.data.message ||
                "Failed to fetch SeaMiles engagement"
            );
        }

        return res.data.data;

    } catch (error) {
        if (!signal?.aborted) {
            console.error(
                "getSeaMilesEngagement error:",
                error
            );
        }

        throw error;
    }
};

// ======================================================
// FETCH COMPANY OPTIONS
// ======================================================

export const fetchCompanyOptions = async (
    signal?: AbortSignal
): Promise<Option[]> => {
    try {
        const res = await api.get(
            "/companies/options",
            {
                signal,
            }
        );

        const rows: {
            company_id: string;
            company_name: string;
        }[] = res.data?.rows ?? [];

        return rows.map((r) => ({
            id: String(r.company_id),
            name: r.company_name,
        }));

    } catch (error) {
        if (!signal?.aborted) {
            console.error(
                "fetchCompanyOptions error:",
                error
            );
        }

        throw error;
    }
};

// ======================================================
// FETCH SHIP OPTIONS
// ======================================================

export const fetchShipOptions = async (
    companyId: string,
    signal?: AbortSignal
): Promise<Option[]> => {
    try {
        const res = await api.get(
            "/ships/options",
            {
                params: companyId
                    ? {
                        company_id: companyId,
                    }
                    : {},

                signal,
            }
        );

        const rows: {
            ship_id: number | string;
            ship_name: string;
        }[] = res.data?.rows ?? [];

        return rows.map((r) => ({
            id: String(r.ship_id),
            name: r.ship_name,
        }));

    } catch (error) {
        if (!signal?.aborted) {
            console.error(
                "fetchShipOptions error:",
                error
            );
        }

        throw error;
    }
};

// ======================================================
// SEAMILES EVENT TYPES
// ======================================================

export type SeaMilesEventType =
    | "TRAINING_COMPLETED"
    | "ASSESSMENT_PASSED"
    | "CERTIFICATE_ISSUED"
    | "AI_USED";

// ======================================================
// SEAMILES EARNING RULE
// ======================================================

export interface SeaMilesRule {
    event_type: SeaMilesEventType;

    pillar: string;

    activity: string;

    rule: string;

    seamiles: number;

    default_seamiles: number;

    source: "DEFAULT" | "COMPANY";

    updated_at?: string | null;

    updated_by?: number | string | null;
}

// ======================================================
// COMPANY-WISE RULES RESPONSE
// ======================================================

export interface SeaMilesRulesData {
    company_id: string | null;

    can_edit: boolean;

    data: SeaMilesRule[];
}

interface SeaMilesRulesResponse
    extends SeaMilesResponse<SeaMilesRule[]> {

    company_id?: string | null;

    can_edit?: boolean;
}

// ======================================================
// GET COMPANY-WISE SEAMILES RULES
// ======================================================

export const getSeaMilesRules = async (
    companyId?: string | null,
    signal?: AbortSignal
): Promise<SeaMilesRulesData> => {
    try {
        const res = await api.get<SeaMilesRulesResponse>(
            "/api/seamiles/rules",
            {
                params: companyId
                    ? { companyId }
                    : {},

                signal,
            }
        );

        if (
            !res.data.success ||
            !Array.isArray(res.data.data)
        ) {
            throw new Error(
                res.data.message ||
                "Failed to fetch SeaMiles rules"
            );
        }

        return {
            company_id:
                res.data.company_id ?? null,

            can_edit:
                res.data.can_edit === true,

            data:
                res.data.data,
        };

    } catch (error) {
        if (!signal?.aborted) {
            console.error(
                "getSeaMilesRules error:",
                error
            );
        }

        throw error;
    }
};



// ======================================================
// UPDATE GLOBAL OR COMPANY-SPECIFIC SEAMILES RULE
// ======================================================

export const updateSeaMilesRule = async (
    eventType: SeaMilesEventType,
    seamiles: number,
    companyId: string | null
): Promise<void> => {
    try {
        const res = await api.patch<
            SeaMilesResponse<unknown>
        >(
            `/api/seamiles/rules/${eventType}`,
            {
                seamiles,
            },
            {
                params: companyId
                    ? { companyId }
                    : {},
            }
        );

        if (!res.data.success) {
            throw new Error(
                res.data.message ||
                "Failed to update SeaMiles rule"
            );
        }

    } catch (error) {
        console.error(
            "updateSeaMilesRule error:",
            error
        );

        if (isAxiosError<{ message?: string }>(error)) {
            throw new Error(
                error.response?.data?.message ||
                "Failed to update SeaMiles rule"
            );
        }

        throw error;
    }
};


// ======================================================
// SEAMILES RESULTS SO FAR
// ======================================================

export interface SeaMilesResult {
    event_type: SeaMilesEventType;

    results_so_far: number;

    unique_users: number;

    total_seamiles: number;
}


// ======================================================
// SEAMILES RESULTS RESPONSE
// ======================================================

interface SeaMilesResultsResponse
    extends SeaMilesResponse<SeaMilesResult[]> {

    filters?: {
        companyId: string | null;
        shipId: number | null;
    };
}


// ======================================================
// GET SEAMILES RESULTS SO FAR
// ======================================================

export const getSeaMilesResults = async (
    query = "",
    signal?: AbortSignal
): Promise<SeaMilesResult[]> => {

    try {

        const filters = new URLSearchParams(query);

        const params = new URLSearchParams();

        const companyId = filters.get("companyId");
        const shipId = filters.get("shipId");

        if (companyId) {
            params.set("companyId", companyId);
        }

        if (shipId) {
            params.set("shipId", shipId);
        }

        const res = await api.get<SeaMilesResultsResponse>(
            "/api/seamiles/results",
            {
                params,
                signal,
            }
        );

        if (
            !res.data.success ||
            !Array.isArray(res.data.data)
        ) {
            throw new Error(
                res.data.message ||
                "Failed to fetch SeaMiles results"
            );
        }

        return res.data.data;

    } catch (error) {

        if (!signal?.aborted) {
            console.error(
                "getSeaMilesResults error:",
                error
            );
        }

        throw error;
    }
};


// ======================================================
// SEAMILES INFORMATION SECTION
// ======================================================

export type SeaMilesInformationSection =
    | "REWARDS"
    | "LIMITS";


// ======================================================
// INFORMATION SOURCE
// ======================================================

export type SeaMilesInformationSource =
    | "GLOBAL"
    | "COMPANY"
    | "COMPANY_OVERRIDE";


// ======================================================
// SEAMILES INFORMATION RECORD
// ======================================================

export interface SeaMilesInformation {

    id: string | number;

    company_id: string | null;

    global_information_id: string | number | null;

    section: SeaMilesInformationSection;

    title: string;

    description: string;

    source: SeaMilesInformationSource;

    created_at?: string | null;

    updated_at?: string | null;
}


// ======================================================
// REWARDS AND LIMITS DATA
// ======================================================

export interface SeaMilesInformationSections {

    rewards: SeaMilesInformation[];

    limits: SeaMilesInformation[];
}


// ======================================================
// COMPANY-WISE INFORMATION DATA
// ======================================================

export interface SeaMilesInformationData {

    company_id: string | null;

    can_edit: boolean;

    data: SeaMilesInformationSections;
}


// ======================================================
// INFORMATION API RESPONSE
// ======================================================

interface SeaMilesInformationResponse
    extends SeaMilesResponse<SeaMilesInformationSections> {

    company_id?: string | null;

    can_edit?: boolean;
}


// ======================================================
// CREATE INFORMATION PAYLOAD
// ======================================================

export interface CreateSeaMilesInformationPayload {

    section: SeaMilesInformationSection;

    title: string;

    description: string;
}


// ======================================================
// UPDATE INFORMATION PAYLOAD
// ======================================================

export interface UpdateSeaMilesInformationPayload {

    title?: string;

    description?: string;
}


// ======================================================
// DELETE INFORMATION RESPONSE
// ======================================================

interface DeleteSeaMilesInformationData {

    id: string | number;
}


// ======================================================
// INFORMATION API ERROR HANDLER
// ======================================================

const handleSeaMilesApiError = (
    error: unknown,
    fallbackMessage: string
): never => {

    if (
        isAxiosError<{ message?: string }>(error)
    ) {
        throw new Error(
            error.response?.data?.message ||
            fallbackMessage
        );
    }

    if (error instanceof Error) {
        throw error;
    }

    throw new Error(fallbackMessage);
};


// ======================================================
// GET COMPANY-WISE SEAMILES INFORMATION
// ======================================================

export const getSeaMilesInformation = async (
    companyId?: string | null,
    signal?: AbortSignal
): Promise<SeaMilesInformationData> => {

    try {

        const res = await api.get<
            SeaMilesInformationResponse
        >(
            "/api/seamiles/information",
            {
                params: companyId
                    ? { companyId }
                    : {},

                signal,
            }
        );

        if (
            !res.data.success ||
            !res.data.data ||
            !Array.isArray(res.data.data.rewards) ||
            !Array.isArray(res.data.data.limits)
        ) {
            throw new Error(
                res.data.message ||
                "Failed to fetch SeaMiles information"
            );
        }

        return {

            company_id:
                res.data.company_id ?? null,

            can_edit:
                res.data.can_edit === true,

            data: {
                rewards: res.data.data.rewards,
                limits: res.data.data.limits,
            },
        };

    } catch (error) {

        if (!signal?.aborted) {
            console.error(
                "getSeaMilesInformation error:",
                error
            );
        }

        throw error;
    }
};


// ======================================================
// CREATE GLOBAL OR COMPANY-SPECIFIC INFORMATION
// ======================================================

export const createSeaMilesInformation = async (
    payload: CreateSeaMilesInformationPayload,
    companyId?: string | null
): Promise<SeaMilesInformation> => {

    try {

        const res = await api.post<
            SeaMilesResponse<SeaMilesInformation>
        >(
            "/api/seamiles/information",

            {
                section: payload.section,
                title: payload.title.trim(),
                description: payload.description.trim(),
            },

            {
                params: companyId
                    ? { companyId }
                    : {},
            }
        );

        if (
            !res.data.success ||
            !res.data.data
        ) {
            throw new Error(
                res.data.message ||
                "Failed to add SeaMiles information"
            );
        }

        return res.data.data;

    } catch (error) {

        console.error(
            "createSeaMilesInformation error:",
            error
        );

        return handleSeaMilesApiError(
            error,
            "Failed to add SeaMiles information"
        );
    }
};


// ======================================================
// UPDATE GLOBAL OR COMPANY-SPECIFIC INFORMATION
// ======================================================

export const updateSeaMilesInformation = async (
    id: string | number,
    payload: UpdateSeaMilesInformationPayload,
    companyId?: string | null
): Promise<SeaMilesInformation> => {

    try {

        const body: UpdateSeaMilesInformationPayload = {};

        if (payload.title !== undefined) {
            body.title = payload.title.trim();
        }

        if (payload.description !== undefined) {
            body.description = payload.description.trim();
        }

        const res = await api.patch<
            SeaMilesResponse<SeaMilesInformation>
        >(
            `/api/seamiles/information/${encodeURIComponent(String(id))}`,

            body,

            {
                params: companyId
                    ? { companyId }
                    : {},
            }
        );

        if (
            !res.data.success ||
            !res.data.data
        ) {
            throw new Error(
                res.data.message ||
                "Failed to update SeaMiles information"
            );
        }

        return res.data.data;

    } catch (error) {

        console.error(
            "updateSeaMilesInformation error:",
            error
        );

        return handleSeaMilesApiError(
            error,
            "Failed to update SeaMiles information"
        );
    }
};


// ======================================================
// DELETE GLOBAL OR COMPANY-SPECIFIC INFORMATION
// ======================================================

export const deleteSeaMilesInformation = async (
    id: string | number,
    companyId?: string | null
): Promise<void> => {

    try {

        const res = await api.delete<
            SeaMilesResponse<DeleteSeaMilesInformationData>
        >(
            `/api/seamiles/information/${encodeURIComponent(String(id))}`,

            {
                params: companyId
                    ? { companyId }
                    : {},
            }
        );

        if (!res.data.success) {
            throw new Error(
                res.data.message ||
                "Failed to delete SeaMiles information"
            );
        }

    } catch (error) {

        console.error(
            "deleteSeaMilesInformation error:",
            error
        );

        return handleSeaMilesApiError(
            error,
            "Failed to delete SeaMiles information"
        );
    }
};