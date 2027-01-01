import { useState, useEffect, useCallback, useMemo } from 'react';
import * as XLSX from 'xlsx';
import { useLocation, useNavigate } from "react-router-dom";
import CrewTable from '../features/crew/CrewTable';
import { AddUserModal } from '@/features/ships/AddUserModal';
import { UserPlus } from 'lucide-react';
import {
    //fetchAllCompanies,
    filterCrewData,
    //fetchAllShips,
    updateCrew,
    bulkUpdateCrewStatus,
    BackendUser,
    fetchCompanyOptions,
    fetchShipOptions,
    bulkUpdateCrewShip,
    bulkUpdateEmbarkationDates,
} from '@/features/crew/api';
import axios from 'axios';
// --- Interfaces ---
interface CrewMember {
    id: string;
    seafarer_id: string;
    name: string;
    trip: string;
    embark: string;
    disembark: string;
    userId: string;
    password: string;
    status: string;
    rank: string;
    company: string;
    ship: string;
    shipName: string;
    role_id?: number;
    hasRecentActivity: boolean;
}

interface CrewFilters {
    search: string;
    companyId: string;
    shipId: string;
    rank: string;
    status: string;
}

interface Company {
    company_id: string;
    company_name: string;
}

interface Ship {
    ship_id: string;
    ship_name: string;
    company_id?: string;
}

interface ApiErrorResponse {
    error: string;
}

interface CrewQuery extends CrewFilters {
    page: number;
    limit: number;
}


const STATUS_MAP: Record<string, string> = {
    "onboard": "Active", "offboard": "Paused",
    "Onboard": "Active", "Offboard": "Paused",
    "Active": "onboard", "Paused": "offboard"
};

const getApiErrorMessage = (err: unknown, fallback: string) => {
    if (axios.isAxiosError<ApiErrorResponse>(err)) {
        return err.response?.data?.error || fallback;
    }
    return fallback;
};

export const RANK_PRIORITY: Record<string, number> = {
    // Top Management
    "MASTER": 1, "MSTR": 1,
    "CHIEF ENGINEER": 2, "CENG": 2, "CHENG": 2,

    // Deck Department
    "CHIEF OFFICER": 3, "COFF": 3,
    "SECOND OFFICER": 4, "2OFF": 4, "2/OFF": 4,
    "THIRD OFFICER": 5, "3OFF": 5, "3/OFF": 5, "A3OFF": 5,
    "DECK CADET": 6, "TDCK": 6,

    // Engine Department
    "SECOND ENGINEER": 7, "2ENG": 7,
    "THIRD ENGINEER": 8, "3ENG": 8,
    "FOURTH ENGINEER": 9, "4ENG": 9, "A4ENG": 9,
    "ENGINE CADET": 10, "GENG": 10, "GRES": 10,

    // Technical/Electrical
    "ELECTRICAL ENGINEER": 11, "EE": 11, "ELEC": 11, "ELECTRICIAN": 11, "J/EE": 11, "JELE": 11,
    "ASSISTANT ELECTRICIAN": 12,

    // Deck Ratings
    "BOSUN": 13, "BOSN": 13,
    "AB": 14, "ABLE": 14,
    "OS": 15, "TRAINEE OS": 16,

    // Engine Ratings
    "FITTER": 17, "FITER": 17, "FTR": 17, "FTTR": 17,
    "OILER": 18, "WIPER": 19, "REASS": 20, "ORSE": 21,

    // Catering/Other
    "CHCK": 22, "CCOK": 22, "COOK": 22, "2COK": 23, "2/COK": 23,
    "MESS": 24, "STEWARD": 24, "SUPY": 25
};

const getRankPriority = (rank: string) => RANK_PRIORITY[rank.toUpperCase().trim()] || 99;

const BASE_RANKS = [
    "MASTER", "CHIEF ENGINEER", "CHIEF OFFICER", "SECOND OFFICER", "THIRD OFFICER", "DECK CADET",
    "SECOND ENGINEER", "THIRD ENGINEER", "FOURTH ENGINEER", "ENGINE CADET",
    "ELECTRICAL ENGINEER", "ASSISTANT ELECTRICIAN",
    "BOSUN", "AB", "OS", "TRAINEE OS",
    "FITTER", "OILER", "WIPER",
    "COOK", "SECOND COOK", "STEWARD", "MESSMAN", "OTHER"
].sort((a, b) => getRankPriority(a) - getRankPriority(b));

