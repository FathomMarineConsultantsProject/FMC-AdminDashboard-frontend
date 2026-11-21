import { useCallback, useEffect, useState } from "react";

import { getTrainingDashboard,getAssessmentDashboard  } from "../api/trainingDashboardApi";

import type {
    DashboardFilters,
    DashboardResponse,
    AssessmentDashboardResponse,
    AssessmentQueryFilters,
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



export function useAssessmentDashboard(
  filters: AssessmentQueryFilters = {}
) {
  const [data, setData] = useState<AssessmentDashboardResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<unknown>(null);

  const fetchDashboard = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const dashboardData = await getAssessmentDashboard(filters);

      setData(dashboardData);
    } catch (err) {
      console.error("Failed to load assessment dashboard:", err);
      setError(err);
    } finally {
      setIsLoading(false);
    }
  }, [
    filters.companyId,
    filters.shipId,
    filters.rank,
    filters.assessmentId,
    filters.attemptStatus,
    filters.passed,
    filters.search,
  ]);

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