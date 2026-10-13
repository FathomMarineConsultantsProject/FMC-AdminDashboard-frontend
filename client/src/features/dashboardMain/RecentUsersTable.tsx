import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getRecentUsers } from "./api";

import type { RecentUser } from "./api";

const formatDate = (value: string | null): string => {
    if (!value) return "—";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "—";

    return date.toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
};

const RecentUsersTable = () => {
    const navigate = useNavigate();

    const [users, setUsers] = useState<RecentUser[]>([]);
    const [totalNewUsers, setTotalNewUsers] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;

        const fetchUsers = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await getRecentUsers();

                if (!active) return;

                setUsers(response.data.slice(0, 10));
                setTotalNewUsers(
                    Number(response.totalNewUsers ?? response.count ?? 0)
                );
            } catch (err) {
                console.error("Failed to fetch recent users:", err);

                if (active) {
                    setError("Unable to load recently added users.");
                }
            } finally {
                if (active) setLoading(false);
            }
        };

        fetchUsers();

        return () => {
            active = false;
        };
    }, []);

    return (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm h-full">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 p-6">
                <div>
                    <h2 className="text-lg font-bold text-slate-900">
                        Recently Added Users
                    </h2>

                    <p className="text-sm text-slate-500 mt-1">
                        Users registered in the last 7 days
                    </p>

                    <p className="text-xs text-slate-500 mt-1">
                        Total new users: {totalNewUsers}
                    </p>
                </div>

                {/* Always visible */}
                <button
                    type="button"
                    onClick={() => navigate("/users/recent")}
                    className="text-sm font-bold text-blue-600 hover:text-blue-800 whitespace-nowrap"
                >
                    View All →
                </button>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
                <table className="w-full min-w-[1050px] text-left">
                    <thead className="bg-slate-50 border-y border-slate-200">
                        <tr>
                            {[
                                "Full Name",
                                "Seafarer ID",
                                "Rank",
                                "Ship",
                                "Company",
                                "Email",
                                "Added On",
                                "Last Updated",
                            ].map((heading) => (
                                <th
                                    key={heading}
                                    className="px-4 py-3 text-xs font-bold uppercase tracking-wide text-slate-500 whitespace-nowrap"
                                >
                                    {heading}
                                </th>
                            ))}
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">
                        {loading ? (
                            <tr>
                                <td
                                    colSpan={8}
                                    className="px-4 py-10 text-center text-sm text-slate-500"
                                >
                                    Loading users...
                                </td>
                            </tr>
                        ) : error ? (
                            <tr>
                                <td
                                    colSpan={8}
                                    className="px-4 py-10 text-center text-sm text-red-600"
                                >
                                    {error}
                                </td>
                            </tr>
                        ) : users.length === 0 ? (
                            <tr>
                                <td
                                    colSpan={8}
                                    className="px-4 py-10 text-center text-sm text-slate-500"
                                >
                                    No users were added in the last 7 days.
                                </td>
                            </tr>
                        ) : (
                            users.map((user) => (
                                <tr
                                    key={user.user_id}
                                    className="hover:bg-slate-50 transition-colors"
                                >
                                    <td className="px-4 py-3 text-sm font-semibold text-slate-800 whitespace-nowrap">
                                        {user.full_name || "—"}
                                    </td>

                                    <td className="px-4 py-3 text-sm text-slate-600 whitespace-nowrap">
                                        {user.seafarer_id || "—"}
                                    </td>

                                    <td className="px-4 py-3 text-sm text-slate-600 whitespace-nowrap">
                                        {user.rank || "—"}
                                    </td>

                                    <td className="px-4 py-3 text-sm text-slate-600 whitespace-nowrap">
                                        {user.ship || "—"}
                                    </td>

                                    <td className="px-4 py-3 text-sm text-slate-600 whitespace-nowrap">
                                        {user.company || "—"}
                                    </td>

                                    <td className="px-4 py-3 text-sm text-slate-600">
                                        {user.email || "—"}
                                    </td>

                                    <td className="px-4 py-3 text-xs text-slate-600 whitespace-nowrap">
                                        {formatDate(user.added_on)}
                                    </td>

                                    <td className="px-4 py-3 text-xs text-slate-600 whitespace-nowrap">
                                        {formatDate(user.last_updated)}
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            <div className="px-6 py-3 border-t border-slate-100">
                <p className="text-xs text-slate-500">
                    Showing {users.length} of {totalNewUsers} users added in the last
                    7 days.
                </p>
            </div>
        </div>
    );
};

export default RecentUsersTable;