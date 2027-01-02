import api from "@/config/axios";

export interface RecentUser {
    user_id: number | string;
    full_name: string | null;
    seafarer_id: string | null;
    rank: string | null;
    username?: string | null;
    email: string | null;
    ship_id?: number | null;
    ship: string | null;
    company_id?: string | null;
    company: string | null;
    role_id?: number;
    added_on: string | null;
    last_updated: string | null;
}
// ============================================================
// RECENT USERS SUMMARY
// ============================================================

export interface RecentUsersSummary {
    totalUsers: number;

    totalCompanies: number;

    totalShips: number;

    companyName: string | null;

    registrationDate: string | null;

    allCrew: boolean;

    usersWithoutCompany: number;

    usersWithoutShip: number;
}
interface DayWiseUsersResponse {
    success: boolean;
    totalNewUsers?: number;
    days?: {
        date: string;
        count: number;
        users: RecentUser[];
    }[];
    count?: number;
    data?: RecentUser[];
}

// Normalized response used by the dashboard
export interface RecentUsersResponse {
    success: boolean;
    count: number;
    totalNewUsers: number;

    summary: RecentUsersSummary;

    data: RecentUser[];
}

// Response used by the full-list page
export interface NewUsersResponse {
    success: boolean;
    count: number;
    data: RecentUser[];
}
export interface RecentActivity {
    event_id: string;
    source: "activity_log" | "unity";
    activity_type: string | null;
    training_type: string | null;
    event_timestamp: string | null;
    payload: Record<string, unknown> | null;
    progress_percentage: number | null;
    is_completed: boolean | null;
    started_at: string | null;
    completed_at: string | null;
    sync_status: string | null;
    unity_data: Record<string, unknown> | null;
}

export interface RecentUserActivity {
    user_id: number | string;
    full_name: string | null;
    seafarer_id: string | null;
    rank: string | null;
    username: string | null;
    email: string | null;
    ship_id: number | string | null;
    ship: string | null;
    company_id: number | string | null;
    company: string | null;
    role_id: number;
    total_activities: number;
    last_activity_at: string | null;
    activities: RecentActivity[];
}

export interface RecentUserActivityResponse {
    success: boolean;
    message: string;
    total_users: number;
    data: RecentUserActivity[];
}
// ============================================================
// COMMON DASHBOARD RESPONSE
// ============================================================

export interface DashboardResponse<T> {
    success: boolean;
    message?: string;
    data: T;
}

export interface DashboardScope {
    role_id: number;
    company_id: string | null;
    all_companies: boolean;
}

// ============================================================
// TOP FOUR DASHBOARD KPIs
// ============================================================

export interface DashboardKPIData {
    open_incidents: number;
    incidents_without_training: number;

    training_pending: number;
    learners_with_assigned_training: number;

    active_modules: number;
    draft_modules: number;

    fleet_compliance: number | null;
    fully_ready_seafarers: number;
}

// ============================================================
// CRITICAL INCIDENTS
// ============================================================

// ============================================================
// DASHBOARD ALERT RULE TYPES
// ============================================================

export type DashboardAlertRuleKey =
    | "course_completion_days"
    | "contract_lookahead_days"
    | "ship_inactive_days";

export interface DashboardAlertRuleValues {
    course_completion_days: number;
    contract_lookahead_days: number;
    ship_inactive_days: number;
}

export type DashboardAlertRuleOptions = Record<
    DashboardAlertRuleKey,
    number[]
>;

export interface DashboardAlertRules
    extends DashboardAlertRuleValues {
    id: number;

    updated_by: number | null;

    created_at?: string;
    updated_at: string;
}

export interface DashboardAlertRulesData
    extends DashboardAlertRules {
    can_edit: boolean;

    allowed_options: DashboardAlertRuleOptions;
}

// ============================================================
// DASHBOARD ALERT PRIORITY
// ============================================================

