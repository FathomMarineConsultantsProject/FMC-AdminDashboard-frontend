import api from "@/config/axios";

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