const formatDate = (dateString: string | null) => {
    if (!dateString) {
        return "-";
    }
    try {
        return new Date(dateString).toISOString().split('T')[0];
    } catch {
        return dateString;
    }
}

const Crew = () => {
    const location = useLocation();
    const navigate = useNavigate();
    // Auth & Role Data
    const [userRole] = useState<string>(() =>
        (localStorage.getItem('role') || "").toLowerCase().trim()
    );
    const [userCompanyId] = useState<string | null>(() => localStorage.getItem('company_id'));
    const isSuperAdmin = userRole === 'super_admin' || userRole === 'superadmin';

    //Add user modal state
    const [isAddUserModalOpen, setIsAddUserModalOpen] = useState(false);

    // Open Add User modal when redirected from Dashboard
    useEffect(() => {
        if (location.state?.openAddUserModal !== true) return;

        setIsAddUserModalOpen(true);

        navigate(`${location.pathname}${location.search}${location.hash}`, {
            replace: true,
            state: {
                ...location.state,
                openAddUserModal: false,
            },
        });
    }, [
        location.state,
        location.pathname,
        location.search,
        location.hash,
        navigate,
    ]);

    const currentUserRoleId = useMemo(() => {
        if (isSuperAdmin) return 1;
        if (userRole.includes('company')) return 2;
        if (userRole.includes('ship')) return 3;
        return 4; // Default to Crew Member
    }, [isSuperAdmin, userRole]);


    // get default state
    const getDefaultFilters = () => ({
        search: "",
        companyId: isSuperAdmin ? "All Companies" : (userCompanyId || ""),
        shipId: "All Ships",
        rank: "All Rank",
        status: "All Status",
    })
    // --- UI State (Filters ) ---
    // Initialize from sessionStorage OR defaults
    const [filters, setFilters] = useState<CrewFilters>(() => {
        try {
            const saved = sessionStorage.getItem("crew_filters");
            return saved ? JSON.parse(saved) : getDefaultFilters();
        } catch {
            return getDefaultFilters();
        }
    });
    // --- API State (Active Query) ---
    // Initialize from sessionStorage OR defaults
    const [activeQuery, setActiveQuery] = useState<CrewQuery>(() => {
        const saved = sessionStorage.getItem("crew_query");
        return saved ? JSON.parse(saved) : { ...getDefaultFilters(), page: 1, limit: 500 };
    });
    //Data state
    const [data, setData] = useState<{ rows: CrewMember[], total: number }>({ rows: [], total: 0 })
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    //Option State
    const [companies, setCompanies] = useState<Company[]>([]);
    const [ships, setShips] = useState<Ship[]>([]);

    const [uniqueRanks, setUniqueRanks] = useState<string[]>(BASE_RANKS);
    const [isRanksLocked, setIsRanksLocked] = useState(false);
    // --- PERSISTENCE EFFECT ---
    // Save to storage whenever state changes
    useEffect(() => {
        sessionStorage.setItem("crew_filters", JSON.stringify(filters));
        sessionStorage.setItem("crew_query", JSON.stringify(activeQuery));
    }, [filters, activeQuery]);


    useEffect(() => {
        const loadInitialOptions = async () => {
            try {
                if (isSuperAdmin) {
                    const compRes = await fetchCompanyOptions();
                    setCompanies(compRes);
                }

                // Load initial ships (If Admin, loads their company ships. If SuperAdmin, loads all)
                const initialShipId = isSuperAdmin ? undefined : userCompanyId;
                const shipRes = await fetchShipOptions(initialShipId || undefined);
                setShips(shipRes);

            } catch (err) {
                console.error("Options Load Error", err);
            }
        };
        loadInitialOptions();
    }, [isSuperAdmin, userCompanyId]);

    // ---  DYNAMIC LOAD: Update Ship Dropdown when Company Filter changes ---
    // useEffect(() => {
    //     const updateShipsForSelectedCompany = async () => {
    //         if (!isSuperAdmin) return; // Admins are locked to their own ships

    //         try {
    //             // If "All Companies" is selected, fetch all ships (undefined)
    //             // If a specific ID is selected, fetch only those ships
    //             const targetId = filters.companyId === "All Companies" ? undefined : filters.companyId;
    //             const updatedShips = await fetchShipOptions(targetId);
    //             setShips(updatedShips);
    //         } catch (err) {
    //             console.error("Dynamic Ship Fetch Error", err);
    //         }
    //     };

    //     updateShipsForSelectedCompany();
    // }, [filters.companyId, isSuperAdmin]);

    // --- 3. Main Fetch Function ---
    const fetchData = useCallback(async () => {
        setLoading(true);
        setError(null);

        try {
            // Build Payload for Backend POST
            const payload = {
                q: activeQuery.search || undefined,

                // Use null for "All" values
                company_id: activeQuery.companyId === "All Companies" ? null : activeQuery.companyId,
                ship_id: activeQuery.shipId === "All Ships" ? null : activeQuery.shipId,

                // Pass rank string directly if specific one selected
                rank: activeQuery.rank === "All Rank" ? null : activeQuery.rank,

                // Map "Active" -> "onboard" for backend
                status: activeQuery.status === "All Status" ? null : (STATUS_MAP[activeQuery.status] || activeQuery.status),

                page: activeQuery.page,
                limit: activeQuery.limit
            };

            // Call API
            const response = await filterCrewData(payload);
            console.log(response);

            // Extract from response (users array + total count)
            const rawUsers = response.users || [];
            const totalCount = response.total || 0;

            // Map Backend Data -> Frontend Interface
            const mappedRows: CrewMember[] = rawUsers.map((user: BackendUser) => {
                const matchedShip = ships.find((s) => String(s.ship_id) === String(user.ship_id));
                const shipName = user.ship_name || (matchedShip ? matchedShip.ship_name : "Not Assigned");

                return {
                    id: String(user.user_id),
                    seafarer_id: user.seafarer_id || "-",
                    name: user.full_name || "Unknown",
                    trip: user.trip != null ? String(user.trip) : "0",
                    embark: formatDate(user.embarkation_date),
                    disembark: formatDate(user.disembarkation_date),
                    // Map "onboard" -> "Active" for display
                    status: STATUS_MAP[user.status?.toLowerCase().trim() || ""] || user.status || "Unknown",
                    userId: user.username || "-",
                    password: user.plain_password || "-",
                    rank: user.rank || "-",
                    company: String(user.company_id),
                    ship: String(user.ship_id),
                    shipName: shipName,
                    role_id: user.role_id,
                    hasRecentActivity: user.has_recent_activity || false
                };
            });

            setData({ rows: mappedRows, total: totalCount });

        } catch (err: unknown) {
            setError(getApiErrorMessage(err, "Failed to load crew data"));
        } finally {
            setLoading(false);
        }
    }, [activeQuery, ships]);

    // --- 4. Trigger Fetch (Initial + Updates) ---
    useEffect(() => {
        fetchData();
    }, [fetchData]);

    // Update Input (UI Only)
    const handleInputChange = (key: string, value: string) => {
        setFilters(prev => {
            const newState = { ...prev, [key]: value };
            if (key === 'companyId') {
                newState.shipId = "All Ships";
                newState.rank = "All Rank";
                newState.status = "All Status";
            }
            else if (key === 'shipId') {
                newState.rank = "All Rank";
                newState.status = "All Status";
            }
            else if (key === 'rank') {
                newState.status = "All Status";
            }
            return newState;
        });
    };
    // Inside your Crew component...

    const handleBulkShipChange = async (ids: string[], shipId: string) => {
        try {

            await bulkUpdateCrewShip(ids, shipId);
            alert("Ship assignments updated successfully!");
        } catch (error) {
            console.error("Failed to update ships:", error);
            alert("Failed to update ship assignments. Please try again.");
        }
    };

    // --- MASS UPDATE EMBARKATION DATES ---
    const handleBulkEmbarkationChange = async (ids: string[], embarkationDate: string, disembarkationDate: string) => {
        try {
            setLoading(true);
            setError(null);

            await bulkUpdateEmbarkationDates(ids, embarkationDate, disembarkationDate);

            alert("Dates updated successfully!");
            fetchData(); // Refresh the table to show new dates
        } catch (err: unknown) {
            console.error("Failed to update Dates:", err);
            setError(getApiErrorMessage(err, "Failed to update dates"));
            alert("Failed to update dates. Please try again.");
        } finally {
            setLoading(false);
        }
    };
    // Apply Filters (Updates API State)
    const handleSearch = () => {
        setActiveQuery(prev => ({ ...prev, ...filters, page: 1 }));
    };
    const handleReset = () => {
        sessionStorage.removeItem("crew_filters");
        sessionStorage.removeItem("crew_query");
        const defaults = getDefaultFilters();
        setFilters(defaults);
        setActiveQuery({ ...defaults, page: 1, limit: 50 });
    };
    const handlePageChange = (newPage: number) => {
        setActiveQuery(prev => ({ ...prev, page: newPage }));
    };

    //Handling Export function
    const handleExport = () => {
        if (!data.rows || data.rows.length === 0) return alert("No data available to export.");

        //  Determine Company Name based on Role
        let rawCompanyName = "All_Companies";

        if (isSuperAdmin) {
            if (filters.companyId !== "All Companies") {
                const companyObj = companies.find(c => String(c.company_id) === String(filters.companyId));
                if (companyObj) rawCompanyName = companyObj.company_name;
            }
        } else {
            // For Admins: Try finding company in list, otherwise default to "My_Company"
            const adminCompany = companies.find(c => String(c.company_id) === String(userCompanyId));
            if (adminCompany) rawCompanyName = adminCompany.company_name;
            else rawCompanyName = "My_Company";
        }

        //  Determine Ship Name (With Robust Fallback)
        let rawShipName = "All_Ships";

        if (filters.shipId !== "All Ships") {
            //  Try finding it in the 'ships' dropdown list
            const shipObj = ships.find(s => String(s.ship_id) === String(filters.shipId));

            if (shipObj) {
                rawShipName = shipObj.ship_name;
            } else {
                // Fallback - Find it in the currently displayed table data
                const rowWithShip = data.rows.find(row => String(row.ship) === String(filters.shipId));
                if (rowWithShip) {
                    rawShipName = rowWithShip.shipName;
                } else {
                    // Strategy C: If all else fails, use the ID (prevents empty string)
                    rawShipName = filters.shipId;
                }
            }
        }

        // 3. Sanitize Filenames (Replace spaces with underscores)
        const companyNameForFile = rawCompanyName.replace(/\s+/g, '_');
        const shipNameForFile = rawShipName.replace(/\s+/g, '_');
        const dateString = new Date().toISOString().split('T')[0];

        const fileName = `${companyNameForFile}_${shipNameForFile}_${dateString}.xlsx`;

        // 4. Map Data & Export
        const exportData = data.rows.map((user) => ({
            "Seafarer ID": user.seafarer_id,
            "Full Name": user.name,
            "Ship": user.shipName,
            "Rank": user.rank,
            "Voyages": user.trip,
            "Status": user.status,
            "Embarkation": user.embark,
            "Disembarkation": user.disembark
        }));

        const worksheet = XLSX.utils.json_to_sheet(exportData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Crew List");
        XLSX.writeFile(workbook, fileName);
    };

    //Handle status change
    const handleStatusChange = async (dbId: string, newFrontendStatus: string) => {
        try {
            const dbStatus = STATUS_MAP[newFrontendStatus];
            await updateCrew(dbId, dbStatus);
            fetchData();
        } catch (err: unknown) {
            setError(getApiErrorMessage(err, "Individual update failed"));
        }
    };

    const handleBulkStatusChange = async (ids: string[], newFrontendStatus: string) => {
        try {
            setLoading(true);
            setError(null);
            await bulkUpdateCrewStatus(ids, newFrontendStatus);
            fetchData();
        } catch (err: unknown) {
            setError(getApiErrorMessage(err, "Bulk update failed"));
        } finally {
            setLoading(false);
        }
    };
    //sort ships
    const availableShips = useMemo(() => {
        const list = filters.companyId === "All Companies"
            ? ships
            : ships.filter(s => String(s.company_id) === String(filters.companyId));

        return list.sort((a, b) => a.ship_name.localeCompare(b.ship_name));
    }, [ships, filters.companyId]);

    // computed ranks
    // const uniqueRanks = useMemo(() => {
    //     const allRanks = new Set<string>();

    //     data.rows.forEach(u => {
    //         if (u.rank) allRanks.add(u.rank.toUpperCase());
    //     });

    //     return Array.from(allRanks)
    //         .filter(rank => {
    //             if (!rank) return false;
    //             const r = rank.trim().toUpperCase();
    //             return r !== "" && r !== "-" && r !== "SUPERADMIN" && r !== "SUPER ADMIN" && r !== "N/A";
    //         })
    //         .sort((a, b) => getRankPriority(a) - getRankPriority(b));
    // }, [data.rows]);

    useEffect(() => {
        // If we already locked the list, do nothing! (Keeps it constant)
        if (isRanksLocked) return;

        // Check if the current view is completely unfiltered
        const isUnfiltered =
            activeQuery.rank === "All Rank" &&
            activeQuery.status === "All Status" &&
            activeQuery.search === "";

        if (isUnfiltered && data.rows.length > 0) {
            const allRanks = new Set(BASE_RANKS);

            // Grab every rank from this unfiltered dataset
            data.rows.forEach(u => {
                if (u.rank) {
                    const r = u.rank.toUpperCase().trim();
                    if (r !== "" && r !== "-" && r !== "SUPERADMIN" && r !== "SUPER ADMIN" && r !== "N/A") {
                        allRanks.add(r);
                    }
                }
            });

            // Set the dropdown options and SORT them
            setUniqueRanks(Array.from(allRanks).sort((a, b) => getRankPriority(a) - getRankPriority(b)));

            // LOCK IT! It will never run this effect again, remaining totally constant.
            setIsRanksLocked(true);
        }
    }, [data.rows, activeQuery, isRanksLocked]);

    const totalPages = Math.ceil(data.total / activeQuery.limit);





    return (
        <div className="min-h-screen bg-white text-slate-900">
            {/* --- Add User Modal --- */}
            <AddUserModal
                isOpen={isAddUserModalOpen}
                onClose={() => setIsAddUserModalOpen(false)}
                onSuccess={fetchData}
                companies={companies}
                ships={ships}
                currentUserRoleId={currentUserRoleId}
            />
            <div className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8 space-y-5">
                {/*Header*/}
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <h1 className="text-2xl sm:text-[26px] font-bold text-slate-900 tracking-tight leading-snug">
                        Crew Management
                    </h1>
                    <div className="flex items-center gap-2.5 w-full sm:w-auto">
                        <button
                            onClick={() => setIsAddUserModalOpen(true)}
                            className="inline-flex items-center justify-center gap-1.5 bg-white hover:bg-slate-50 text-slate-800 font-medium text-sm px-4 py-2 rounded-lg border border-slate-200 shadow-2xs transition cursor-pointer flex-1 sm:flex-initial"
                        >
                            <UserPlus className="w-4 h-4 text-slate-600" /> Add User
                        </button>
                        <button
                            onClick={handleExport}
                            className="inline-flex items-center justify-center gap-1.5 bg-[#1d6ef8] hover:bg-[#165ed8] text-white font-medium text-sm px-4 py-2 rounded-lg shadow-2xs transition cursor-pointer flex-1 sm:flex-initial"
                        >
                            Export Crew
                        </button>
                    </div>
                </div>
                {/*Filters*/}
                <div className="bg-white rounded-2xl shadow-md p-5">
                    <div className={`grid grid-cols-1 sm:grid-cols-2 ${isSuperAdmin ? 'lg:grid-cols-5' : 'lg:grid-cols-4'} gap-4 items-end`}>
                        <input
                            type="text"
                            value={filters.search}
                            placeholder="Search by Name"
                            onChange={(e) => handleInputChange('search', e.target.value)}
                            className="w-full px-4 py-3 rounded-xl bg-slate-50 text-black text-sm outline-none focus:ring-2 focus:ring-blue-200"
                        />

                        {isSuperAdmin && (
                            <select
                                value={filters.companyId}
                                onChange={(e) => handleInputChange('companyId', e.target.value)}
                                className="w-full px-4 py-3 rounded-xl bg-slate-50 text-black text-sm outline-none cursor-pointer focus:ring-2 focus:ring-blue-200"
                            >
                                <option value="All Companies">All Companies</option>
                                {companies.map((comp) => (
                                    <option key={comp.company_id} value={comp.company_id}>{comp.company_name}</option>
                                ))}
                            </select>
                        )}

                        {/* Ship Filter */}
                        <div className="flex flex-col gap-2">
                            <select value={filters.shipId} onChange={(e) => handleInputChange('shipId', e.target.value)} className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 outline-none focus:ring-2 focus:ring-blue-500">
                                <option value="All Ships">All Ships</option>
                                {availableShips.map(s => <option key={s.ship_id} value={s.ship_id}>{s.ship_name}</option>)}
                            </select>
                        </div>

                        {/* Rank Filter */}
                        <div className="flex flex-col gap-2">
                            <select value={filters.rank} onChange={(e) => handleInputChange('rank', e.target.value)} className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 outline-none focus:ring-2 focus:ring-blue-500">
                                <option value="All Rank">All Ranks</option>
                                {uniqueRanks.map(r => <option key={r} value={r}>{r}</option>)}
                            </select>
                        </div>

                        <select
                            value={filters.status}
                            onChange={(e) => handleInputChange('status', e.target.value)}
                            className="w-full px-4 py-3 rounded-xl bg-slate-50 text-black text-sm outline-none cursor-pointer focus:ring-2 focus:ring-blue-200"
                        >
                            <option>All Status</option>
                            <option>Active</option>
                            <option>Paused</option>
                        </select>
                    </div>
                    <div className="flex justify-end gap-3 pt-2 border-t border-slate-100">
                        <button onClick={handleReset} className="px-6 py-2 text-slate-600 font-semibold hover:bg-slate-100 rounded-lg transition">Reset</button>
                        <button onClick={handleSearch} className="px-8 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg shadow-md transition flex items-center gap-2">Search</button>
                    </div>
                </div>
                {/*Table*/}
                <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                    {loading ? (
                        <div className="p-16 text-center flex flex-col items-center gap-3">
                            <div className="animate-spin rounded-full h-8 w-8 border-2 border-slate-200 border-t-blue-600" />
                            <p className="text-sm font-medium text-slate-600 italic">Synchronizing Fleet...</p>
                        </div>
                    ) : error ? (
                        <div className="p-8 text-center bg-red-50 text-red-700 font-semibold flex flex-col items-center gap-2">
                            <p>{error}</p>
                            <button onClick={() => window.location.reload()} className="text-xs underline text-red-500">Retry Connection</button>
                        </div>
                    ) : (
                        <>
                            <CrewTable
                                data={data.rows}
                                onStatusChange={handleStatusChange}
                                onBulkStatusChange={handleBulkStatusChange}

                                onBulkShipChange={handleBulkShipChange}
                                onBulkEmbarkationChange={handleBulkEmbarkationChange}
                                currentUserRoleId={userRole}
                                currentUserCompanyId={userCompanyId}
                            />
                            {/**Pagination */}
                            {data.total > 0 && (
                                <div className="flex flex-col sm:flex-row items-center justify-between px-6 py-4 border-t border-slate-200 bg-slate-50 gap-4">
                                    <div className="text-sm text-slate-600 text-center sm:text-left">
                                        Showing <span className="font-bold text-slate-900">{((activeQuery.page - 1) * activeQuery.limit) + 1}</span> to{' '}
                                        <span className="font-bold text-slate-900">{Math.min(activeQuery.page * activeQuery.limit, data.total)}</span> of{' '}
                                        <span className="font-bold text-slate-900">{data.total}</span> results
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={() => handlePageChange(Math.max(activeQuery.page - 1, 1))}
                                            disabled={activeQuery.page === 1}
                                            className="group flex items-center gap-2 px-4 py-2 bg-white border border-slate-300 rounded-lg text-sm font-medium text-slate-700 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm"
                                        >
                                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" /></svg>
                                            <span>Previous</span>
                                        </button>

                                        <span className="hidden sm:inline-flex px-4 py-2 bg-slate-100 text-slate-600 text-sm font-semibold rounded-lg border border-slate-200">
                                            Page {activeQuery.page} / {totalPages || 1}
                                        </span>
                                        {/* Mobile simple page indicator */}
                                        <span className="sm:hidden text-sm font-medium text-slate-600">
                                            {activeQuery.page} / {totalPages || 1}
                                        </span>

                                        <button
                                            onClick={() => handlePageChange(Math.min(activeQuery.page + 1, totalPages))}
                                            disabled={activeQuery.page >= totalPages}
                                            className="group flex items-center gap-2 px-4 py-2 bg-white border border-slate-300 rounded-lg text-sm font-medium text-slate-700 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm"
                                        >
                                            <span>Next</span>
                                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" /></svg>
                                        </button>
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>


        </div>
    );
};

export default Crew;