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
    data: RecentUser[];
}

// Response used by the full-list page
export interface NewUsersResponse {
    success: boolean;
    count: number;
    data: RecentUser[];
}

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

// Dashboard: maximum 10 users from the last 7 days
export const getRecentUsers =
    async (): Promise<RecentUsersResponse> => {
        const response = await fetchAllRecentUsers();

        return {
            success: response.success,
            count: Math.min(response.data.length, 10),
            totalNewUsers: response.data.length,
            data: response.data.slice(0, 10),
        };
    };

// View All page: every user from the last 7 days, without a limit
export const getNewUsersLast7Days =
    async (): Promise<NewUsersResponse> => {
        return fetchAllRecentUsers();
    };