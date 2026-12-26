import api from "@/config/axios";
import type { Filters, LiveResponse } from "./types";

export interface Option {
  id: string;
  name: string;
}

export const fetchAnalyticsLive = async (f: Filters, fleetCompanyId: string): Promise<LiveResponse> => {
  const params: Record<string, string | number> = { months: f.months };
  if (f.companyId) params.companyId = f.companyId;
  if (f.shipId) params.shipId = f.shipId;
  // The company fleet section follows its own selector, defaulting to the page filter.
  const res = await api.get<LiveResponse>("/api/analytics-live", { params });
  if (fleetCompanyId && fleetCompanyId !== f.companyId) {
    const fleet = await api.get("/api/analytics-live/companyFleet", {
      params: { companyId: fleetCompanyId },
    });
    res.data.data.companyFleet = fleet.data.data;
  }
  return res.data;
};

export const fetchCompanyOptions = async (): Promise<Option[]> => {
  const res = await api.get("/companies/options");
  const rows: { company_id: string; company_name: string }[] = res.data?.rows ?? [];
  return rows.map((r) => ({ id: String(r.company_id), name: r.company_name }));
};

export const fetchShipOptions = async (companyId: string): Promise<Option[]> => {
  const res = await api.get("/ships/options", { params: companyId ? { company_id: companyId } : {} });
  const rows: { ship_id: number | string; ship_name: string }[] = res.data?.rows ?? [];
  return rows.map((r) => ({ id: String(r.ship_id), name: r.ship_name }));
};

// =====================================================
// SEAMILES INTERFACES
// =====================================================

export interface SeaMilesFilters {
    companyId?: string | null;
    shipId?: number | string | null;
    shipType?: string | null;
    rank?: string | null;
    crewStatus?: string | null;
    excludeTest?: boolean;
}

// =====================================================
// SEAMILES TIER
// =====================================================

export interface SeaMilesTier {
    tier_id: number;
    name: string;
    min_seamiles: number;
}

// =====================================================
// NEXT BEST ACTION
// =====================================================

export interface SeaMilesNextAction {
    title: string;
    type?: "TRAINING" | "ASSESSMENT";
    reference_id?: string | number;
    due_date?: string | null;
}

// =====================================================
// SEAFARER WALLET
// =====================================================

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

    // Recommended training or assessment

    next_best_action?: SeaMilesNextAction | null;
}

// =====================================================
// SHIP LEADERBOARD
// =====================================================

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

// =====================================================
// SEAMILES FLEET ANALYTICS
// =====================================================

export interface SeaMilesFleet {
    total_crew: number | null;

    active_crew_last_15_days: number | null;

    pending_training: number | null;

    not_ready_crew: number | null;

    readiness_total: number | null;

    leaderboard: ShipLeaderboard[];

    total_seamiles_earned?: number | null;

    total_seamiles_spent?: number | null;

    earned_this_month?: number | null;
}

// =====================================================
// GENERIC SEAMILES RESPONSE
// =====================================================

interface SeaMilesResponse<T> {
    success: boolean;
    data?: T;
    message?: string;
}

// =====================================================
// BUILD SEAMILES FILTER QUERY
// =====================================================

export const buildSeaMilesQuery = (
    filters?: SeaMilesFilters
): string => {
    const params = new URLSearchParams();

    if (filters?.companyId) {
        params.set("companyId", filters.companyId);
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
        params.set("shipType", filters.shipType);
    }

    if (filters?.rank) {
        params.set("rank", filters.rank);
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

// =====================================================
// GET CURRENT USER SEAMILES WALLET
// =====================================================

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

// =====================================================
// GET SEAMILES & TRAINING ENGAGEMENT
// =====================================================

export const getSeaMilesEngagement = async (
    query = "",
    signal?: AbortSignal
): Promise<SeaMilesFleet> => {
    try {
        const url = query
            ? `/api/analytics-live/seamiles?${query}`
            : "/api/analytics-live/seamiles";

        const res = await api.get<
            SeaMilesResponse<SeaMilesFleet>
        >(url, {
            signal,
        });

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