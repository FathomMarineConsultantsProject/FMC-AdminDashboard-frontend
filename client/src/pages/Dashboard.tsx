
import { useNavigate } from "react-router-dom";

import RecentUsersTable from "@/features/dashboardMain/RecentUsersTable";
import IncidentTrainingRequestsTable from "@/features/dashboardMain/IncidentTrainingRequestsTable";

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

const pendingTasks = [
    {
        id: 1,
        task: "Review Engine Room Fire Incident",
        due: "Today",
        priority: "High",
    },
    {
        id: 2,
        task: "Assign Q3 Safety Compliance Training",
        due: "Tomorrow",
        priority: "Medium",
    },
    {
        id: 3,
        task: "Update Crew Roster for Ship 42",
        due: "In 3 days",
        priority: "Low",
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

    // Fallback if the application stores a numeric role ID.
    const roleId =
        localStorage.getItem("role_id") ??
        localStorage.getItem("roleId");

    if (roleId !== null) {
        return Number(roleId) === 1;
    }

    // Fallback if the role is stored inside a user object.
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
        // Invalid stored user data: use the non-admin view.
    }

    return false;
};

const Dashboard = () => {
    const navigate = useNavigate();

    const username =
        localStorage.getItem("username") || "Admin";

    const isSuperAdmin = getIsSuperAdmin();

    return (
        <div className="w-full max-w-7xl mx-auto pb-12 font-sans text-slate-900">

            {/* Welcome Banner */}
            <div className="bg-gradient-to-r from-blue-700 to-blue-900 rounded-2xl p-8 mb-8 text-white shadow-md flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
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

            {/* Quick Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">

                {/* Open Incidents */}
                <div
                    onClick={() => navigate("/incidents")}
                    className="bg-red-50 p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between hover:border-blue-300 transition-colors cursor-pointer"
                >
                    <div>
                        <div className="flex items-center gap-1.5 mb-1">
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

                    <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center text-xl border border-red-100">
                        🚨
                    </div>
                </div>

                {/* Training Pending */}
                <div
                    onClick={() => navigate("/analytics")}
                    className="bg-amber-50 p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between hover:border-blue-300 transition-colors cursor-pointer"
                >
                    <div>
                        <div className="flex items-center gap-1.5 mb-1">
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

                    <div className="w-12 h-12 rounded-full bg-amber-50 flex items-center justify-center text-xl border border-amber-100">
                        ⏳
                    </div>
                </div>

                {/* Active Modules */}
                <div className="bg-blue-50 p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
                    <div>
                        <div className="flex items-center gap-1.5 mb-1">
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

                    <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center text-xl border border-blue-100">
                        📚
                    </div>
                </div>

                {/* Fleet Compliance */}
                <div className="bg-emerald-50 p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
                    <div>
                        <div className="flex items-center gap-1.5 mb-1">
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

                    <div className="w-12 h-12 rounded-full bg-emerald-50 flex items-center justify-center text-xl border border-emerald-100">
                        🛡️
                    </div>
                </div>
            </div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* Left Column: Quick Actions and Pending Tasks */}
                <div className="space-y-6">

                    {/* Quick Actions */}
                    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                        <h2 className="text-lg font-bold text-slate-900 mb-4">
                            Quick Actions
                        </h2>

                        <div className="flex flex-col gap-3">
                            <button
                                type="button"
                                onClick={() => navigate("/incidents/report")}
                                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-50 text-blue-700 font-bold rounded-lg hover:bg-blue-100 transition-colors border border-blue-100"
                            >
                                <span>+</span> Report Incident
                            </button>

                            <button
                                type="button"
                                onClick={() => navigate("/training/createTraining")}
                                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-50 text-slate-700 font-bold rounded-lg hover:bg-slate-100 transition-colors border border-slate-200"
                            >
                                <span>🎓</span> Create Training Module
                            </button>

                            <button
                                type="button"
                                onClick={() => navigate("/crew")}
                                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-50 text-slate-700 font-bold rounded-lg hover:bg-slate-100 transition-colors border border-slate-200"
                            >
                                <span>🚢</span> View Fleet Status
                            </button>
                        </div>
                    </div>

                    {/* Pending Tasks */}
                    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                        <h2 className="text-lg font-bold text-slate-900 mb-4">
                            Pending Tasks
                        </h2>

                        <div className="space-y-4">
                            {pendingTasks.map((task) => (
                                <div
                                    key={task.id}
                                    className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3 last:border-0 last:pb-0"
                                >
                                    <div>
                                        <p className="text-sm font-bold text-slate-800">
                                            {task.task}
                                        </p>

                                        <p className="text-xs text-slate-500 mt-0.5">
                                            Due: {task.due}
                                        </p>
                                    </div>

                                    <span
                                        className={`text-[10px] uppercase font-bold px-2 py-1 rounded ${
                                            task.priority === "High"
                                                ? "bg-red-100 text-red-700"
                                                : task.priority === "Medium"
                                                    ? "bg-amber-100 text-amber-700"
                                                    : "bg-slate-100 text-slate-600"
                                        }`}
                                    >
                                        {task.priority}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Right Column: Role-specific panel */}
                <div className="col-span-1 lg:col-span-2">
                    {isSuperAdmin ? (
                        <div className="space-y-6">
                            {/* Existing Recent Users Table */}
                            <RecentUsersTable />

                            {/* Incident Training Requests - Superadmin Only */}
                            <IncidentTrainingRequestsTable />
                        </div>
                    ) : (
                        /* Non-Super Admin: Existing Recent Activity */
                        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm h-full">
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
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
