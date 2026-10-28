
import { useCallback, useEffect, useState } from "react";
import {
    AlertTriangle,
    MapPin,
    CalendarDays,
    Eye,
    Pencil,
    RefreshCw,
    ClipboardList,
    LayoutDashboard,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import { getIncidents } from "@/features/incident/api";
import type { IncidentList } from "@/features/incident/types";

export default function IncidentListCards() {
    const [incidents, setIncidents] = useState<IncidentList[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState("");

    const navigate = useNavigate();

    const fetchIncidents = useCallback(async (isRefresh = false) => {
        if (isRefresh) {
            setRefreshing(true);
        } else {
            setLoading(true);
        }

        setError("");

        try {
            const data = await getIncidents();
            setIncidents(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error("Failed to fetch incidents:", err);
            setError("Unable to load incidents. Please try again.");
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        void fetchIncidents();
    }, [fetchIncidents]);

    const getSeverityStyle = (severity?: string) => {
        switch (severity?.toLowerCase()) {
            case "critical":
                return "bg-red-100 text-red-800 ring-red-200";
            case "high":
                return "bg-orange-100 text-orange-800 ring-orange-200";
            case "medium":
                return "bg-amber-100 text-amber-800 ring-amber-200";
            case "low":
                return "bg-emerald-100 text-emerald-800 ring-emerald-200";
            default:
                return "bg-slate-100 text-slate-700 ring-slate-200";
        }
    };

    const getStatusStyle = (status?: string) => {
        switch (status?.toLowerCase()) {
            case "closed":
            case "resolved":
                return "bg-emerald-50 text-emerald-700 ring-emerald-200";
            case "under investigation":
                return "bg-blue-50 text-blue-700 ring-blue-200";
            case "reported":
            case "open":
                return "bg-amber-50 text-amber-700 ring-amber-200";
            default:
                return "bg-slate-100 text-slate-700 ring-slate-200";
        }
    };

    const formatDate = (date?: string) => {
        if (!date) return "Not available";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return "Not available";
        }

        return parsedDate.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
    };

    if (loading) {
        return (
            <div className="flex min-h-64 flex-col items-center justify-center rounded-xl border border-slate-200 bg-white">
                <div className="h-9 w-9 animate-spin rounded-full border-4 border-emerald-600 border-t-transparent" />
                <p className="mt-4 text-sm font-medium text-slate-500">
                    Loading incidents...
                </p>
            </div>
        );
    }

    if (error && incidents.length === 0) {
        return (
            <div className="rounded-xl border border-red-200 bg-red-50 p-6">
                <div className="flex items-start gap-3">
                    <AlertTriangle className="mt-0.5 shrink-0 text-red-600" size={22} />

                    <div className="flex-1">
                        <h3 className="font-semibold text-red-800">
                            Failed to load incidents
                        </h3>

                        <p className="mt-1 text-sm text-red-700">{error}</p>

                        <button
                            type="button"
                            onClick={() => void fetchIncidents()}
                            className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
                        >
                            Try Again
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <section className="w-full min-w-0 space-y-5">
            {/* Incident list heading and refresh */}
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h2 className="text-xl font-bold text-slate-900">
                        Incident Reports
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                        View and manage reported incidents.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => void fetchIncidents(true)}
                    disabled={refreshing}
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    <RefreshCw
                        size={16}
                        className={refreshing ? "animate-spin" : ""}
                    />
                    Refresh
                </button>
            </div>

            {error && incidents.length > 0 && (
                <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                    {error} Showing the previously loaded incidents.
                </div>
            )}

            {/* Summary */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-slate-200 bg-white p-4">
                    <p className="text-sm text-slate-500">Total Incidents</p>
                    <p className="mt-1 text-2xl font-bold text-slate-900">
                        {incidents.length}
                    </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-4">
                    <p className="text-sm text-slate-500">High / Critical</p>
                    <p className="mt-1 text-2xl font-bold text-red-600">
                        {
                            incidents.filter(
                                (incident) =>
                                    ["high", "critical"].includes(
                                        incident.severity?.toLowerCase() ?? ""
                                    )
                            ).length
                        }
                    </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-4">
                    <p className="text-sm text-slate-500">Open Incidents</p>
                    <p className="mt-1 text-2xl font-bold text-amber-600">
                        {
                            incidents.filter(
                                (incident) =>
                                    !["closed", "resolved"].includes(
                                        incident.status?.toLowerCase() ?? ""
                                    )
                            ).length
                        }
                    </p>
                </div>
            </div>

            {/* Horizontal incident cards */}
            {incidents.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 bg-white px-5 py-14 text-center">
                    <ClipboardList
                        size={40}
                        className="mx-auto text-slate-400"
                    />

                    <h3 className="mt-4 font-semibold text-slate-800">
                        No incidents found
                    </h3>

                    <p className="mt-1 text-sm text-slate-500">
                        Report an incident to see it listed here.
                    </p>
                </div>
            ) : (
                <div className="space-y-4">
                    {incidents.map((incident) => (
                        <article
                            key={incident.incident_id}
                            className="w-full min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-emerald-300 hover:shadow-md sm:p-5"
                        >
                            <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
                                {/* Incident information */}
                                <div className="min-w-0 flex-1">
                                    <div className="mb-3 flex flex-wrap items-center gap-2">
                                        <span className="text-xs font-medium text-slate-400">
                                            ID: {incident.incident_id}
                                        </span>

                                        <span
                                            className={`rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${getSeverityStyle(incident.severity)}`}
                                        >
                                            {incident.severity || "Severity not set"}
                                        </span>

                                        <span
                                            className={`rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${getStatusStyle(incident.status)}`}
                                        >
                                            {incident.status || "Reported"}
                                        </span>
                                    </div>

                                    <h3 className="break-words text-lg font-bold text-slate-900">
                                        {incident.title || "Untitled incident"}
                                    </h3>

                                    <p className="mt-1 line-clamp-2 break-words text-sm leading-6 text-slate-600">
                                        {incident.description || "No description provided."}
                                    </p>

                                    <div className="mt-4 flex flex-wrap gap-x-5 gap-y-3 text-sm text-slate-500">
                                        <span className="flex items-center gap-2">
                                            <AlertTriangle
                                                size={16}
                                                className="shrink-0 text-slate-400"
                                            />
                                            {incident.incidentType || "Uncategorized"}
                                        </span>

                                        <span className="flex items-center gap-2">
                                            <MapPin
                                                size={16}
                                                className="shrink-0 text-slate-400"
                                            />
                                            {incident.location || "Location not specified"}
                                        </span>

                                        <span className="flex items-center gap-2">
                                            <CalendarDays
                                                size={16}
                                                className="shrink-0 text-slate-400"
                                            />
                                            {formatDate(incident.reportedAt)}
                                        </span>
                                    </div>
                                </div>

                                {/* Actions */}
                                <div className="flex shrink-0 flex-wrap gap-2 border-t border-slate-100 pt-4 lg:border-l lg:border-t-0 lg:pl-5 lg:pt-0">
                                    {/* Analytics - opens the main incident dashboard */}
                                    <button
                                        type="button"
                                        onClick={() =>
                                            navigate(`/incidents/${incident.incident_id}/dashboard`)
                                        }
                                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-700"
                                    >
                                        <LayoutDashboard size={16} />
                                        Analytics
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => navigate(`/incidents/${incident.incident_id}`)}
                                        className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                                    >
                                        <Eye size={16} />
                                        View
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            navigate(`/incidents/${incident.incident_id}/edit`)
                                        }
                                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
                                    >
                                        <Pencil size={16} />
                                        Edit
                                    </button>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            )}
        </section>
    );
}
