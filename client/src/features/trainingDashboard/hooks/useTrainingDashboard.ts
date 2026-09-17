import { useCallback, useEffect, useState } from "react";

import { getTrainingDashboard } from "../api/trainingDashboardApi";

import type {
    DashboardFilters,
    DashboardResponse,
} from "../types/trainingDashboard.types";

export function useTrainingDashboard(
    filters: DashboardFilters = {}
) {
    const [data, setData] = useState<DashboardResponse | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<unknown>(null);

    const fetchDashboard = useCallback(async () => {
        try {
            setIsLoading(true);
            setError(null);

            const dashboardData = await getTrainingDashboard(filters);

            setData(dashboardData);
        } catch (err) {
            console.error("Failed to load training dashboard:", err);
            setError(err);
        } finally {
            setIsLoading(false);
        }
    }, [filters.companyId, filters.shipId]);

    useEffect(() => {
        fetchDashboard();
    }, [fetchDashboard]);

    return {
        data,
        isLoading,
        error,
        refetch: fetchDashboard,
    };
}