
import { useCallback, useEffect, useState } from "react";
import { RefreshCw, GraduationCap, AlertCircle } from "lucide-react";
import { getRequestedTrainings } from "@/features/incident/api";

interface TrainingRequest {
    request_id: number;
    incident_id: string;
    title?: string;
    requested_by: number;
    requested_by_name: string;
    requested_by_username?: string | null;
    requester_company_id?: string | null;
    incident_company_id?: string | null;
    role_id: number;
    training_formats: string[] | string;
    status: string;
    requested_at: string;
}

export default function IncidentTrainingRequestsTable() {
    const [requests, setRequests] = useState<TrainingRequest[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState("");

    const fetchRequests = useCallback(async (isRefresh = false) => {
        if (isRefresh) {
            setRefreshing(true);
        } else {
            setLoading(true);
        }

        setError("");

        try {
            const response = await getRequestedTrainings();

            // Backend response: { success, count, data: [...] }
            const records = Array.isArray(response)
                ? response
                : Array.isArray(response?.data)
                    ? response.data
                    : [];

            setRequests(records);
        } catch (err) {
            console.error("Failed to fetch incident training requests:", err);
            setError("Unable to load incident training requests.");
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        void fetchRequests();
    }, [fetchRequests]);

    const formatDate = (date?: string) => {
        if (!date) return "N/A";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return "N/A";
        }

        return parsedDate.toLocaleString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    const getFormats = (formats: TrainingRequest["training_formats"]) => {
        if (Array.isArray(formats)) return formats;

        try {
            const parsed = JSON.parse(formats || "[]");
            return Array.isArray(parsed) ? parsed : [];
        } catch {
            return [];
        }
    };

    // const getStatusStyle = (status?: string) => {
    //     switch (status?.toLowerCase()) {
    //         case "approved":
    //             return "bg-emerald-50 text-emerald-700 ring-emerald-200";

    //         case "rejected":
    //             return "bg-red-50 text-red-700 ring-red-200";

    //         case "completed":
    //             return "bg-blue-50 text-blue-700 ring-blue-200";

    //         default:
    //             return "bg-amber-50 text-amber-700 ring-amber-200";
    //     }
    // };

    return (
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm">

            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">
                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
                        <GraduationCap size={21} />
                    </div>

                    <div>
                        <h2 className="text-lg font-bold text-slate-900">
                            Incident Training Requests
                        </h2>

                        <p className="mt-0.5 text-sm text-slate-500">
                            Training requests submitted across all incidents
                        </p>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={() => void fetchRequests(true)}
                    disabled={refreshing}
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
                >
                    <RefreshCw
                        size={15}
                        className={refreshing ? "animate-spin" : ""}
                    />
                    Refresh
                </button>
            </div>

            {/* Request count */}
            <div className="flex items-center justify-between px-5 py-4">
                <p className="text-sm text-slate-500">
                    Total requests
                </p>

                <span className="rounded-full bg-teal-50 px-3 py-1 text-sm font-bold text-teal-700">
                    {requests.length}
                </span>
            </div>

            {/* Loading */}
            {loading ? (
                <div className="flex min-h-40 items-center justify-center">
                    <div className="h-8 w-8 animate-spin rounded-full border-4 border-teal-600 border-t-transparent" />
                </div>
            ) : error ? (
                <div className="m-5 flex items-center gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                    <AlertCircle size={18} />
                    <span>{error}</span>
                </div>
            ) : requests.length === 0 ? (
                <div className="px-5 py-12 text-center">
                    <GraduationCap
                        size={38}
                        className="mx-auto text-slate-300"
                    />

                    <h3 className="mt-3 font-semibold text-slate-800">
                        No training requests found
                    </h3>

                    <p className="mt-1 text-sm text-slate-500">
                        Submitted incident training requests will appear here.
                    </p>
                </div>
            ) : (
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[1050px] text-left text-sm">

                        <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                            <tr>
                                
                                <th className="px-5 py-3">Incident</th>
                                <th className="px-5 py-3">Requested By</th>
                                <th className="px-5 py-3">Company ID</th>
                                <th className="px-5 py-3">Training Formats</th>
                                
                                <th className="px-5 py-3">Requested At</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-slate-100">
                            {requests.map((request) => (
                                <tr
                                    key={request.request_id}
                                    className="transition hover:bg-slate-50"
                                >
                                    

                                    <td className="px-5 py-4">
                                        <p className="font-semibold text-slate-800">
                                            {request.title || "Untitled incident"}
                                        </p>

                                        <p className="mt-1 max-w-[190px] truncate text-xs text-slate-400">
                                            {request.incident_id}
                                        </p>
                                    </td>

                                    <td className="px-5 py-4">
                                        <p className="font-medium text-slate-800">
                                            {request.requested_by_name}
                                        </p>

                                        <p className="mt-1 text-xs text-slate-500">
                                            @{request.requested_by_username || "N/A"}
                                        </p>
                                    </td>

                                    <td className="px-5 py-4 text-slate-600">
                                        {request.requester_company_id || "N/A"}
                                    </td>

                                    <td className="px-5 py-4">
                                        <div className="flex flex-wrap gap-1.5">
                                            {getFormats(request.training_formats).map(
                                                (format) => (
                                                    <span
                                                        key={format}
                                                        className="rounded-md bg-teal-50 px-2.5 py-1 text-xs font-semibold text-teal-700"
                                                    >
                                                        {format}
                                                    </span>
                                                )
                                            )}
                                        </div>
                                    </td>

                                    

                                    <td className="whitespace-nowrap px-5 py-4 text-slate-500">
                                        {formatDate(request.requested_at)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Footer */}
            {!loading && requests.length > 0 && (
                <div className="border-t border-slate-100 px-5 py-3">
                    <p className="text-xs text-slate-400">
                        Showing {requests.length} training request(s)
                    </p>
                </div>
            )}
        </div>
    );
}
