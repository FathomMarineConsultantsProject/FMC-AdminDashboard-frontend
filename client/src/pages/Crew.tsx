import { useState, useEffect, useMemo } from 'react';
import * as XLSX from 'xlsx';
import CrewTable from '../features/crew/CrewTable';
import {
    fetchAllCompanies,
    fetchAllCrewData,
    fetchAllShips,
    updateCrew,
    bulkUpdateCrewStatus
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
    role_id?: number; // Added to capture backend role ID
}

interface RawUser {
    user_id: string; 
    seafarer_id: string; 
    full_name: string | null;
    rank: string | null; 
    trip: number | null; 
    status: string | null;
    username: string | null; 
    company_id: string | null; 
    ship_id: string | null;
    role_id?: number; // Capturing role_id from backend
    password_hash: string | null; 
    plain_password?: string;
    embarkation_date: string | null; 
    disembarkation_date: string | null;
}

interface Company {
    company_id: string;
    company_name: string;
}

interface Ship {
    ship_id: string;
    ship_name: string;
}

interface ApiErrorResponse {
    error: string;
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

const Crew = () => {
    // Auth & Role Data
    const [userRole] = useState<string>(() =>
        (localStorage.getItem('role') || "").toLowerCase().trim()
    );
    const [userCompanyId] = useState<string | null>(() => localStorage.getItem('company_id'));

    // Data States
    const [users, setUsers] = useState<CrewMember[]>([]);
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [companies, setCompanies] = useState<Company[]>([]);
    const [ships, setShips] = useState<Ship[]>([]);

    // Filter States
    const [searchedTerm, setSearchedTerm] = useState("");
    const [selectedCompany, setSelectedCompany] = useState("All Companies");
    const [selectedRank, setSelectedRank] = useState("All Rank");
    const [selectedStatus, setSelectedStatus] = useState("All Status");
    const [selectedShip, setSelectedShip] = useState("All Ships");

    const isSuperAdmin = userRole === 'super_admin' || userRole === 'superadmin';

    // --- Fetch Data 
    useEffect(() => {
        const loadInitialData = async () => {
            try {
                setLoading(true);
                setError(null);

                // Re-calculating role locally inside effect for production stability
                const roleFromStorage = (localStorage.getItem('role') || "").toLowerCase().trim();
                const isSA = roleFromStorage === 'super_admin' || roleFromStorage === 'superadmin';
                const isA = roleFromStorage === 'admin';

                // Fetching all data in parallel
                const [crewRes, companyRes, shipRes] = await Promise.all([
                    fetchAllCrewData(),
                    isSA ? fetchAllCompanies() : Promise.resolve([] as Company[]),
                    (isSA || isA) ? fetchAllShips() : Promise.resolve([] as Ship[])
                ]);

                setCompanies(companyRes || []);
                setShips(shipRes || []);

                setUsers(
                    (crewRes as RawUser[]).map((user) => ({
                        id: String(user.user_id),
                        seafarer_id: user.seafarer_id || "-",
                        name: user.full_name || "Unknown",
                        trip: user.trip != null ? String(user.trip) : "0",
                        embark: user.embarkation_date || "-",
                        disembark: user.disembarkation_date || "-",
                        status: STATUS_MAP[user.status?.toLowerCase().trim() || ""] || "Unknown",
                        userId: user.username || "-",
                        password: user.plain_password || "-",
                        rank: user.rank || "-",
                        company: String(user.company_id),
                        ship: String(user.ship_id),
                        role_id: user.role_id 
                    }))
                );
            } catch (err: unknown) {
                console.error("Vercel Load Error:", err);
                setError(getApiErrorMessage(err, "Failed to load database records"));
            } finally {
                setLoading(false);
            }
        };

        loadInitialData();
    }, []); 

    // --- Dynamic Filter Options ---
    const dynamicRankOptions = useMemo(() => {
        const ranks = users.map(user => user.rank);
        const uniqueRanks = Array.from(new Set(ranks)).filter(r => r && r !== "N/A");
        return ["All Rank", ...uniqueRanks.sort()];
    }, [users]);

    const dynamicShipOptions = useMemo(() => {
        const shipNames = ships.map(s => s.ship_name);
        return ["All Ships", ...shipNames.sort()];
    }, [ships]);

    // --- Action Handlers ---
    const handleBulkStatusChange = async (ids: string[], newFrontendStatus: string) => {
        try {
            setLoading(true);
            setError(null);
            await bulkUpdateCrewStatus(ids, newFrontendStatus);
            setUsers(prevUsers =>
                prevUsers.map(user =>
                    ids.includes(user.id) ? { ...user, status: newFrontendStatus } : user
                )
            );
        } catch (err: unknown) {
            setError(getApiErrorMessage(err, "Bulk update failed"));
        } finally {
            setLoading(false);
        }
    };

    const handleStatusChange = async (dbId: string, newFrontendStatus: string) => {
        try {
            const dbStatus = STATUS_MAP[newFrontendStatus];
            await updateCrew(dbId, dbStatus);
            setUsers(prevUsers =>
                prevUsers.map(user =>
                    user.id === dbId ? { ...user, status: newFrontendStatus } : user
                )
            );
        } catch (err: unknown) {
            setError(getApiErrorMessage(err, "Individual update failed"));
        }
    };

    // --- Filtering Logic (Role ID Based) ---
    const filteredUsers = useMemo(() => {
        return users.filter((user: CrewMember) => {
            // 1. Management Exclusion: Filter Role ID 1 (SuperAdmin) and 2 (Admin)
            const isNotManagement = user.role_id !== 1 && user.role_id !== 2;
            
            // 2. Search Filter
            const matchesSearch =
                user.name.toLowerCase().includes(searchedTerm.toLowerCase()) ||
                user.seafarer_id.toLowerCase().includes(searchedTerm.toLowerCase());

            // 3. Company Filter
            let matchesCompany = true;
            if (isSuperAdmin) {
                matchesCompany = selectedCompany === "All Companies" || user.company === selectedCompany;
            } else {
                matchesCompany = user.company === userCompanyId;
            }

            // 4. Status & Rank Filters
            const matchesStatus = selectedStatus === "All Status" || user.status === selectedStatus;
            const matchesRank = selectedRank === "All Rank" || user.rank === selectedRank;
            
            // 5. Ship Filter
            const shipObj = ships.find(s => String(s.ship_id) === user.ship);
            const matchesShip = selectedShip === "All Ships" || shipObj?.ship_name === selectedShip;

            return isNotManagement && matchesSearch && matchesCompany && matchesStatus && matchesRank && matchesShip;
        });
    }, [users, searchedTerm, selectedCompany, selectedStatus, selectedRank, selectedShip, ships, isSuperAdmin, userCompanyId]);

    const handleExport = () => {
        if (filteredUsers.length === 0) return alert("No data available to export.");
        const exportData = filteredUsers.map((user) => ({
            "Seafarer ID": user.seafarer_id,
            "Full Name": user.name,
            "Trip": user.trip,
            "Rank": user.rank,
            "Status": user.status,
            "Ship": ships.find(s => String(s.ship_id) === user.ship)?.ship_name || "N/A",
            "Embarkation": user.embark,
            "Disembarkation": user.disembark
        }));

        const worksheet = XLSX.utils.json_to_sheet(exportData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Crew List");
        XLSX.writeFile(workbook, `Crew_Report_${new Date().toISOString().split('T')[0]}.xlsx`);
    };

    return (
        <div className="min-h-screen bg-slate-50">
            <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8 space-y-5">
                {/* Header */}
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl sm:text-3xl font-extrabold text-black tracking-tight">
                            Crew Management
                        </h1>
                    </div>

                    <button
                        onClick={handleExport}
                        className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm px-6 py-3 rounded-xl shadow-md transition w-full sm:w-auto justify-center"
                    >
                        Export Crew
                    </button>
                </div>

                {/* Filters */}
                <div className="bg-white rounded-2xl shadow-md p-5">
                    <div className={`grid grid-cols-1 sm:grid-cols-2 ${isSuperAdmin ? 'lg:grid-cols-5' : 'lg:grid-cols-4'} gap-4 items-end`}>
                        {/* Search */}
                        <div>
                            <input
                                type="text"
                                value={searchedTerm}
                                placeholder="Search by Name"
                                onChange={(e) => setSearchedTerm(e.target.value)}
                                className="w-full px-4 py-3 rounded-xl bg-slate-50 text-black text-sm outline-none focus:ring-2 focus:ring-blue-200"
                            />
                        </div>

                        {/* Company Filter - SuperAdmin Only */}
                        {isSuperAdmin && (
                            <div>
                                <select
                                    value={selectedCompany}
                                    onChange={(e) => setSelectedCompany(e.target.value)}
                                    className="w-full px-4 py-3 rounded-xl bg-slate-50 text-black text-sm outline-none cursor-pointer focus:ring-2 focus:ring-blue-200"
                                >
                                    <option value="All Companies">All Companies</option>
                                    {companies.map((comp) => (
                                        <option key={comp.company_id} value={comp.company_id}>
                                            {comp.company_name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        )}

                        {/* Ship Filter */}
                        <div>
                            <input
                                list="ship-options"
                                placeholder="Search ship..."
                                value={selectedShip === "All Ships" ? "" : selectedShip}
                                onChange={(e) => setSelectedShip(e.target.value || "All Ships")}
                                className="w-full px-4 py-3 rounded-xl bg-slate-50 text-black text-sm outline-none focus:ring-2 focus:ring-blue-200"
                            />
                            <datalist id="ship-options">
                                {dynamicShipOptions.map((s, i) => <option key={i} value={s} />)}
                            </datalist>
                        </div>

                        {/* Rank Filter */}
                        <div>
                            <input
                                list="rank-options"
                                placeholder="Search rank..."
                                value={selectedRank === "All Rank" ? "" : selectedRank}
                                onChange={(e) => setSelectedRank(e.target.value || "All Rank")}
                                className="w-full px-4 py-3 rounded-xl bg-slate-50 text-black text-sm outline-none focus:ring-2 focus:ring-blue-200"
                            />
                            <datalist id="rank-options">
                                {dynamicRankOptions.map((r, i) => <option key={i} value={r} />)}
                            </datalist>
                        </div>

                        {/* Status Filter */}
                        <div>
                            <select
                                value={selectedStatus}
                                onChange={(e) => setSelectedStatus(e.target.value)}
                                className="w-full px-4 py-3 rounded-xl bg-slate-50 text-black text-sm outline-none cursor-pointer focus:ring-2 focus:ring-blue-200"
                            >
                                <option>All Status</option>
                                <option>Active</option>
                                <option>Paused</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* Table Section */}
                <div className="bg-white rounded-2xl shadow-md overflow-hidden">
                    {loading ? (
                        <div className="p-16 text-center flex flex-col items-center gap-3">
                            <div className="animate-spin rounded-full h-8 w-8 border-2 border-slate-200 border-t-blue-600" />
                            <p className="text-sm font-medium text-slate-600 italic">Synchronizing Fleet Database...</p>
                        </div>
                    ) : error ? (
                        <div className="p-8 text-center bg-red-50 text-red-700 font-semibold flex flex-col items-center gap-2">
                            <p>{error}</p>
                            <button onClick={() => window.location.reload()} className="text-xs underline text-red-500">Retry Connection</button>
                        </div>
                    ) : (
                        <CrewTable
                            data={filteredUsers}
                            onStatusChange={handleStatusChange}
                            onBulkStatusChange={handleBulkStatusChange}
                        />
                    )}
                </div>
            </div>
        </div>
    );
};

export default Crew;