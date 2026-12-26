
import { useNavigate } from "react-router-dom";

import RecentUsersTable from "@/features/dashboardMain/RecentUsersTable";
import IncidentTrainingRequestsTable from "@/features/dashboardMain/IncidentTrainingRequestsTable";
import RecentUserActivity from "@/features/dashboardMain/RecentUserActivity";
import MyAssignments from "@/features/dashboardMain/MyAssignments";
// Existing mock data for other roles
const recentActivities = [
    {
        id: 1,
        type: "incident",
        text: "New High severity incident reported on Ship 97",
        time: "2 hours ago",
        icon: "🚨",
        color: "bg-red-100 text-red-600",
    },
    {
        id: 2,
        type: "training",
        text: 'Deck Crew completed "Hazardous Materials Handling"',
        time: "5 hours ago",
        icon: "✅",
        color: "bg-emerald-100 text-emerald-600",
    },
    {
        id: 3,
        type: "system",
        text: 'New training module "Spill Response v2" published',
        time: "1 day ago",
        icon: "📢",
        color: "bg-blue-100 text-blue-600",
    },
    {
        id: 4,
        type: "incident",
        text: 'Incident INC-002 status changed to "Resolved"',
        time: "1 day ago",
        icon: "🔄",
        color: "bg-slate-100 text-slate-600",
    },
];

// Detect Super Admin using the role stored by your login flow.
const getIsSuperAdmin = (): boolean => {
    const role = localStorage
        .getItem("role")
        ?.trim()
        .toLowerCase();

    if (
        ["super_admin", "superadmin", "super admin"].includes(
            role || ""
        )
    ) {
        return true;
    }

    const roleId =
        localStorage.getItem("role_id") ??
        localStorage.getItem("roleId");

    if (roleId !== null && roleId.trim() !== "") {
        return Number(roleId) === 1;
    }

    try {
        const storedUser = localStorage.getItem("user");

        if (storedUser) {
            const user = JSON.parse(storedUser);

            const storedRole = String(
                user.role ?? user.role_name ?? ""
            )
                .trim()
                .toLowerCase();

            if (
                ["super_admin", "superadmin", "super admin"].includes(
                    storedRole
                )
            ) {
                return true;
            }

            return Number(
                user.role_id ?? user.roleId ?? 0
            ) === 1;
        }
    } catch {
        // Invalid stored user data.
    }

    return false;
};

// Resolve role ID from localStorage.
const getRoleId = (): number => {
    const normalizeRole = (value: unknown) =>
        String(value ?? "").trim().toLowerCase();

    const role = normalizeRole(localStorage.getItem("role"));

    if (
        ["super_admin", "superadmin", "super admin"].includes(role)
    ) {
        return 1;
    }

    if (
        ["admin", "company_admin", "company admin"].includes(role)
    ) {
        return 2;
    }

    const storedRoleId =
        localStorage.getItem("role_id") ??
        localStorage.getItem("roleId");

    if (
        storedRoleId !== null &&
        storedRoleId.trim() !== "" &&
        !Number.isNaN(Number(storedRoleId))
    ) {
        return Number(storedRoleId);
    }

    try {
        const storedUser = localStorage.getItem("user");

        if (storedUser) {
            const user = JSON.parse(storedUser);

            const userRole = normalizeRole(
                user.role ?? user.role_name
            );

            if (
                ["super_admin", "superadmin", "super admin"].includes(
                    userRole
                )
            ) {
                return 1;
            }

            if (
                ["admin", "company_admin", "company admin"].includes(
                    userRole
                )
            ) {
                return 2;
            }

            return Number(user.role_id ?? user.roleId ?? 0);
        }
    } catch {
        console.error("Invalid user data in localStorage");
    }

    return 0;
};

