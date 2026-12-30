import { useState, useEffect } from 'react';
import api from '@/config/axios';
import { 
    MatrixRow, 
    DashboardData, 
    VesselReadiness, 
    UserClearance, 
    SeafarerListItem, 
    AdminFilters 
} from './types';
import type {

    // Common types
    BigIntId,
    CompetencyAdminFilters,
    CompetencyApiResponse,

    // Pillars and ranks
    PillarsData,
    CompetencyRanksData,
    PillarsAndRanksData,

    // Gaps and plans
    GapsOverviewData,
    GapSeafarerDetails,
    GapSeafarerFilters,
    GapSeafarersApiResponse,
    CreateDevelopmentPlanPayload,
    CreateDevelopmentPlanResult,
    DevelopmentPlan,
    DevelopmentPlanDetails,
    DevelopmentPlanFilters,
    DevelopmentPlansApiResponse,
    UpdateDevelopmentPlanPayload,

    // Sign-offs
    SignoffOverviewData,
    SignoffSeafarerFilters,
    SignoffSeafarersApiResponse,
    SignoffFilters,
    SignoffsApiResponse,
    CompetencySignoff,
    CompetencySignoffDetails,
    CreateSignoffPayload,
    DevelopmentPlanSignoffPayload,
    DevelopmentPlanSignoffResult

} from './types';
// ============================================================
// COMMON COMPETENCY API CONFIGURATION
// ============================================================

const MATRIX_BASE_URL = '/api/matrix';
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



// ============================================================
// BUILD QUERY PARAMETERS
// ============================================================

const buildCompetencyParams = <
    T extends CompetencyAdminFilters
