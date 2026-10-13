
import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";

import { getNewUsersLast7Days } from "@/features/dashboardMain/api";
import type { RecentUser } from "@/features/dashboardMain/api";

const canViewNewUsers = (): boolean => {
    const role = localStorage.getItem("role")?.trim().toLowerCase();

    const allowedRoles = [
        "super_admin",
        "superadmin",
        "super admin",
        "admin",
    ];

    if (role) {
        // Support numeric role IDs stored in the role key.
        if (/^\d+$/.test(role)) {
            return [1, 2].includes(Number(role));
        }

        return allowedRoles.includes(role);
    }

    const roleId =
        localStorage.getItem("role_id") ??
        localStorage.getItem("roleId");

    if (roleId !== null) {
        return [1, 2].includes(Number(roleId));
    }

    try {
        const storedUser = localStorage.getItem("user");

        if (storedUser) {
            const user = JSON.parse(storedUser);
            const storedRole = String(
                user.role ?? user.role_name ?? ""
            ).trim().toLowerCase();

            if (storedRole) {
                return allowedRoles.includes(storedRole);
            }

            return [1, 2].includes(
                Number(user.role_id ?? user.roleId ?? 0)
            );
        }
    } catch {
        return false;
    }

    return false;
};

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

const NewUsersLast7Days = () => {
    const canView = canViewNewUsers();

    const [users, setUsers] = useState<RecentUser[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!canView) {
            setLoading(false);
            return;
        }

        let active = true;

        const fetchUsers = async () => {
            try {
                setLoading(true);
                setError("");

                // Returns ALL users from the last 7 days.
                // No pagination and no frontend slice.
                const response = await getNewUsersLast7Days();

                if (!active) return;

                setUsers(response.data);
            } catch (err) {
                console.error("Failed to fetch new users:", err);

                if (active) {
                    setError("Unable to load users. Please try again.");
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        fetchUsers();

        return () => {
            active = false;
        };
    }, [canView]);

    // Frontend navigation guard; backend authorization is still required.
    if (!canView) {
        return <Navigate to="/dashboard" replace />;
    }

    return (
        <div className="w-full max-w-7xl mx-auto p-4 sm:p-6 pb-12">
            {/* Page Heading */}
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-slate-900">
                    Newly Added Users
                </h1>

                <p className="text-sm text-slate-500 mt-1">
                    All users registered in the last 7 days
                </p>
            </div>

            {/* Users Table */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
                <div className="p-5 border-b border-slate-100">
                    <p className="text-sm text-slate-600">
                        Total new users:{" "}
                        <span className="font-bold text-slate-900">
                            {users.length}
                        </span>
                    </p>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full min-w-[1100px] text-left">
                        <thead className="bg-slate-50 border-b border-slate-200">
                            <tr>
                                {[
                                    "Full Name",
                                    "Rank",
                                    "Ship",
                                    "Company",
                                    "Added On"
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
                                        colSpan={9}
                                        className="p-10 text-center text-sm text-slate-500"
                                    >
                                        Loading users...
                                    </td>
                                </tr>
                            ) : error ? (
                                <tr>
                                    <td
                                        colSpan={9}
                                        className="p-10 text-center text-sm text-red-600"
                                    >
                                        {error}
                                    </td>
                                </tr>
                            ) : users.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={9}
                                        className="p-10 text-center text-sm text-slate-500"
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
                                            {user.rank || "—"}
                                        </td>

                                    

                                        <td className="px-4 py-3 text-sm text-slate-600 whitespace-nowrap">
                                            {user.ship || "—"}
                                        </td>

                                        <td className="px-4 py-3 text-sm text-slate-600 whitespace-nowrap">
                                            {user.company || "—"}
                                        </td>

                                        <td className="px-4 py-3 text-xs text-slate-600 whitespace-nowrap">
                                            {formatDate(user.added_on)}
                                        </td>

                                        
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="px-5 py-3 border-t border-slate-100">
                    <p className="text-xs text-slate-500">
                        Showing all {users.length} users registered in the last 7 days.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default NewUsersLast7Days;
