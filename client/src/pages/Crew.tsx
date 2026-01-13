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
    shipName: string; 
    role_id?: number; 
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
    role_id?: number; 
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
    // Added optional in case API doesn't return it, 
    // but logic requires it for filtering
    company_id?: string; 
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

const RANK_PRIORITY: Record<string, number> = {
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

const formatDate = (dateString: string | null)=>{
    if(!dateString)
    {
        return "-";
    }
    try {
        return new Date(dateString).toISOString().split('T')[0];
    } catch {
        return dateString;
    }
}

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

    // --- Fetch Data ---
    useEffect(() => {
        const loadInitialData = async () => {
            try {
                setLoading(true);
                setError(null);

                const roleFromStorage = (localStorage.getItem('role') || "").toLowerCase().trim();
                const isSA = roleFromStorage === 'super_admin' || roleFromStorage === 'superadmin';
                const isA = roleFromStorage === 'admin';

                // Parallel fetch with explicit types
                const [crewRes, companyRes, shipRes]: [RawUser[], Company[], Ship[]] = await Promise.all([
                    fetchAllCrewData(),
                    isSA ? fetchAllCompanies() : Promise.resolve([] as Company[]),
                    (isSA || isA) ? fetchAllShips() : Promise.resolve([] as Ship[])
                ]);

                setCompanies(companyRes || []);
                setShips(shipRes || []);

                const mappedUsers: CrewMember[] = crewRes.map((user) => {
                    // FIX: Explicitly typed 's' as Ship to avoid implicit 'any' error
                    const matchedShip = shipRes?.find((s: Ship) => String(s.ship_id) === String(user.ship_id));
                    
                    return {
                        id: String(user.user_id),
                        seafarer_id: user.seafarer_id || "-",
                        name: user.full_name || "Unknown",
                        trip: user.trip != null ? String(user.trip) : "0",
                        embark: formatDate(user.embarkation_date),
                        disembark: formatDate(user.disembarkation_date),
                        status: STATUS_MAP[user.status?.toLowerCase().trim() || ""] || "Unknown",
                        userId: user.username || "-",
                        password: user.plain_password || "-",
                        rank: user.rank || "-",
                        company: String(user.company_id),
                        ship: String(user.ship_id),
                        shipName: matchedShip ? matchedShip.ship_name : "Not Assigned",
                        role_id: user.role_id 
                    };
                });

                setUsers(mappedUsers);
            } catch (err: unknown) {
                console.error("Vercel Load Error:", err);
                setError(getApiErrorMessage(err, "Failed to load database records"));
            } finally {
                setLoading(false);
            }
        };

        loadInitialData();
    }, []); 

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
    useEffect(() => {
        setSelectedShip("All Ships");
    }, [selectedCompany]);
    useEffect(() => {
        setSelectedRank("All Rank");
    }, [selectedCompany, selectedShip]);
    useEffect(() => {
        setSelectedStatus("All Status");
    }, [selectedCompany, selectedShip,selectedRank]);
    // --- Filter Execution ---
    const filteredUsers = useMemo(() => {
        return users.filter((user: CrewMember) => {
            // 1. Management Exclusion (Role 1 & 2)
            const isNotManagement = user.role_id !== 1 && user.role_id !== 2;
            
            // 2. Search Filter
            const matchesSearch =
                user.name.toLowerCase().includes(searchedTerm.toLowerCase()) ||
                user.seafarer_id.toLowerCase().includes(searchedTerm.toLowerCase());

            // 3. Company Filter logic
            let matchesCompany = true;
            if (isSuperAdmin) {
                matchesCompany = selectedCompany === "All Companies" || user.company === selectedCompany;
            } else {
                matchesCompany = user.company === userCompanyId;
            }

            // 4. Status, Rank & Ship Dropdowns
            const matchesStatus = selectedStatus === "All Status" || user.status === selectedStatus;
            const matchesRank = selectedRank === "All Rank" || user.rank === selectedRank;
            const matchesShip = selectedShip === "All Ships" || user.shipName === selectedShip;

            return isNotManagement && matchesSearch && matchesCompany && matchesShip && matchesRank && matchesStatus ;
        });
    }, [users, searchedTerm, selectedCompany, selectedStatus, selectedRank, selectedShip, isSuperAdmin, userCompanyId]);

    // --- Dynamic Filter Options ---
    
    // Rank Options (Sorted by Priority)
    const dynamicRankOptions = useMemo(() => {
        const uniqueRanks = Array.from(new Set(filteredUsers.map(u => u.rank)))
            .filter(r => r && r !== "-" && r !== "N/A");

        return ["All Rank", ...uniqueRanks.sort((a, b) => getRankPriority(a) - getRankPriority(b))];
    }, [filteredUsers]);

    // Ship Options (Filtered by selected Company)
    const dynamicShipOptions = useMemo(() => {
        // Only show ships for the selected company
        const availableShips = selectedCompany === "All Companies"
            ? ships
            : ships.filter(s => String(s.company_id) === String(selectedCompany));

        const shipNames = availableShips.map(s => s.ship_name);
        return ["All Ships", ...shipNames.sort()];
    }, [ships, selectedCompany]);

    const handleExport = () => {
    if (filteredUsers.length === 0) return alert("No data available to export.");

    // 1. Determine Company Name based on Role
    let rawCompanyName = "All_Companies";

    if (isSuperAdmin) {
        // Look up name if a specific company is selected
        if (selectedCompany !== "All Companies") {
            const companyObj = companies.find(c => String(c.company_id) === String(selectedCompany));
            rawCompanyName = companyObj ? companyObj.company_name : "All_Companies";
        }
    } else {
        // For Admins, use the company name from the first user or the companies list
        const adminCompany = companies.find(c => String(c.company_id) === String(userCompanyId));
        rawCompanyName = adminCompany ? adminCompany.company_name : "My_Company";
    }

    // 2. Sanitize for Filename
    const companyNameForFile = rawCompanyName.replace(/\s+/g, '_');
    const shipNameForFile = selectedShip !== "All Ships" 
        ? selectedShip.replace(/\s+/g, '_') 
        : "All_Ships";
    
    const dateString = new Date().toISOString().split('T')[0];

    // 3. FIX: Use 'companyNameForFile' in the template literal to resolve the warning
    const fileName = `${companyNameForFile}_${shipNameForFile}_${dateString}.xlsx`;

    // Map the data for the Excel sheet
    const exportData = filteredUsers.map((user) => ({
        "Seafarer ID": user.seafarer_id,
        "Full Name": user.name,
        "Ship": user.shipName,
        "Rank": user.rank,
        "Voyages": user.trip,
        "Status": user.status,
        "Embarkation": user.embark,
        "Disembarkation": user.disembark
    }));

    // Generate and download
    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Crew List");
    XLSX.writeFile(workbook, fileName);
};

    return (
        <div className="min-h-screen bg-slate-50">
            <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8 space-y-5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <h1 className="text-2xl sm:text-3xl font-extrabold text-black tracking-tight">
                        Crew Management
                    </h1>
                    <button
                        onClick={handleExport}
                        className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm px-6 py-3 rounded-xl shadow-md transition w-full sm:w-auto justify-center"
                    >
                        Export Crew
                    </button>
                </div>

                <div className="bg-white rounded-2xl shadow-md p-5">
                    <div className={`grid grid-cols-1 sm:grid-cols-2 ${isSuperAdmin ? 'lg:grid-cols-5' : 'lg:grid-cols-4'} gap-4 items-end`}>
                        <input
                            type="text"
                            value={searchedTerm}
                            placeholder="Search by Name"
                            onChange={(e) => setSearchedTerm(e.target.value)}
                            className="w-full px-4 py-3 rounded-xl bg-slate-50 text-black text-sm outline-none focus:ring-2 focus:ring-blue-200"
                        />

                        {isSuperAdmin && (
                            <select
                                value={selectedCompany}
                                onChange={(e) => setSelectedCompany(e.target.value)}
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
                            <select
                                value={selectedShip}
                                onChange={(e) => setSelectedShip(e.target.value)}
                                className="w-full px-4 py-3 rounded-xl bg-white border border-slate-200 text-black text-sm outline-none cursor-pointer focus:ring-2 focus:ring-blue-200 focus:border-blue-400 transition-all shadow-sm"
                            >
                                {dynamicShipOptions.map((ship, i) => (
                                    <option key={i} value={ship} className="bg-white text-black">
                                        {ship}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Rank Filter */}
                        <div className="flex flex-col gap-2">
                            <select
                                value={selectedRank}
                                onChange={(e) => setSelectedRank(e.target.value)}
                                className="w-full px-4 py-3 rounded-xl bg-white border border-slate-200 text-black text-sm outline-none cursor-pointer focus:ring-2 focus:ring-blue-200 focus:border-blue-400 transition-all shadow-sm"
                            >
                                {dynamicRankOptions.map((rank, i) => (
                                    <option key={i} value={rank} className="bg-white text-black">
                                        {rank}
                                    </option>
                                ))}
                            </select>
                        </div>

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