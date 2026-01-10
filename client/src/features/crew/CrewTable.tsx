import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

interface CrewMember {
    id: string;
    seafarer_id: string;
    name: string;
    trip: string;
    status: string;
    rank: string;
    userId: string;
    password: string;
}

interface CrewTableProps {
    data: CrewMember[];
    onStatusChange: (dbId: string, newFrontendStatus: string) => void;
    onBulkStatusChange: (ids: string[], newFrontendStatus: string) => void;
}

const CrewTable: React.FC<CrewTableProps> = ({
    data,
    onStatusChange,
    onBulkStatusChange,
}) => {
    const navigate = useNavigate();
    const [selectedIds, setSelectedIds] = useState<string[]>([]);

    // Selection
    const toggleOne = (id: string) => {
        setSelectedIds((prev) =>
            prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
        );
    };

    const toggleAll = () => {
        if (selectedIds.length === data.length && data.length > 0) {
            setSelectedIds([]);
        } else {
            setSelectedIds(data.map((row) => row.id));
        }
    };

    // Bulk action
    const handleMassStatusChange = (uiStatus: "Active" | "Paused") => {
        if (selectedIds.length === 0) {
            alert("Please select users first.");
            return;
        }
        onBulkStatusChange(selectedIds, uiStatus);
        setSelectedIds([]);
    };


    return (
        <div className="bg-white overflow-hidden">
            {/* Mass Action Bar */}
            {selectedIds.length > 0 && (
                <div className="bg-slate-50 border-b border-slate-200 px-4 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <span className="text-sm font-semibold text-slate-800">
                        {selectedIds.length} crew member{selectedIds.length > 1 ? "s" : ""}{" "}
                        selected
                    </span>

                    <div className="flex gap-2">
                        <button
                            onClick={() => handleMassStatusChange("Active")}
                            className="px-4 py-2 rounded-md bg-green-600 hover:bg-green-700 text-white text-sm font-semibold shadow-sm transition"
                        >
                            Mass Activate
                        </button>
                        <button
                            onClick={() => handleMassStatusChange("Paused")}
                            className="px-4 py-2 rounded-md bg-amber-500 hover:bg-amber-600 text-white text-sm font-semibold shadow-sm transition"
                        >
                            Mass Pause
                        </button>
                    </div>
                </div>
            )}

            <div className="overflow-x-auto">
                <table className="w-full min-w-[1100px] border-separate border-spacing-0">
                    {/* HEADER (match image: compact + subtle background) */}
                    <thead className="bg-slate-100">
                        <tr className="text-left">
                            <th className="px-4 py-3 w-10 border-b border-slate-200">
                                <input
                                    type="checkbox"
                                    checked={data.length > 0 && selectedIds.length === data.length}
                                    onChange={toggleAll}
                                    className="h-4 w-4 rounded border-slate-300 cursor-pointer"
                                />
                            </th>

                            <th className="px-4 py-3 border-b border-slate-200 text-xs font-extrabold tracking-wide text-slate-800 uppercase">
                                Seafarer ID
                            </th>
                            <th className="px-4 py-3 border-b border-slate-200 text-xs font-extrabold tracking-wide text-slate-800 uppercase">
                                Rank
                            </th>
                            <th className="px-4 py-3 border-b border-slate-200 text-xs font-extrabold tracking-wide text-slate-800 uppercase">
                                Name
                            </th>
                            
                            <th className="px-4 py-3 border-b border-slate-200 text-xs font-extrabold tracking-wide text-slate-800 uppercase">
                                Voyages
                            </th>

                            {/* Keep existing functionality/columns; just styled more subtle */}
                            <th className="px-4 py-3 border-b border-slate-200 text-xs font-extrabold tracking-wide text-slate-800 uppercase">
                                Status
                            </th>
                            <th className="px-4 py-3 border-b border-slate-200 text-xs font-extrabold tracking-wide text-slate-800 uppercase">
                                Action
                            </th>
                            <th className="px-4 py-3 border-b border-slate-200 text-xs font-extrabold tracking-wide text-slate-800 uppercase">
                                Username
                            </th>
                            <th className="px-4 py-3 border-b border-slate-200 text-xs font-extrabold tracking-wide text-slate-800 uppercase">
                                Password
                            </th>
                            <th className="px-4 py-3 border-b border-slate-200 text-xs font-extrabold tracking-wide text-slate-800 uppercase text-center">
                                Logs
                            </th>
                        </tr>
                    </thead>

                    {/* BODY (match image: clean separators, roomy rows, dark text) */}
                    <tbody>
                        {data.map((row) => {
                            const isSelected = selectedIds.includes(row.id);

                            return (
                                <tr
                                    key={row.id}
                                    className={[
                                        "bg-white",
                                        "hover:bg-slate-50 transition",
                                        isSelected ? "bg-slate-50" : "",
                                    ].join(" ")}
                                >
                                    <td className="px-4 py-4 border-b border-slate-200/70 align-middle">
                                        <input
                                            type="checkbox"
                                            checked={isSelected}
                                            onChange={() => toggleOne(row.id)}
                                            className="h-4 w-4 rounded border-slate-300 cursor-pointer"
                                        />
                                    </td>

                                    <td className="px-4 py-4 border-b border-slate-200/70 text-sm text-slate-900">
                                        {row.seafarer_id}
                                    </td>

                                    <td className="px-4 py-4 border-b border-slate-200/70 text-sm text-slate-900">
                                        {row.rank}
                                    </td>

                                    {/* Name with avatar like image */}
                                    <td className="px-4 py-4 border-b border-slate-200/70">
                                        <div className="flex items-center gap-3 min-w-0">
                                            
                                            <span className="text-sm text-slate-900 truncate">
                                                {row.name}
                                            </span>
                                        </div>
                                    </td>

                                    

                                    <td className="px-4 py-4 border-b border-slate-200/70 text-sm text-slate-900">
                                        {row.trip}
                                    </td>

                                    <td className="px-4 py-4 border-b border-slate-200/70">
                                        <span
                                            className={[
                                                "inline-flex items-center",
                                                "px-2.5 py-1 rounded-full",
                                                "text-[11px] font-semibold uppercase tracking-wide",
                                                row.status === "Active"
                                                    ? "bg-green-100 text-green-800"
                                                    : "bg-amber-100 text-amber-800",
                                            ].join(" ")}
                                        >
                                            {row.status}
                                        </span>
                                    </td>

                                    {/* ACTION BUTTONS (kept, but styled cleaner like the image) */}
                                    <td className="px-4 py-4 border-b border-slate-200/70">
                                        <div className="flex gap-2">
                                            <button
                                                title="Activate"
                                                onClick={() => onStatusChange(row.id, "Active")}
                                                disabled={row.status === "Active"}
                                                className={[
                                                    "h-9 w-9 rounded-md",
                                                    "flex items-center justify-center",
                                                    "border border-slate-200",
                                                    "transition",
                                                    row.status === "Active"
                                                        ? "bg-slate-100 text-slate-300 cursor-not-allowed"
                                                        : "bg-white text-slate-700 hover:bg-slate-50",
                                                ].join(" ")}
                                            >
                                                <svg
                                                    className="w-4 h-4"
                                                    fill="none"
                                                    viewBox="0 0 24 24"
                                                    stroke="currentColor"
                                                >
                                                    <path
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                        strokeWidth={2.5}
                                                        d="M5 13l4 4L19 7"
                                                    />
                                                </svg>
                                            </button>

                                            <button
                                                title="Pause"
                                                onClick={() => onStatusChange(row.id, "Paused")}
                                                disabled={row.status === "Paused"}
                                                className={[
                                                    "h-9 w-9 rounded-md",
                                                    "flex items-center justify-center",
                                                    "border border-slate-200",
                                                    "transition",
                                                    row.status === "Paused"
                                                        ? "bg-slate-100 text-slate-300 cursor-not-allowed"
                                                        : "bg-white text-slate-700 hover:bg-slate-50",
                                                ].join(" ")}
                                            >
                                                <svg
                                                    className="w-4 h-4"
                                                    fill="none"
                                                    viewBox="0 0 24 24"
                                                    stroke="currentColor"
                                                >
                                                    <path
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                        strokeWidth={2.5}
                                                        d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z"
                                                    />
                                                </svg>
                                            </button>
                                        </div>
                                    </td>

                                    <td className="px-4 py-4 border-b border-slate-200/70 text-sm text-slate-900 font-mono">
                                        {row.userId}
                                    </td>

                                    <td className="px-4 py-4 border-b border-slate-200/70 text-sm text-slate-900 font-mono">
                                        {row.password}
                                    </td>

                                    <td className="px-4 py-4 border-b border-slate-200/70 text-center">
                                        <button
                                            onClick={() => navigate(`/crew/${row.id}`)}
                                            className="px-4 py-2 rounded-md bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-sm transition"
                                        >
                                            Logs
                                        </button>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default CrewTable;