export interface DashboardAlertPriority {
    severity: number | null;
    urgency: number | null;
    reach: number | null;

    score: number | null;

    urgency_days: number | null;

    affected_seafarers: number | null;
    total_seafarers: number | null;
}

// ============================================================
// CRITICAL INCIDENTS
// ============================================================

export interface DashboardCriticalIncident {
    incident_id: string;

    title: string;
    severity: string;
    status: string;

    occurred_at: string | null;
    created_at: string | null;

    company_id?: string | null;
    company_name?: string | null;

    ship_id?: number | string | null;
    ship_name?: string | null;
}

export interface CriticalIncidentsData {
    scope?: DashboardScope;

    total_count: number;

    oldest_incident_at: string | null;
    oldest_incident_days: number | null;

    identifiable_vessel_count: number;

    affected_seafarers: number | null;

    total_seafarers: number;

    reach_basis: string;

    incidents: DashboardCriticalIncident[];

    priority: DashboardAlertPriority | null;

    generated_at: string;
}

// ============================================================
// ALERT-RELATED SHIP DETAILS
// ============================================================

export interface DashboardAlertShip {
    ship_id: number | string;
    ship_name: string;

    company_id: string | null;

    training_assigned: number;
    training_completed: number;

    overdue_assignments: number;

    oldest_overdue_assignment: string | null;

    last_training_activity_at: string | null;
}

// ============================================================
// GENERAL ALERTS
// ============================================================

export interface DashboardAlert {
    key: string;

    title: string;
    description: string;

    count: number;

    severity:
        | "critical"
        | "high"
        | "medium"
        | "low";

    unit: string;

    // Returned for ship-related alerts.
    ships?: DashboardAlertShip[];

    // Numerical alert priority.
    priority?: DashboardAlertPriority;
}

export interface GeneralAlertsData {
    scope: DashboardScope;

    rules: DashboardAlertRuleValues;

    total_seafarers: number;

    total_alerts: number;

    alerts: DashboardAlert[];

    generated_at: string;
}

// ============================================================
// DASHBOARD RANKED ALERT
// ============================================================

export interface DashboardRankedAlert
    extends DashboardAlertPriority {
    rank: number | null;

    key: string;

    title: string;
    description?: string;

    category:
        | "exceptions"
        | "failed_syncs"
        | "overdue_training";

    count: number;

    unit: string;

    reach_basis?: string;
}

// ============================================================
// DASHBOARD ALERT RANKINGS RESPONSE
// ============================================================

export interface DashboardAlertRankingsData {
    scope: DashboardScope;

    rules: DashboardAlertRules & {
        can_edit: boolean;
    };

    allowed_rule_options: DashboardAlertRuleOptions;

    scoring: {
        max_severity: number;
        max_urgency: number;
        max_reach: number;
        max_score: number;
    };

    total_seafarers: number;

    total_alerts: number;

    filter_counts: {
        everything: number;
        exceptions: number;
        failed_syncs: number;
        overdue_training: number;
    };

    highest_priority_alert: DashboardRankedAlert | null;

    rankings: DashboardRankedAlert[];

    generated_at: string;
}

// ============================================================
// LATEST TRAINING
// ============================================================

export interface DashboardTraining {
    id: number | string;
    title: string;
    department: string | null;
    status: string | null;
    company_id: string | null;
    ship_id: number | string | null;
    created_at: string | null;
    contents_count: number;
}

export interface LatestTrainingData {
    scope: DashboardScope;
    total_courses: number;
    latest_courses: DashboardTraining[];
}

// ============================================================
// FLEET IN NUMBERS - READINESS KPI
// ============================================================

export interface FleetReadinessKPI {
    total_seafarers: number;
    fully_ready: number;
    conditionally_ready: number;
    not_ready: number;
    assessed_seafarers: number;
    fully_ready_percentage: number;
}

// ============================================================
// FLEET IN NUMBERS - TRAINING KPI
// ============================================================

