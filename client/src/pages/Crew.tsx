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
import axios, { AxiosError } from 'axios';

// --- Interfaces ---
interface CrewMember {
    id: string; seafarer_id: string; name: string; trip: string;
    embark: string; disembark: string; userId: string; password: string;
    status: string; rank: string; company: string; ship: string; 
}

interface RawUser {
    user_id: string; seafarer_id: string; full_name: string | null;
    rank: string | null; trip: number | null; status: string | null;
    username: string | null; company_id: string | null; ship_id: string | null;
    password_hash: string | null; plain_password?: string;
    embarkation_date: string | null; disembarkation_date: string | null;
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

const Crew = () => {
    // Auth & Role Data
    const [userRole] = useState<string>(() => (localStorage.getItem('role') || "").toLowerCase().trim());
    const [userCompanyId] = useState<string | null>(() => localStorage.getItem('company_id'));

    // Data States
    const [users, setUsers] = useState<CrewMember[]>([]);
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [companies, setCompanies] = useState<Company[]>([]);
    const [ships, setShips] = useState<Ship[]>([]);

    // Filter States (Original typing-enabled logic preserved)
    const [searchedTerm, setSearchedTerm] = useState("");
    const [selectedCompany, setSelectedCompany] = useState("All Companies");
    const [selectedRank, setSelectedRank] = useState("All Rank");
    const [selectedStatus, setSelectedStatus] = useState("All Status");
    const [selectedShip, setSelectedShip] = useState("All Ships");

    const isSuperAdmin = userRole === 'super_admin' || userRole === 'superadmin';
    const isAdmin = userRole === "admin";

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

    // 1. MASS UPDATE HANDLER
    const handleBulkStatusChange = async (ids: string[], newFrontendStatus: string) => {
        try {
            setLoading(true);
            setError(null);
            await bulkUpdateCrewStatus(ids, newFrontendStatus);
            
            setUsers(prevUsers => prevUsers.map(user => 
                ids.includes(user.id) ? { ...user, status: newFrontendStatus } : user
            ));
        } catch (err: any) {
            setError(err.response?.data?.error || "Bulk update failed");
        } finally {
            setLoading(false);
        }
    };

    // 2. INDIVIDUAL UPDATE HANDLER
    const handleStatusChange = async (dbId: string, newFrontendStatus: string) => {
        try {
            const dbStatus = STATUS_MAP[newFrontendStatus];
            await updateCrew(dbId, dbStatus);
            setUsers(prevUsers => prevUsers.map(user => 
                user.id === dbId ? { ...user, status: newFrontendStatus } : user
            ));
        } catch (err: any) {
            setError("Individual update failed");
        }
    };

    // 3. EXPORT TO EXCEL HANDLER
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

    useEffect(() => {
        const loadInitialData = async () => {
            try {
                setLoading(true);
                const [crewRes, companyRes, shipRes] = await Promise.all([
                    fetchAllCrewData(),
                    isSuperAdmin ? fetchAllCompanies() : Promise.resolve([]),
                    (isSuperAdmin || isAdmin) ? fetchAllShips() : Promise.resolve([])
                ]);
                setCompanies(companyRes);
                setShips(shipRes);
                setUsers(crewRes.map((user: RawUser) => ({
                    id: String(user.user_id),
                    seafarer_id: user.seafarer_id || "N/A",
                    name: user.full_name || "Unknown",
                    trip: user.trip != null ? String(user.trip) : "N/A",
                    embark: user.embarkation_date || "N/A",
                    disembark: user.disembarkation_date || "N/A",
                    status: STATUS_MAP[user.status?.toLowerCase().trim() || ""] || "Unknown",
                    userId: user.username || "N/A",
                    password: user.plain_password || "********",
                    rank: user.rank || "N/A",
                    company: String(user.company_id),
                    ship: String(user.ship_id)
                })));
            } catch (err) { setError("Failed to load data"); } finally { setLoading(false); }
        };
        loadInitialData();
    }, [isSuperAdmin, isAdmin]);

    // Filtering Logic (Preserved original typing capability)
    const filteredUsers = users.filter((user) => {
        const matchesSearch = user.name.toLowerCase().includes(searchedTerm.toLowerCase()) || 
                            user.seafarer_id.toLowerCase().includes(searchedTerm.toLowerCase());

        let matchesCompany = true;
        if (isSuperAdmin) {
            const companyObj = companies.find(c => String(c.company_id) === user.company);
            const userCompName = companyObj?.company_name.toLowerCase() || "";
            matchesCompany = selectedCompany === "All Companies" || 
                            user.company === selectedCompany ||
                            userCompName.includes(selectedCompany.toLowerCase());
        } else { matchesCompany = user.company === userCompanyId; }

        const matchesStatus = selectedStatus === "All Status" || user.status === selectedStatus;
        const matchesRank = selectedRank === "All Rank" || user.rank === selectedRank;
        const shipObj = ships.find(s => String(s.ship_id) === user.ship);
        const matchesShip = selectedShip === "All Ships" || shipObj?.ship_name === selectedShip;

        return matchesSearch && matchesCompany && matchesStatus && matchesRank && matchesShip;
    });

    return (
        <div className='p-6 space-y-6 animate-fade-in'>
            <div className='flex justify-between items-center mb-6'>
                <h1 className='text-3xl font-bold text-[#043E52] tracking-tight'>Crew Management</h1>
                {/* RESTORED EXCEL BUTTON */}
                <button 
                    onClick={handleExport} 
                    className='bg-[#1C9290] text-white px-6 py-2 rounded-xl font-semibold text-sm hover:bg-[#157a78] transition-all shadow-sm flex items-center gap-2'
                >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                    Export Crew
                </button>
            </div>
            
            <div className='bg-white p-5 rounded-2xl shadow-sm border border-slate-100'>
                <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-end'>
                    {/* Search */}
                    <div>
                        <label className='block text-xs font-bold text-slate-500 mb-2 uppercase'>Search</label>
                        <input type='text' value={searchedTerm} placeholder='Name or ID' onChange={(e) => setSearchedTerm(e.target.value)}
                            className='w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none' />
                    </div>

                    {/* Ship */}
                    <div>
                        <label className='block text-xs font-bold text-slate-500 mb-2 uppercase'>Ship</label>
                        <input list="ship-options" placeholder="Search ship..." value={selectedShip === "All Ships" ? "" : selectedShip}
                            onChange={(e) => setSelectedShip(e.target.value || "All Ships")}
                            className='w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none' />
                        <datalist id="ship-options">{dynamicShipOptions.map((s, i) => <option key={i} value={s} />)}</datalist>
                    </div>

                    {/* Rank */}
                    <div>
                        <label className='block text-xs font-bold text-slate-500 mb-2 uppercase'>Rank</label>
                        <input list="rank-options" placeholder="Search rank..." value={selectedRank === "All Rank" ? "" : selectedRank}
                            onChange={(e) => setSelectedRank(e.target.value || "All Rank")}
                            className='w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none' />
                        <datalist id="rank-options">{dynamicRankOptions.map((r, i) => <option key={i} value={r} />)}</datalist>
                    </div>

                    {/* Status */}
                    <div>
                        <label className='block text-xs font-bold text-slate-500 mb-2 uppercase'>Status</label>
                        <select value={selectedStatus} onChange={(e) => setSelectedStatus(e.target.value)}
                            className='w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none cursor-pointer'>
                            <option>All Status</option><option>Active</option><option>Paused</option>
                        </select>
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                {loading ? (
                    <div className='p-20 text-center animate-pulse flex flex-col items-center gap-3'>
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#1C9290]"></div>
                        <p className="text-slate-500 font-medium">Synchronizing Database...</p>
                    </div>
                ) : error ? (
                    <div className="p-10 text-center text-red-500 font-bold bg-red-50 border-b border-red-100">{error}</div>
                ) : (
                    <CrewTable 
                        data={filteredUsers} 
                        onStatusChange={handleStatusChange} 
                        onBulkStatusChange={handleBulkStatusChange} 
                    />
                )}
            </div>
        </div>
    );
};

export default Crew;