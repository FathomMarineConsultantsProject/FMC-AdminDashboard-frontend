import { useState, useEffect } from 'react';
import api from '../../../config/axios';
import { 
    MatrixRow, 
    DashboardData, 
    VesselReadiness, 
    UserClearance, 
    SeafarerListItem, 
    AdminFilters 
} from '../types';

// ==============================================================================
// 1. GET LOGGED IN USER MATRIX (Role 4)
// ==============================================================================
export const useMyMatrix = () => {
    const [data, setData] = useState<MatrixRow | null>(null); 
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let isMounted = true;
        const fetchMyMatrix = async () => {
            setLoading(true);
            try {
                const response = await api.get('/api/matrix/my-matrix');
                if (isMounted) setData(response.data.data || null);
            } catch (error) {
                console.error("Failed to fetch my matrix:", error);
            } finally {
                if (isMounted) setLoading(false);
            }
        };

        fetchMyMatrix();
        return () => { isMounted = false; };
    }, []); 

    return { data, loading };
};

// ==============================================================================
// 2. GET EXECUTIVE DASHBOARD (Roles 1, 2, 3)
// ==============================================================================
export const useExecutiveDashboard = (filters?: AdminFilters) => {
    const [data, setData] = useState<DashboardData | null>(null); 
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let isMounted = true;
        const fetchDashboard = async () => {
            setLoading(true);
            try {
                const params: AdminFilters = {};
                if (filters?.company_id) params.company_id = filters.company_id;
                if (filters?.ship_id) params.ship_id = filters.ship_id;

                const response = await api.get('/api/matrix/dashboard', { params });
                if (isMounted) setData(response.data.data || null);
            } catch (error) {
                console.error("Failed to fetch dashboard data:", error);
            } finally {
                if (isMounted) setLoading(false);
            }
        };

        fetchDashboard();
        return () => { isMounted = false; };
    }, [filters?.company_id, filters?.ship_id]); 

    return { data, loading };
};

// ==============================================================================
// 3. GET VESSEL READINESS BREAKDOWN (Roles 1, 2, 3)
// ==============================================================================
export const useVesselReadiness = (filters?: AdminFilters) => {
    const [data, setData] = useState<VesselReadiness[]>([]); 
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let isMounted = true;
        const fetchVessels = async () => {
            setLoading(true);
            try {
                const params: AdminFilters = {};
                if (filters?.company_id) params.company_id = filters.company_id;
                if (filters?.ship_id) params.ship_id = filters.ship_id;

                const response = await api.get('/api/matrix/vessels', { params });
                if (isMounted) setData(response.data.data || []);
            } catch (error) {
                console.error("Failed to fetch vessel readiness:", error);
            } finally {
                if (isMounted) setLoading(false);
            }
        };

        fetchVessels();
        return () => { isMounted = false; };
    }, [filters?.company_id, filters?.ship_id]); 

    return { data, loading };
};

// ==============================================================================
// 4. GET SEAFARERS LIST BY STATUS (Roles 1, 2, 3)
// ==============================================================================
export const useSeafarersList = (filters?: AdminFilters & { status?: string }) => {
    const [data, setData] = useState<SeafarerListItem[]>([]); 
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let isMounted = true;
        const fetchSeafarers = async () => {
            setLoading(true);
            try {
                const params: any = {};
                if (filters?.company_id) params.company_id = filters.company_id;
                if (filters?.ship_id) params.ship_id = filters.ship_id;
                if (filters?.status) params.status = filters.status; // 'ready', 'conditionally_ready', 'not_ready'

                const response = await api.get('/api/matrix/seafarers', { params });
                if (isMounted) setData(response.data.data || []);
            } catch (error) {
                console.error("Failed to fetch seafarers:", error);
            } finally {
                if (isMounted) setLoading(false);
            }
        };

        fetchSeafarers();
        return () => { isMounted = false; };
    }, [filters?.company_id, filters?.ship_id, filters?.status]); 

    return { data, loading };
};

// ==============================================================================
// 5. GET USER CLEARANCE STATUS (Roles 1, 2, 3, 4)
// ==============================================================================
export const useUserClearance = (userId: string | number | undefined) => {
    const [data, setData] = useState<UserClearance | null>(null); 
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!userId) return; // Don't fetch if no ID is provided

        let isMounted = true;
        const fetchClearance = async () => {
            setLoading(true);
            try {
                const response = await api.get(`/api/matrix/clearance/${userId}`);
                if (isMounted) setData(response.data.data || null);
            } catch (error) {
                console.error("Failed to fetch user clearance:", error);
            } finally {
                if (isMounted) setLoading(false);
            }
        };

        fetchClearance();
        return () => { isMounted = false; };
    }, [userId]); 

    return { data, loading };
};

// ==============================================================================
// 6. GET SPECIFIC USER MATRIX (Roles 1, 2, 3)
// ==============================================================================
export const useUserMatrixById = (userId: string | number | undefined) => {
    const [data, setData] = useState<MatrixRow | null>(null); 
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!userId) return; 

        let isMounted = true;
        const fetchUserMatrix = async () => {
            setLoading(true);
            try {
                const response = await api.get(`/api/matrix/user/${userId}`);
                if (isMounted) setData(response.data.data || null);
            } catch (error) {
                console.error("Failed to fetch specific user matrix:", error);
            } finally {
                if (isMounted) setLoading(false);
            }
        };

        fetchUserMatrix();
        return () => { isMounted = false; };
    }, [userId]); 

    return { data, loading };
};