export interface FleetTrainingKPI {
    total_assigned: number;
    total_completed: number;
    completion_percentage: number;
}

// ============================================================
// FLEET IN NUMBERS - ACTIVE LEARNERS KPI
// ============================================================

export interface FleetActiveLearnersKPI {
    active_learners: number;
    total_seafarers: number;
    total_courses: number;
    total_assessments: number;
    active_percentage: number;
}

// ============================================================
// TRAINING COMPLETION BY SHIP
// ============================================================

export interface ShipTrainingCompletion {
    ship_id: number | string;
    ship_name: string;
    company_id: string | null;
    company_name: string | null;

    training_assigned: number;
    training_completed: number;
    assigned_learners: number;

    completion_percentage: number;
    last_training_activity_at: string | null;
}

// ============================================================
// COMPETENCY GAPS
// ============================================================

export interface CompetencyGap {
    key: string;
    domain: string;
    score: number;
    status: "green" | "amber" | "red";
}

// ============================================================
// VESSEL READINESS
// ============================================================

export interface VesselReadiness {
    ship_id: number | string;
    ship_name: string;
    company_id: string | null;
    company_name: string | null;

    total_crew: number;
    assessed_crew: number;

    readiness_percentage: number;
}

// ============================================================
// COMPLETE FLEET IN NUMBERS RESPONSE
// ============================================================

export interface FleetInNumbersData {
    scope: DashboardScope;

    kpis: {
        fully_ready_seafarers: FleetReadinessKPI;
        training_completion: FleetTrainingKPI;
        active_learners: FleetActiveLearnersKPI;
    };

    training_completion_by_ship: ShipTrainingCompletion[];

    competency_gaps: CompetencyGap[];

    most_ready_vessels: VesselReadiness[];

    calculation_basis?: Record<string, unknown>;

    generated_at: string;
}
// ============================================================
// DASHBOARD SUBSCRIPTION TYPES
// ============================================================

export interface DashboardSubscriptionRequest {
    request_id: string;
    company_id: string;
    company_name: string | null;
    requested_at: string;
    waiting_days: number;
    status: "pending";
}

export interface DashboardSubscription {
    subscription_id: string;
    company_id: string;
    company_name: string | null;
    start_date: string;
    end_date: string;
    status: "active" | "expired";
}

export interface DashboardSubscriptionData {
    pending_count: number;
    pending_requests: DashboardSubscriptionRequest[];
    recent_subscriptions: DashboardSubscription[];
}

// ============================================================
// GET DASHBOARD SUBSCRIPTION REQUESTS
// ============================================================

export const getDashboardSubscriptionRequests = async (
    signal?: AbortSignal
): Promise<DashboardSubscriptionData> => {
    const response = await api.get<
        DashboardResponse<DashboardSubscriptionData>
    >(
        "/api/dashboard/subscription-requests",
        { signal }
    );

    return response.data.data;
};

// ============================================================
// APPROVE SUBSCRIPTION REQUEST
// ============================================================