>(
    filters?: T
) => {

    const params: Record<
        string,
        string | number | boolean
    > = {
        excludeTest: 'false'
    };

    Object.entries(filters ?? {}).forEach(
        ([key, value]) => {

            if (
                value === undefined ||
                value === null ||
                value === ''
            ) {
                return;
            }

            if (
                key === 'company_id' &&
                value === 'All Companies'
            ) {
                return;
            }

            if (
                key === 'ship_id' &&
                (
                    value === 'All Ships' ||
                    value === 'All Vessels'
                )
            ) {
                return;
            }

            if (
                typeof value === 'string' ||
                typeof value === 'number' ||
                typeof value === 'boolean'
            ) {

                params[key] =
                    key === 'excludeTest'
                        ? String(value)
                        : value;

            }

        }
    );

    return params;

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

// ============================================================
// COMMON API REQUEST HANDLER
// ============================================================

const executeCompetencyRequest = async <T>(
    request: () => Promise<{ data: T }>,
    errorMessage: string,
    signal?: AbortSignal
): Promise<T> => {

    try {

        const response = await request();

        const body = response.data;

        if (
            body &&
            typeof body === 'object' &&
            'success' in body &&
            body.success === false
        ) {

            const message =
                'message' in body &&
                typeof body.message === 'string'

                    ? body.message

                    : errorMessage;

            throw new Error(message);

        }

        return body;

    } catch (error) {

        if (!signal?.aborted) {

            console.error(
                errorMessage,
                error
            );

        }

        throw error;

    }

};


// ============================================================
// EXTRACT INNER RESPONSE DATA
// ============================================================

const extractCompetencyData = <T>(
    response: CompetencyApiResponse<T> | T
): T => {

    if (
        response &&
        typeof response === 'object' &&
        'data' in response
    ) {

        return (
            response as CompetencyApiResponse<T>
        ).data;

    }

    return response as T;

};

// ============================================================
// GET COMPETENCY PILLARS
// ============================================================

export const getCompetencyPillars = async (
    filters?: CompetencyAdminFilters,
    signal?: AbortSignal
): Promise<PillarsData> => {

    const response = await executeCompetencyRequest(

        () => api.get<
            CompetencyApiResponse<PillarsData>
        >(
            `${MATRIX_BASE_URL}/pillars`,
            {
                params: buildCompetencyParams(filters),
                signal
            }
        ),

        'Failed to fetch competency pillars',

        signal

    );

    return response.data;

};

// ============================================================
// GET COMPETENCY RANKS
// ============================================================

export const getCompetencyRanks = async (
    filters?: CompetencyAdminFilters,
    signal?: AbortSignal
): Promise<CompetencyRanksData> => {

    const response = await executeCompetencyRequest(

        () => api.get<
            CompetencyApiResponse<CompetencyRanksData>
        >(
            `${MATRIX_BASE_URL}/ranks`,
            {
                params: buildCompetencyParams(filters),
                signal
            }
        ),

        'Failed to fetch competency ranks',

        signal

    );

    return response.data;

};

// ============================================================
// GET PILLARS AND RANKS IN PARALLEL
// ============================================================

export const getPillarsAndRanks = async (
    filters?: CompetencyAdminFilters,
    signal?: AbortSignal
): Promise<PillarsAndRanksData> => {

    const [pillars, ranks] = await Promise.all([

        getCompetencyPillars(filters, signal),

        getCompetencyRanks(filters, signal)

    ]);

    return {
        pillars,
        ranks
    };

};

// ============================================================
// GET GAPS OVERVIEW
// ============================================================

export const getGapsOverview = async (
    filters?: CompetencyAdminFilters,
    signal?: AbortSignal
): Promise<GapsOverviewData> => {

    const response = await executeCompetencyRequest(

        () => api.get<
            CompetencyApiResponse<GapsOverviewData>
            | GapsOverviewData
        >(
            `${MATRIX_BASE_URL}/gaps/overview`,
            {
                params: buildCompetencyParams(filters),
                signal
            }
        ),

        'Failed to fetch gaps overview',

        signal

    );

    return extractCompetencyData(response);

};

// ============================================================
// GET SEAFARERS WITH COMPETENCY GAPS
// ============================================================

export const getGapSeafarers = async (
    filters?: GapSeafarerFilters,
    signal?: AbortSignal
): Promise<GapSeafarersApiResponse> => {

    return executeCompetencyRequest(

        () => api.get<GapSeafarersApiResponse>(
            `${MATRIX_BASE_URL}/gaps/seafarers`,
            {
                params: buildCompetencyParams(filters),
                signal
            }
        ),

        'Failed to fetch seafarer competency gaps',

        signal

    );

};

// ============================================================
// GET INDIVIDUAL SEAFARER GAPS
// ============================================================

export const getGapSeafarerDetails = async (
    userId: number,
    filters?: CompetencyAdminFilters,
    signal?: AbortSignal
): Promise<GapSeafarerDetails> => {

    const response = await executeCompetencyRequest(

        () => api.get<
            CompetencyApiResponse<GapSeafarerDetails>
            | GapSeafarerDetails
        >(
            `${MATRIX_BASE_URL}/gaps/seafarers/${userId}`,
            {
                params: buildCompetencyParams(filters),
                signal
            }
        ),

        'Failed to fetch seafarer gap details',

        signal

    );

    return extractCompetencyData(response);

};

// ============================================================
// CREATE DEVELOPMENT PLAN
// ============================================================

export const createDevelopmentPlan = async (
    payload: CreateDevelopmentPlanPayload,
    filters?: CompetencyAdminFilters
): Promise<CreateDevelopmentPlanResult> => {

    const response = await executeCompetencyRequest(

        () => api.post<
            CompetencyApiResponse<CreateDevelopmentPlanResult>
        >(
            `${MATRIX_BASE_URL}/development-plans`,
            payload,
            {
                params: buildCompetencyParams(filters)
            }
        ),

        'Failed to create development plan'

    );

    return response.data;

};


// ============================================================
// GET ALL DEVELOPMENT PLANS
// ============================================================

export const getDevelopmentPlans = async (
    filters?: DevelopmentPlanFilters,
    signal?: AbortSignal
): Promise<DevelopmentPlansApiResponse> => {

    return executeCompetencyRequest(

        () => api.get<DevelopmentPlansApiResponse>(
            `${MATRIX_BASE_URL}/development-plans`,
            {
                params: buildCompetencyParams(filters),
                signal
            }
        ),

        'Failed to fetch development plans',

        signal

    );

};


// ============================================================
// GET DEVELOPMENT PLAN BY ID
// ============================================================

export const getDevelopmentPlanById = async (
    planId: BigIntId,
    filters?: CompetencyAdminFilters,
    signal?: AbortSignal
): Promise<DevelopmentPlanDetails> => {

    const response = await executeCompetencyRequest(

        () => api.get<
            CompetencyApiResponse<DevelopmentPlanDetails>
            | DevelopmentPlanDetails
        >(
            `${MATRIX_BASE_URL}/development-plans/${
                encodeURIComponent(String(planId))
            }`,
            {
                params: buildCompetencyParams(filters),
                signal
            }
        ),

        'Failed to fetch development plan details',

        signal

    );

    return extractCompetencyData(response);

};

// ============================================================
// UPDATE DEVELOPMENT PLAN
// ============================================================

export const updateDevelopmentPlan = async (
    planId: BigIntId,
    payload: UpdateDevelopmentPlanPayload,
    filters?: CompetencyAdminFilters
): Promise<DevelopmentPlan> => {

    const response = await executeCompetencyRequest(

        () => api.patch<
            CompetencyApiResponse<DevelopmentPlan>
        >(
            `${MATRIX_BASE_URL}/development-plans/${
                encodeURIComponent(String(planId))
            }`,
            payload,
            {
                params: buildCompetencyParams(filters)
            }
        ),

        'Failed to update development plan'

    );

    return response.data;

};

// ============================================================
// CANCEL DEVELOPMENT PLAN
// ============================================================

export const cancelDevelopmentPlan = async (
    planId: BigIntId,
    filters?: CompetencyAdminFilters
): Promise<DevelopmentPlan> => {

    return updateDevelopmentPlan(

        planId,

        {
            status: 'cancelled'
        },

        filters

    );

};


// ============================================================
// GET SIGN-OFF OVERVIEW
// ============================================================

export const getSignoffOverview = async (
    filters?: CompetencyAdminFilters,
    signal?: AbortSignal
): Promise<SignoffOverviewData> => {

    const response = await executeCompetencyRequest(

        () => api.get<
            CompetencyApiResponse<SignoffOverviewData>
        >(
            `${MATRIX_BASE_URL}/signoffs/overview`,
            {
                params: buildCompetencyParams(filters),
                signal
            }
        ),

        'Failed to fetch sign-off overview',

        signal

    );

    return response.data;

};


// ============================================================
// GET SIGN-OFF SEAFARER OPTIONS
// ============================================================

export const getSignoffSeafarers = async (
    filters?: SignoffSeafarerFilters,
    signal?: AbortSignal
): Promise<SignoffSeafarersApiResponse> => {

    return executeCompetencyRequest(

        () => api.get<SignoffSeafarersApiResponse>(
            `${MATRIX_BASE_URL}/signoffs/seafarers`,
            {
                params: buildCompetencyParams(filters),
                signal
            }
        ),

        'Failed to fetch seafarer options',

        signal

    );

};

// ============================================================
// GET ALL SIGN-OFFS
// ============================================================

export const getSignoffs = async (
    filters?: SignoffFilters,
    signal?: AbortSignal
): Promise<SignoffsApiResponse> => {

    return executeCompetencyRequest(

        () => api.get<SignoffsApiResponse>(
            `${MATRIX_BASE_URL}/signoffs`,
            {
                params: buildCompetencyParams(filters),
                signal
            }
        ),

        'Failed to fetch competency sign-offs',

        signal

    );

};


// ============================================================
// GET SIGN-OFF BY ID
// ============================================================

export const getSignoffById = async (
    signoffId: BigIntId,
    filters?: CompetencyAdminFilters,
    signal?: AbortSignal
): Promise<CompetencySignoffDetails> => {

    const response = await executeCompetencyRequest(

        () => api.get<
            CompetencyApiResponse<CompetencySignoffDetails>
        >(
            `${MATRIX_BASE_URL}/signoffs/${
                encodeURIComponent(String(signoffId))
            }`,
            {
                params: buildCompetencyParams(filters),
                signal
            }
        ),

        'Failed to fetch sign-off details',

        signal

    );

    return response.data;

};


// ============================================================
// CREATE MANUAL SIGN-OFF
// ============================================================

export const createSignoff = async (
    payload: CreateSignoffPayload,
    filters?: CompetencyAdminFilters
): Promise<CompetencySignoff> => {

    const response = await executeCompetencyRequest(

        () => api.post<
            CompetencyApiResponse<CompetencySignoff>
        >(
            `${MATRIX_BASE_URL}/signoffs`,
            payload,
            {
                params: buildCompetencyParams(filters)
            }
        ),

        'Failed to create competency sign-off'

    );

    return response.data;

};


// ============================================================
// SIGN OFF AND COMPLETE DEVELOPMENT PLAN
// ============================================================

export const signoffDevelopmentPlan = async (
    planId: BigIntId,
    payload: DevelopmentPlanSignoffPayload,
    filters?: CompetencyAdminFilters
): Promise<DevelopmentPlanSignoffResult> => {

    const response = await executeCompetencyRequest(

        () => api.post<
            CompetencyApiResponse<DevelopmentPlanSignoffResult>
        >(
            `${MATRIX_BASE_URL}/development-plans/${
                encodeURIComponent(String(planId))
            }/signoff`,
            payload,
            {
                params: buildCompetencyParams(filters)
            }
        ),

        'Failed to sign off development plan'

    );

    return response.data;

};