const Dashboard = () => {
    const navigate = useNavigate();

    const username =
        localStorage.getItem("username") || "Admin";

    const isSuperAdmin = getIsSuperAdmin();
    const roleId = getRoleId();

    const isAdmin = roleId === 2;

    return (
        <div className="w-full max-w-7xl mx-auto pb-12 font-sans text-slate-900 space-y-6">

            {/* Welcome Banner */}
            <div className="bg-gradient-to-r from-blue-700 to-blue-900 rounded-2xl p-8 text-white shadow-md flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
                <div>
                    <h1 className="text-3xl font-bold mb-2">
                        Welcome back, {username} 👋
                    </h1>

                    <p className="text-blue-100">
                        Here is what's happening across your fleet today.
                    </p>
                </div>

                <div className="flex items-center">
                    <button
                        type="button"
                        onClick={() => navigate("/incidents")}
                        className="relative p-3 bg-white/10 hover:bg-white/20 transition-colors rounded-full backdrop-blur-sm"
                        title="View Incidents"
                    >
                        <svg
                            className="w-6 h-6 text-white"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
                            />
                        </svg>
                    </button>
                </div>
            </div>

            {/* KPI Section - Full Width */}
            <div className="w-full bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

                    {/* Open Incidents */}
                    <div
                        onClick={() => navigate("/incidents")}
                        className="bg-red-50 p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between hover:border-blue-300 transition-colors cursor-pointer min-w-0"
                    >
                        <div>
                            <div className="flex items-center gap-1.5 mb-1 flex-wrap">
                                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                                    Open Incidents
                                </span>

                                <div className="relative group">
                                    <span className="w-3.5 h-3.5 rounded-full border border-slate-300 text-slate-400 flex items-center justify-center text-[9px] font-bold cursor-help">
                                        i
                                    </span>

                                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block w-48 p-2 bg-slate-800 text-white text-xs rounded shadow-lg z-10 text-center">
                                        Total unresolved incidents across the fleet.
                                    </div>
                                </div>
                            </div>

                            <span className="text-2xl font-black text-slate-800">
                                14
                            </span>
                        </div>

                        <div className="w-12 h-12 shrink-0 rounded-full bg-red-50 flex items-center justify-center text-xl border border-red-100">
                            🚨
                        </div>
                    </div>

                    {/* Training Pending */}
                    <div
                        onClick={() => navigate("/analytics")}
                        className="bg-amber-50 p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between hover:border-blue-300 transition-colors cursor-pointer min-w-0"
                    >
                        <div>
                            <div className="flex items-center gap-1.5 mb-1 flex-wrap">
                                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                                    Training Pending
                                </span>

                                <div className="relative group">
                                    <span className="w-3.5 h-3.5 rounded-full border border-slate-300 text-slate-400 flex items-center justify-center text-[9px] font-bold cursor-help">
                                        i
                                    </span>

                                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block w-48 p-2 bg-slate-800 text-white text-xs rounded shadow-lg z-10 text-center">
                                        Crew members with outstanding training.
                                    </div>
                                </div>
                            </div>

                            <span className="text-2xl font-black text-slate-800">
                                89
                            </span>
                        </div>

                        <div className="w-12 h-12 shrink-0 rounded-full bg-amber-50 flex items-center justify-center text-xl border border-amber-100">
                            ⏳
                        </div>
                    </div>

                    {/* Active Modules */}
                    <div className="bg-blue-50 p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between min-w-0">
                        <div>
                            <div className="flex items-center gap-1.5 mb-1 flex-wrap">
                                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                                    Active Modules
                                </span>

                                <div className="relative group">
                                    <span className="w-3.5 h-3.5 rounded-full border border-slate-300 text-slate-400 flex items-center justify-center text-[9px] font-bold cursor-help">
                                        i
                                    </span>

                                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block w-48 p-2 bg-slate-800 text-white text-xs rounded shadow-lg z-10 text-center">
                                        Published training modules available to crew.
                                    </div>
                                </div>
                            </div>

                            <span className="text-2xl font-black text-slate-800">
                                32
                            </span>
                        </div>

                        <div className="w-12 h-12 shrink-0 rounded-full bg-blue-50 flex items-center justify-center text-xl border border-blue-100">
                            📚
                        </div>
                    </div>

                    {/* Fleet Compliance */}
                    <div className="bg-emerald-50 p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between min-w-0">
                        <div>
                            <div className="flex items-center gap-1.5 mb-1 flex-wrap">
                                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                                    Fleet Compliance
                                </span>

                                <div className="relative group">
                                    <span className="w-3.5 h-3.5 rounded-full border border-slate-300 text-slate-400 flex items-center justify-center text-[9px] font-bold cursor-help">
                                        i
                                    </span>

                                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block w-48 p-2 bg-slate-800 text-white text-xs rounded shadow-lg z-10 text-center">
                                        Crew compliance with mandatory training.
                                    </div>
                                </div>
                            </div>

                            <span className="text-2xl font-black text-slate-800">
                                92%
                            </span>
                        </div>

                        <div className="w-12 h-12 shrink-0 rounded-full bg-emerald-50 flex items-center justify-center text-xl border border-emerald-100">
                            🛡️
                        </div>
                    </div>

                </div>
            </div>

            {/* Quick Actions Section - Full Width, Below KPI */}
            <div className="w-full bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <h2 className="text-lg font-bold text-slate-900 mb-4">
                    Quick Actions
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

                    <button
                        type="button"
                        onClick={() => navigate("/incidents/report")}
                        className="w-full min-h-20 flex items-center justify-center gap-2 px-4 py-4 bg-blue-50 text-blue-700 font-bold rounded-lg hover:bg-blue-100 transition-colors border border-blue-100"
                    >
                        <span className="text-xl">+</span>
                        Report Incident
                    </button>

                    <button
                        type="button"
                        onClick={() => navigate("/training/createTraining")}
                        className="w-full min-h-20 flex items-center justify-center gap-2 px-4 py-4 bg-slate-50 text-slate-700 font-bold rounded-lg hover:bg-slate-100 transition-colors border border-slate-200"
                    >
                        <span className="text-xl">🎓</span>
                        Create Training Module
                    </button>

                    <button
                        type="button"
                        onClick={() => navigate("/crew")}
                        className="w-full min-h-20 flex items-center justify-center gap-2 px-4 py-4 bg-slate-50 text-slate-700 font-bold rounded-lg hover:bg-slate-100 transition-colors border border-slate-200"
                    >
                        <span className="text-xl">🚢</span>
                        View Fleet Status
                    </button>

                </div>
            </div>
            <MyAssignments />
            {/* Superadmin Only: Recent Users */}
            {isSuperAdmin && (
                <div className="w-full">
                    <RecentUsersTable />
                </div>
            )}

            {/* Superadmin Only: Incident Training Requests */}
            {isSuperAdmin && (
                <div className="w-full">
                    <IncidentTrainingRequestsTable />
                </div>
            )}

            {/* Existing Recent Activity for Other Roles */}
            {!isSuperAdmin && !isAdmin && (
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm w-full">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-lg font-bold text-slate-900">
                            Recent Activity
                        </h2>

                        <button
                            type="button"
                            onClick={() => navigate("/incidents")}
                            className="text-sm font-bold text-blue-600 hover:text-blue-800"
                        >
                            View All
                        </button>
                    </div>

                    <div className="relative border-l-2 border-slate-100 ml-3 md:ml-4 space-y-8 pb-4">
                        {recentActivities.map((activity) => (
                            <div
                                key={activity.id}
                                className="relative pl-6 md:pl-8"
                            >
                                {/* Activity Timeline Node */}
                                <div
                                    className={`absolute -left-[17px] top-1 w-8 h-8 rounded-full flex items-center justify-center text-sm border-2 border-white shadow-sm ${activity.color}`}
                                >
                                    {activity.icon}
                                </div>

                                {/* Activity Content */}
                                <div className="bg-slate-50 p-4 rounded-lg border border-slate-100 hover:border-slate-200 transition-colors">
                                    <p className="text-sm font-medium text-slate-800">
                                        {activity.text}
                                    </p>

                                    <span className="text-xs font-medium text-slate-400 mt-1 block">
                                        {activity.time}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Recent User Activity - Superadmin and Admin */}
            {(isSuperAdmin || roleId === 2) && (
                <div className="w-full">
                    <RecentUserActivity roleId={roleId} />
                </div>
            )}

        </div>
    );
};

export default Dashboard;