export const approveDashboardSubscriptionRequest = async (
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

// ============================================================
// DECLINE SUBSCRIPTION REQUEST
// ============================================================

export const declineDashboardSubscriptionRequest = async (
    requestId: string,
    adminNotes?: string
) => {
    const response = await api.post(
        `/api/subscriptions/admin/requests/${requestId}/reject`,
        { adminNotes }
    );

    return response.data;
};
// Fetch and normalize the existing day-wise API response
const fetchAllRecentUsers = async (): Promise<NewUsersResponse> => {
    const response = await api.get<DayWiseUsersResponse>(
        "/api/dashboard/users/recent"
    );

    const payload = response.data;

    const users: RecentUser[] = Array.isArray(payload.data)
        ? payload.data
        : Array.isArray(payload.days)
            ? payload.days.flatMap((day) => day.users ?? [])
            : [];

    // Sort newest registrations first
    users.sort((a, b) => {
        const dateA = a.added_on
            ? new Date(a.added_on).getTime()
            : 0;

        const dateB = b.added_on
            ? new Date(b.added_on).getTime()
            : 0;

        return dateB - dateA;
    });

    return {
        success: payload.success,
        count: users.length,
        data: users,
    };
};
// ============================================================
// BUILD RECENT USERS SUMMARY
// ============================================================

const buildRecentUsersSummary = (
    users: RecentUser[]
): RecentUsersSummary => {

    const totalUsers = users.length;

    // ========================================================
    // NO RECENT USERS
    // ========================================================

    if (totalUsers === 0) {
        return {
            totalUsers: 0,
            totalCompanies: 0,
            totalShips: 0,
            companyName: null,
            registrationDate: null,
            allCrew: false,
            usersWithoutCompany: 0,
            usersWithoutShip: 0,
        };
    }

    // ========================================================
    // DISTINCT COMPANIES AND SHIPS
    // ========================================================

    const companyIds = new Set<string>();

    const shipIds = new Set<string>();

    const registrationDates = new Set<string>();

    let usersWithoutCompany = 0;

    let usersWithoutShip = 0;

    let usersWithoutRegistrationDate = 0;

    for (const user of users) {

        // Company ID

        const companyId =
            user.company_id == null
                ? ""
                : String(user.company_id).trim();

        if (companyId) {
            companyIds.add(companyId);
        } else {
            usersWithoutCompany++;
        }

        // Ship ID

        const shipId =
            user.ship_id == null
                ? ""
                : String(user.ship_id).trim();

        if (shipId) {
            shipIds.add(shipId);
        } else {
            usersWithoutShip++;
        }

        // Registration date

        if (user.added_on) {
            const date = new Date(user.added_on);

            if (!Number.isNaN(date.getTime())) {

                const year = date.getFullYear();

                const month = String(
                    date.getMonth() + 1
                ).padStart(2, "0");

                const day = String(
                    date.getDate()
                ).padStart(2, "0");

                registrationDates.add(
                    `${year}-${month}-${day}`
                );

            } else {
                usersWithoutRegistrationDate++;
            }

        } else {
            usersWithoutRegistrationDate++;
        }
    }

    // ========================================================
    // CHECK WHETHER ALL USERS BELONG TO ONE COMPANY
    // ========================================================

    const isSingleCompany =
        companyIds.size === 1 &&
        usersWithoutCompany === 0;

    const companyName =
        isSingleCompany

            ? users.find(
                (user) =>
                    Boolean(user.company?.trim())
            )?.company?.trim() ?? null

            : null;

    // ========================================================
    // CHECK WHETHER ALL USERS REGISTERED ON THE SAME DATE
    // ========================================================

    const isSingleRegistrationDate =
        registrationDates.size === 1 &&
        usersWithoutRegistrationDate === 0;

    const registrationDate =
        isSingleRegistrationDate

            ? Array.from(registrationDates)[0]

            : null;

    // ========================================================
    // CHECK WHETHER ALL USERS ARE CREW OR MASTERS
    // ========================================================

    const allCrew = users.every((user) => {

        const roleId = Number(user.role_id);

        const rank = String(user.rank ?? "")
            .trim()
            .toUpperCase();

        return (
            roleId === 4 ||

            (
                roleId === 3 &&

                ["MASTER", "MSTR", "CAPTAIN"].includes(rank)
            )
        );
    });

    // ========================================================
    // RETURN SUMMARY
    // ========================================================

    return {
        totalUsers,

        totalCompanies:
            companyIds.size,

        totalShips:
            shipIds.size,

        companyName,

        registrationDate,

        allCrew,

        usersWithoutCompany,

        usersWithoutShip,
    };
};
// ============================================================
// GET RECENT USERS FOR DASHBOARD
// ============================================================

export const getRecentUsers =
    async (): Promise<RecentUsersResponse> => {

        const response =
            await fetchAllRecentUsers();

        if (!response.success) {
            throw new Error(
                "Unable to fetch recently added users."
            );
        }

        // Calculate summary using ALL recent users.

        const summary =
            buildRecentUsersSummary(response.data);

        // Only display the first ten users on the dashboard.

        const recentUsers =
            response.data.slice(0, 10);

        return {
            success: response.success,

            count: recentUsers.length,

            totalNewUsers: response.data.length,

            summary,

            data: recentUsers,
        };
    };

// View All page: every user from the last 7 days, without a limit
export const getNewUsersLast7Days =
    async (): Promise<NewUsersResponse> => {
        return fetchAllRecentUsers();
    };

    // Fetch users with activity in the last 15 days
export const getUsersWithRecentActivity =
    async (): Promise<RecentUserActivityResponse> => {
        const response = await api.get<RecentUserActivityResponse>(
            "/api/dashboard/users/recent-activity"
        );

        return response.data;
    };


// Get training assigned to the logged-in user
export const getMyAssignedCourses = async (
    signal?: AbortSignal
) => {
    try {
        const response = await api.get(
            "/api/courses/my-assigned",
            { signal }
        );

        return response.data;

    } catch (error) {
        if (!signal?.aborted) {
            console.error("Error fetching assigned training:", error);
        }

        throw error;
    }
};

// Get assessments assigned to the logged-in user
export const getAssignedAssessments = async (
    signal?: AbortSignal
) => {
    try {
        const response = await api.get(
            "/assessments/assigned",
            { signal }
        );

        return response.data;

    } catch (error) {
        if (!signal?.aborted) {
            console.error("Error fetching assigned assessments:", error);
        }

        throw error;
    }
};

// ============================================================
// GET TOP FOUR DASHBOARD KPIs
// ============================================================

export const getDashboardKPIs = async (
    signal?: AbortSignal
): Promise<DashboardKPIData> => {
    const response = await api.get<
        DashboardResponse<DashboardKPIData>
    >(
        "/api/dashboard/kpis",
        { signal }
    );

    return response.data.data;
};

// ============================================================
// GET CRITICAL INCIDENTS WITHOUT TRAINING
// ============================================================

export const getCriticalIncidents = async (
    signal?: AbortSignal
): Promise<CriticalIncidentsData> => {
    const response = await api.get<
        DashboardResponse<CriticalIncidentsData>
    >(
        "/api/dashboard/critical-incidents",
        { signal }
    );

    if (!response.data.success) {
        throw new Error(
            response.data.message ||
                "Unable to load critical incidents."
        );
    }

    return response.data.data;
};

// ============================================================
// GET GENERAL ALERTS
// ============================================================

export const getGeneralAlerts = async (
    signal?: AbortSignal
): Promise<GeneralAlertsData> => {
    const response = await api.get<
        DashboardResponse<GeneralAlertsData>
    >(
        "/api/dashboard/general-alerts",
        { signal }
    );

    if (!response.data.success) {
        throw new Error(
            response.data.message ||
                "Unable to load general alerts."
        );
    }

    return response.data.data;
};

// ============================================================
// GET LATEST FIVE TRAINING COURSES
// ============================================================

export const getLatestDashboardTraining = async (
    signal?: AbortSignal
): Promise<LatestTrainingData> => {
    const response = await api.get<
        DashboardResponse<LatestTrainingData>
    >(
        "/api/dashboard/latest-training",
        { signal }
    );

    return response.data.data;
};

// ============================================================
// GET FLEET IN NUMBERS
// ============================================================

export const getFleetInNumbers = async (
    signal?: AbortSignal
): Promise<FleetInNumbersData> => {
    const response = await api.get<
        DashboardResponse<FleetInNumbersData>
    >(
        "/api/dashboard/fleet-in-numbers",
        { signal }
    );

    return response.data.data;
};

// ============================================================
// REQUEST TRAINING FOR AN INCIDENT
// ============================================================

export type DashboardTrainingFormat =
    | "2D"
    | "3D"
    | "Immersive";

export const requestDashboardIncidentTraining = async (
    incidentId: string,
    trainingFormats: DashboardTrainingFormat[]
) => {
    const response = await api.post(
        `/incidents/${encodeURIComponent(incidentId)}/request-training`,
        {
            training_formats: trainingFormats,
        }
    );

    return response.data;
};


// ============================================================
// BULK INCIDENT TRAINING REQUEST
// ============================================================

export interface BulkIncidentTrainingRequest {
    request_id: number | string;

    incident_id: string;

    requested_by: number;

    requested_by_name: string;

    company_id: string | null;

    role_id: number;

    training_formats: string[];

    status: string;

    requested_at: string;
}

export interface BulkIncidentTrainingResponse {
    success: boolean;

    message: string;

    data: {
        total_requested: number;

        eligible_incidents: number;

        successfully_requested: number;

        already_requested: number;

        ineligible_incidents: number;

        failed: number;

        training_formats: string[];

        requested_incidents: BulkIncidentTrainingRequest[];
    };
}

export const requestBulkIncidentTraining = async (
    incidentIds: string[]
): Promise<BulkIncidentTrainingResponse> => {
    const response = await api.post<BulkIncidentTrainingResponse>(
        "/incidents/request-training/bulk",
        {
            incident_ids: incidentIds,
        }
    );

    return response.data;
};


// ============================================================
// BULK INCIDENT TRAINING REQUEST
// ============================================================

// export interface BulkIncidentTrainingResponse {
//     success: boolean;
//     message: string;
//     data: {
//         total_requested: number;
//         eligible_incidents: number;
//         successfully_requested: number;
//         already_requested: number;
//         ineligible_incidents: number;
//         failed: number;
//         training_formats: string[];
//     };
// }

export const requestOperationalIncidentTraining = async (
    incidentIds: string[]
): Promise<BulkIncidentTrainingResponse> => {
    const response = await api.post<BulkIncidentTrainingResponse>(
        "/incidents/request-training/bulk",
        {
            incident_ids: incidentIds,
        }
    );

    if (!response.data.success) {
        throw new Error(response.data.message);
    }

    return response.data;
};

// ============================================================
// GET DASHBOARD ALERT RULES
// ============================================================

export const getDashboardAlertRules = async (
    signal?: AbortSignal
): Promise<DashboardAlertRulesData> => {
    const response = await api.get<
        DashboardResponse<DashboardAlertRulesData>
    >(
        "/api/dashboard/alert-rules",
        { signal }
    );

    if (!response.data.success) {
        throw new Error(
            response.data.message ||
                "Unable to load dashboard alert rules."
        );
    }

    return response.data.data;
};

// ============================================================
// UPDATE DASHBOARD ALERT RULES
// ============================================================

export const updateDashboardAlertRules = async (
    payload: Partial<DashboardAlertRuleValues>
): Promise<DashboardAlertRules> => {
    const response = await api.patch<
        DashboardResponse<DashboardAlertRules>
    >(
        "/api/dashboard/alert-rules",
        payload
    );

    if (!response.data.success) {
        throw new Error(
            response.data.message ||
                "Unable to update dashboard alert rules."
        );
    }

    return response.data.data;
};


// ============================================================
// GET DASHBOARD ALERT RANKINGS
// ============================================================

export const getDashboardAlertRankings = async (
    signal?: AbortSignal
): Promise<DashboardAlertRankingsData> => {
    const response = await api.get<
        DashboardResponse<DashboardAlertRankingsData>
    >(
        "/api/dashboard/alert-rankings",
        { signal }
    );

    if (!response.data.success) {
        throw new Error(
            response.data.message ||
                "Unable to load dashboard alert rankings."
        );
    }

    return response.data.data;
};