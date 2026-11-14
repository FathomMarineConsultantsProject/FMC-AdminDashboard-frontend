import React, { useState, useMemo, useEffect } from "react";
import CrewTableRow from "./CrewTableRow";
import { CrewMember } from "@/types/crew";
import { fetchShipOptions } from "./api";


export interface ShipOption {
    ship_id: string | number;
    ship_name: string; // Adjust if your backend uses 'name' instead of 'ship_name'
}

interface CrewTableProps {
    data: CrewMember[];
    onStatusChange: (dbId: string, newFrontendStatus: string) => void;
    onBulkStatusChange: (ids: string[], newFrontendStatus: string) => void;

    onBulkEmbarkationChange: (ids: string[], embarkationDate: string, disembarkationDate: string) => void;

    onBulkShipChange: (ids: string[], shipId: string) => void;
    currentUserRoleId: number | string;
    currentUserCompanyId: string | null;
}

const CrewTable: React.FC<CrewTableProps> = ({
    data,
    onStatusChange,
    onBulkStatusChange,
    onBulkShipChange,
    onBulkEmbarkationChange,
    currentUserRoleId,
    currentUserCompanyId
}) => {
    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    const [sortActiveFirst, setSortActiveFirst] = useState(false);
    const [sortStatus, setSortStatus] = useState<"asc" | "desc" | null>(null);

    const [ships, setShips] = useState<ShipOption[]>([]);
    const [selectedShipId, setSelectedShipId] = useState<string>("");

    const [bulkEmbarkationDate, setBulkEmbarkationDate] = useState<string>("");
    const [bulkDisembarkationDate, setBulkDisembarkationDate] = useState<string>("");

    // --- FETCH SHIPS BASED ON ROLE ---
    useEffect(() => {
        const loadShips = async () => {
            try {
                // Role ID 1 = Superadmin (gets all ships). Otherwise, pass the admin's company ID.
                const companyIdToPass = currentUserRoleId === 1 ? undefined : (currentUserCompanyId || undefined);
                const fetchedShips = await fetchShipOptions(companyIdToPass);
                setShips(fetchedShips);
            } catch (error) {
                console.error("Failed to load ships for dropdown:", error);
            }
        };

        loadShips();
    }, [currentUserRoleId, currentUserCompanyId]);

    // Selection Logic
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

    // Bulk Status Action
    const handleMassStatusChange = (uiStatus: "Active" | "Paused") => {
        if (selectedIds.length === 0) return;
        onBulkStatusChange(selectedIds, uiStatus);
        setSelectedIds([]);
    };

    // ADD HANDLER FOR MASS DATES
    const handleMassEmbarkationChange = () => {
        if (selectedIds.length === 0) return;

        // Ensure at least one date is selected before firing
        if (!bulkEmbarkationDate && !bulkDisembarkationDate) return;

        onBulkEmbarkationChange(selectedIds, bulkEmbarkationDate, bulkDisembarkationDate);

        // Reset selections after action
        setSelectedIds([]);
        setBulkEmbarkationDate("");
        setBulkDisembarkationDate("");
    };
    // ---  BULK SHIP ACTION ---
    const handleMassShipChange = () => {
        if (selectedIds.length === 0 || !selectedShipId) return;
        onBulkShipChange(selectedIds, selectedShipId);

        // Reset selections after action
        setSelectedIds([]);
        setSelectedShipId("");
    };

    const sortedData = useMemo(() => {
        let result = [...data];

        // Sort by Status
        if (sortStatus === "asc") {
            result.sort((a, b) =>
                (a.status || "").localeCompare(b.status || "")
            );
        } else if (sortStatus === "desc") {
            result.sort((a, b) =>
                (b.status || "").localeCompare(a.status || "")
            );
        }

        // Sort by Activity
        if (sortActiveFirst) {
            result.sort((a, b) => {
                const aIsActive = a.hasRecentActivity ? 1 : 0;
                const bIsActive = b.hasRecentActivity ? 1 : 0;

                return bIsActive - aIsActive;
            });
        }

        return result;
    }, [data, sortStatus, sortActiveFirst]);

    return (
        <div className="bg-white overflow-hidden">
            {/* Mass Action Bar */}
            {selectedIds.length > 0 && (
                <div className="bg-blue-50 border-b border-blue-100 px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 animate-in fade-in slide-in-from-top-2">
                    <span className="text-sm font-bold text-blue-900 whitespace-nowrap">
                        {selectedIds.length} Crew Member{selectedIds.length > 1 ? "s" : ""} Selected
                    </span>

                    <div className="flex flex-wrap items-center gap-4 w-full sm:w-auto sm:justify-end">

                        {/* --- EMBARKATION CONTROLS --- */}
                        <div className="flex items-center gap-2 bg-white p-1 rounded-lg border border-blue-200 shadow-sm">
                            <input
                                type="date"
                                value={bulkEmbarkationDate}
                                onChange={(e) => setBulkEmbarkationDate(e.target.value)}
                                className="text-xs bg-transparent border-none text-slate-700 focus:ring-0 py-1.5 cursor-pointer"
                                title="Embarkation Date"
                            />
                            <span className="text-slate-300">|</span>
                            <input
                                type="date"
                                value={bulkDisembarkationDate}
                                onChange={(e) => setBulkDisembarkationDate(e.target.value)}
                                className="text-xs bg-transparent border-none text-slate-700 focus:ring-0 py-1.5 cursor-pointer"
                                title="Disembarkation Date"
                            />
                            <button
                                onClick={handleMassEmbarkationChange}
                                disabled={!bulkEmbarkationDate && !bulkDisembarkationDate}
                                className="px-4 py-1.5 rounded-md bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                            >
                                Set Dates
                            </button>
                        </div>

                        <div className="h-6 w-px bg-blue-200 hidden sm:block"></div>

                        {/* --- SHIP ASSIGNMENT CONTROLS --- */}
                        <div className="flex items-center gap-2 bg-white p-1 rounded-lg border border-blue-200 shadow-sm">
                            <select
                                value={selectedShipId}
                                onChange={(e) => setSelectedShipId(e.target.value)}
                                className="text-xs bg-transparent border-none text-slate-700 focus:ring-0 py-1.5 pl-2 pr-6 cursor-pointer"
                            >
                                <option value="">Select Ship...</option>
                                {ships.map(ship => (
                                    <option key={ship.ship_id} value={ship.ship_id}>
                                        {ship.ship_name}
                                    </option>
                                ))}
                            </select>
                            <button
                                onClick={handleMassShipChange}
                                disabled={!selectedShipId}
                                className="px-4 py-1.5 rounded-md bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                Assign Ship
                            </button>
                        </div>

                        <div className="h-6 w-px bg-blue-200 hidden sm:block"></div>

                        {/* Status Controls */}
                        <div className="flex gap-2">
                            <button
                                onClick={() => handleMassStatusChange("Active")}
                                className="px-4 py-2 rounded-lg bg-green-600 hover:bg-green-700 text-white text-xs font-bold shadow-sm transition-all"
                            >
                                Mass Activate
                            </button>
                            <button
                                onClick={() => handleMassStatusChange("Paused")}
                                className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold shadow-sm transition-all"
                            >
                                Mass Pause
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <div className="overflow-x-auto w-full">
                <table className="w-full  border-separate border-spacing-0">
                    <thead className="bg-slate-50">
                        <tr className="text-left">
                            <th className="px-2 py-4 w-12 border-b border-slate-200">
                                <input
                                    type="checkbox"
                                    checked={data.length > 0 && selectedIds.length === data.length}
                                    onChange={toggleAll}
                                    className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                                />
                            </th>

                            <th className="px-2 py-4 border-b border-slate-200 text-[11px] font-black tracking-widest text-slate-500 uppercase">Rank</th>
                            <th className="px-2 py-4 border-b border-slate-200 text-[11px] font-black tracking-widest text-slate-500 uppercase">Full Name</th>
                            <th className="px-2 py-4 border-b border-slate-200 text-[11px] font-black tracking-widest text-slate-500 uppercase text-blue-600">Ship</th>
                            <th className="px-2 py-4 border-b border-slate-200 text-[11px] font-black tracking-widest text-slate-500 uppercase">Seafarer ID</th>
                            <th className="px-2 py-4 border-b border-slate-200 text-[11px] font-black tracking-widest text-slate-500 uppercase">Voyages</th>
                            <th
                                className="px-2 py-4 border-b border-slate-200 text-[11px] font-black tracking-widest text-slate-500 uppercase text-center cursor-pointer hover:bg-slate-200 transition-colors group"
                                onClick={() => {
                                    setSortStatus((prev) =>
                                        prev === null ? "asc" : prev === "asc" ? "desc" : null
                                    );
                                }}
                                title={
                                    sortStatus === "asc"
                                        ? "Sorted ascending"
                                        : sortStatus === "desc"
                                            ? "Sorted descending"
                                            : "Normal order"
                                }
                            >
                                <div className="flex items-center justify-center gap-1.5">
                                    Status

                                    <svg
                                        className={`w-3.5 h-3.5 transition-transform ${sortStatus
                                                ? "text-blue-600"
                                                : "text-slate-400 group-hover:text-slate-600"
                                            } ${sortStatus === "desc" ? "rotate-180" : ""
                                            }`}
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M7 10l5 5 5-5"
                                        />
                                    </svg>
                                </div>
                            </th>
                            <th className="px-2 py-4 border-b border-slate-200 text-[11px] font-black tracking-widest text-slate-500 uppercase">Embarkation</th>
                            <th className="px-2 py-4 border-b border-slate-200 text-[11px] font-black tracking-widest text-slate-500 uppercase">Disembarkation</th>
                            <th className="px-2 py-4 border-b border-slate-200 text-[11px] font-black tracking-widest text-slate-500 uppercase">Quick Actions</th>
                            <th className="px-2 py-4 border-b border-slate-200 text-[11px] font-black tracking-widest text-slate-500 uppercase">Username</th>

                            <th
                                className="px-6 py-4 border-b border-slate-200 text-[11px] font-black tracking-widest text-slate-500 uppercase text-center cursor-pointer hover:bg-slate-200 transition-colors group"
                                onClick={() => setSortActiveFirst(!sortActiveFirst)}
                                title="Toggle sorting by active logs"
                            >
                                <div className="flex items-center justify-center gap-1.5">
                                    Activity
                                    <svg
                                        className={`w-3.5 h-3.5 transition-colors ${sortActiveFirst ? 'text-blue-600' : 'text-slate-400 group-hover:text-slate-600'}`}
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                    >
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4h13M3 8h9m-9 4h6m4 0l4-4m0 0l4 4m-4-4v12" />
                                    </svg>
                                </div>
                            </th>
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">
                        {sortedData.map((row) => (
                            <CrewTableRow
                                key={row.id}
                                row={row}
                                isSelected={selectedIds.includes(row.id)}
                                toggleOne={toggleOne}
                                onStatusChange={onStatusChange}
                            />
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default CrewTable;