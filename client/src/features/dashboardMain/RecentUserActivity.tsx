
import { useEffect, useMemo, useState } from "react";
import {getUsersWithRecentActivity} from './api'
import {
    Activity,
    Building2,
    X,
} from "lucide-react";

interface ActivityItem {
    event_id: string;
    source: string;
    activity_type: string;
    training_type: string | null;
    event_timestamp: string;
    progress_percentage: number | null;
    is_completed: boolean | null;
    started_at: string | null;
    completed_at: string | null;
    sync_status: string | null;
    unity_data: Record<string, any> | null;
    payload: Record<string, any> | null;
}

interface RecentActivityUser {
    user_id: string;
    full_name: string;
    seafarer_id: string | null;
    rank: string | null;
    username: string | null;
    email: string | null;
    ship_id: string | null;
    ship: string | null;
    company_id: string | null;
    company: string | null;
    role_id: number;
    total_activities: number;
    last_activity_at: string;
    activities: ActivityItem[];
}



interface Props {
    roleId: number;
}


const RecentUserActivity = ({ roleId }: Props) => {
    const [users, setUsers] = useState<RecentActivityUser[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [selectedCompany, setSelectedCompany] = useState("all");
    const [selectedUser, setSelectedUser] =
        useState<RecentActivityUser | null>(null);

    useEffect(() => {
    const fetchActivity = async () => {
        try {
            setLoading(true);
            setError(null);

            const response = await getUsersWithRecentActivity();

            setUsers((response.data ?? []) as RecentActivityUser[]);
        } catch (err) {
            console.error("Failed to fetch recent user activity:", err);
            setError("Failed to load recent user activity.");
        } finally {
            setLoading(false);
        }
    };

    fetchActivity();
}, []);

    // Unique companies for Superadmin.
    const companies = useMemo(() => {
        const uniqueCompanies = new Map<string, string>();

        users.forEach((user) => {
            if (user.company_id && user.company) {
                uniqueCompanies.set(
                    String(user.company_id),
                    user.company
                );
            }
        });

        return Array.from(uniqueCompanies.entries()).map(
            ([id, name]) => ({ id, name })
        );
    }, [users]);

    // Admin receives only their company from the backend.
    // Superadmin can filter across all companies.
    const filteredUsers = useMemo(() => {
        if (roleId !== 1 || selectedCompany === "all") {
            return users;
        }

        return users.filter(
            (user) => String(user.company_id) === selectedCompany
        );
    }, [users, roleId, selectedCompany]);

    const formatDate = (date: string | null) => {
        if (!date) return "—";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) return "—";

        return parsedDate.toLocaleString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    const getRelativeTime = (date: string) => {
        const timestamp = new Date(date).getTime();

        if (Number.isNaN(timestamp)) return "—";

        const diff = Date.now() - timestamp;
        const minutes = Math.floor(diff / 60000);

        if (minutes < 1) return "Just now";
        if (minutes < 60) return `${minutes} min ago`;

        const hours = Math.floor(minutes / 60);

        if (hours < 24) return `${hours} hr ago`;

        const days = Math.floor(hours / 24);

        if (days < 30) return `${days} days ago`;

        return formatDate(date);
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center py-16">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
                <span className="ml-3 text-sm text-gray-500">
                    Loading recent activity...
                </span>
            </div>
        );
    }

    if (error) {
        return (
            <div className="rounded-lg border border-red-200 bg-red-50 p-5 text-sm text-red-600">
                {error}
            </div>
        );
    }

    return (
        <>
            <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 px-5 py-4">
                    <div>
                        <h2 className="text-lg font-semibold text-gray-800">
                            Recent User Activity
                        </h2>
                        <p className="mt-1 text-sm text-gray-500">
                            Users active within the last 15 days
                        </p>
                    </div>

                    {roleId === 1 && (
                        <div className="relative">
                            <Building2
                                size={16}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                            />

                            <select
                                value={selectedCompany}
                                onChange={(e) => setSelectedCompany(e.target.value)}
                                className="rounded-lg border border-gray-300 bg-white py-2 pl-9 pr-9 text-sm text-gray-700 outline-none focus:border-blue-500"
                            >
                                <option value="all">All Companies</option>

                                {companies.map((company) => (
                                    <option key={company.id} value={company.id}>
                                        {company.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                    )}
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full min-w-[950px] text-left">
                        <thead className="bg-gray-50">
                            <tr className="border-b border-gray-200 text-xs font-semibold uppercase tracking-wide text-gray-500">
                                <th className="px-5 py-3">User</th>
                                <th className="px-5 py-3">Rank</th>
                                <th className="px-5 py-3">Company</th>
                                {/* <th className="px-5 py-3">Ship</th> */}
                                <th className="px-5 py-3 text-center">
                                    Activities
                                </th>
                                <th className="px-5 py-3">Last Active</th>
                                {/* <th className="px-5 py-3 text-center">
                                    Details
                                </th> */}
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-gray-100">
                            {filteredUsers.length > 0 ? (
                                filteredUsers.map((user) => (
                                    <tr
                                        key={user.user_id}
                                        className="cursor-pointer transition-colors hover:bg-blue-50/50"
                                        onClick={() => setSelectedUser(user)}
                                    >
                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-100 text-sm font-semibold text-blue-700">
                                                    {user.full_name?.charAt(0)?.toUpperCase() || "U"}
                                                </div>

                                                <div>
                                                    <p className="text-sm font-medium text-gray-800">
                                                        {user.full_name || "Unknown User"}
                                                    </p>
                                                    <p className="text-xs text-gray-500">
                                                        {user.seafarer_id || user.username || user.email || "—"}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>

                                        <td className="px-5 py-4 text-sm text-gray-600">
                                            {user.rank || "—"}
                                        </td>

                                        <td className="px-5 py-4 text-sm text-gray-600">
                                            {user.company || "—"}
                                        </td>

                                        {/* <td className="px-5 py-4">
                                            <div className="flex items-center gap-2 text-sm text-gray-600">
                                                <Ship size={15} className="text-gray-400" />
                                                {user.ship || "—"}
                                            </div>
                                        </td> */}

                                        <td className="px-5 py-4 text-center">
                                            <span className="inline-flex min-w-9 items-center justify-center rounded-full bg-blue-50 px-3 py-1 text-sm font-semibold text-blue-700">
                                                {user.total_activities}
                                            </span>
                                        </td>

                                        <td className="px-5 py-4">
                                            <div className="text-sm font-medium text-gray-700">
                                                {getRelativeTime(user.last_activity_at)}
                                            </div>
                                            <div className="mt-1 text-xs text-gray-400">
                                                {formatDate(user.last_activity_at)}
                                            </div>
                                        </td>

                                        {/* <td className="px-5 py-4 text-center">
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    setSelectedUser(user);
                                                }}
                                                className="rounded-lg px-3 py-1.5 text-sm font-medium text-blue-600 hover:bg-blue-50"
                                            >
                                                View
                                            </button>
                                        </td> */}
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td
                                        colSpan={7}
                                        className="px-5 py-14 text-center"
                                    >
                                        <Activity
                                            size={32}
                                            className="mx-auto mb-3 text-gray-300"
                                        />
                                        <p className="text-sm font-medium text-gray-600">
                                            No recent activity found
                                        </p>
                                        <p className="mt-1 text-xs text-gray-400">
                                            No users have recorded activity in this period.
                                        </p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="border-t border-gray-100 px-5 py-3 text-xs text-gray-500">
                    Showing {filteredUsers.length} users
                </div>
            </div>

            {selectedUser && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
                    onClick={() => setSelectedUser(null)}
                >
                    <div
                        className="max-h-[85vh] w-full max-w-3xl overflow-hidden rounded-xl bg-white shadow-xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-start justify-between border-b border-gray-200 px-6 py-4">
                            <div>
                                <h3 className="text-lg font-semibold text-gray-800">
                                    {selectedUser.full_name}
                                </h3>
                                <p className="mt-1 text-sm text-gray-500">
                                    {selectedUser.rank || "—"} · {selectedUser.company || "—"}
                                </p>
                            </div>

                            <button
                                onClick={() => setSelectedUser(null)}
                                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="max-h-[65vh] overflow-y-auto p-6">
                            <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
                                <div className="rounded-lg bg-gray-50 p-3">
                                    <p className="text-xs text-gray-500">Total Activities</p>
                                    <p className="mt-1 text-xl font-semibold text-gray-800">
                                        {selectedUser.total_activities}
                                    </p>
                                </div>

                                <div className="rounded-lg bg-gray-50 p-3">
                                    <p className="text-xs text-gray-500">Ship</p>
                                    <p className="mt-1 text-sm font-medium text-gray-800">
                                        {selectedUser.ship || "—"}
                                    </p>
                                </div>

                                <div className="rounded-lg bg-gray-50 p-3">
                                    <p className="text-xs text-gray-500">Last Active</p>
                                    <p className="mt-1 text-sm font-medium text-gray-800">
                                        {getRelativeTime(selectedUser.last_activity_at)}
                                    </p>
                                </div>
                            </div>

                            <h4 className="mb-3 text-sm font-semibold text-gray-800">
                                Activity History
                            </h4>

                            {selectedUser.activities?.length ? (
                                <div className="space-y-3">
                                    {selectedUser.activities.map((activity) => (
                                        <div
                                            key={activity.event_id}
                                            className="rounded-lg border border-gray-200 p-4"
                                        >
                                            <div className="flex flex-wrap items-start justify-between gap-2">
                                                <div>
                                                    <p className="text-sm font-semibold text-gray-800">
                                                        {activity.training_type ||
                                                            activity.activity_type ||
                                                            "Activity"}
                                                    </p>

                                                    <p className="mt-1 text-xs text-gray-500">
                                                        {activity.activity_type?.replaceAll("_", " ")}
                                                    </p>
                                                </div>

                                                <span
                                                    className={`rounded-full px-2.5 py-1 text-xs font-medium ${activity.source === "unity"
                                                            ? "bg-purple-50 text-purple-700"
                                                            : "bg-blue-50 text-blue-700"
                                                        }`}
                                                >
                                                    {activity.source === "unity" ? "Unity" : "LMS"}
                                                </span>
                                            </div>

                                            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-gray-500">
                                                <span>
                                                    {formatDate(activity.event_timestamp)}
                                                </span>

                                                {activity.progress_percentage !== null && (
                                                    <span>
                                                        Progress: {activity.progress_percentage}%
                                                    </span>
                                                )}

                                                {activity.is_completed !== null && (
                                                    <span
                                                        className={
                                                            activity.is_completed
                                                                ? "font-medium text-green-600"
                                                                : "text-gray-500"
                                                        }
                                                    >
                                                        {activity.is_completed
                                                            ? "Completed"
                                                            : "In Progress"}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="py-8 text-center text-sm text-gray-500">
                                    No activity details available.
                                </p>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default RecentUserActivity;
