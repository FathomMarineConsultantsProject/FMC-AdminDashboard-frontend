import { useState, useEffect, useMemo } from 'react';
import * as XLSX from 'xlsx';
import CrewTable from '../features/crew/CrewTable';
import { fetchAllCompanies, fetchAllCrewData, fetchAllShips, updateCrew } from '@/features/crew/api';
import axios, { AxiosError } from 'axios';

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
}

interface RawUser {
    user_id: string;
    seafarer_id: string;
    full_name: string | null;
    rank: string | null;
    trip: number | null;
    embarkation_date: string | null;
    disembarkation_date: string | null;
    status: string | null;
    username: string | null;
    company_id: string | null;
    ship_id: string | null;
    password_hash: string | null;
    plain_password?: string;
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
    "onboard": "Active",
    "offboard": "Paused",
    "Onboard": "Active",
    "Offboard": "Paused",
    "Active": "Onboard",
    "Paused": "Offboard"
};

const Crew = () => {
    const [userRole] = useState<string>(() => (localStorage.getItem('role') || "").toLowerCase().trim());
    const [userCompanyId] = useState<string | null>(() => localStorage.getItem('company_id'));

    const [users, setUsers] = useState<CrewMember[]>([]);
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [companies, setCompanies] = useState<Company[]>([]);
    const [ships, setShips] = useState<Ship[]>([]);

    const [searchedTerm, setSearchedTerm] = useState("");
    const [selectedCompany, setSelectedCompany] = useState("All Companies");
    const [selectedRank, setSelectedRank] = useState("All Rank");
    const [selectedStatus, setSelectedStatus] = useState("All Status");
    const [selectedShip, setSelectedShip] = useState("All Ships");

    const isSuperAdmin = userRole === 'super_admin' || userRole === 'superadmin';
    const isAdmin = userRole === "admin";

    const statusOptions = ["All Status", "Active", "Paused"];

    const dynamicRankOptions = useMemo(() => {
        const ranks = users.map(user => user.rank);
        const uniqueRanks = Array.from(new Set(ranks)).filter(r => r && r !== "N/A");
        return ["All Rank", ...uniqueRanks.sort()];
    }, [users]);

    const dynamicShipOptions = useMemo(() => {
        const shipNames = ships.map(s => s.ship_name);
        return ["All Ships", ...shipNames.sort()];
    }, [ships]);

    const handleStatusChange = async (dbId: string, newFrontendStatus: string) => {
        try {
            const dbStatus = STATUS_MAP[newFrontendStatus];
            await updateCrew(dbId, dbStatus);
            setUsers(prevUsers => prevUsers.map(user => 
                user.id === dbId ? { ...user, status: newFrontendStatus } : user
            ));
        } catch (err: unknown) {
            if (axios.isAxiosError(err)) {
                const axiosError = err as AxiosError<ApiErrorResponse>;
                setError(axiosError.response?.data?.error || "Could not update status");
            }
        }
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

                if (isSuperAdmin) setCompanies(companyRes);
                setShips(shipRes);

                const formattedData: CrewMember[] = crewRes.map((user: RawUser) => ({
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
                    company: user.company_id || "N/A",
                    ship: user.ship_id || "N/A"
                }));
                setUsers(formattedData);
            } catch (err: unknown) {
                if (axios.isAxiosError(err)) {
                    setError(err.response?.data?.error || "Failed to load data");
                }
            } finally {
                setLoading(false);
            }
        };
        loadInitialData();
    }, [isSuperAdmin, isAdmin]);

    const filteredUsers = users.filter((user: CrewMember) => {
        const matchesSearch = user.name.toLowerCase().includes(searchedTerm.toLowerCase()) || 
                            user.seafarer_id.toLowerCase().includes(searchedTerm.toLowerCase());

        let matchesCompany = true;
        if (isSuperAdmin) {
            const companyObj = companies.find(c => c.company_id === user.company);
            const userCompName = companyObj?.company_name.toLowerCase() || "";
            matchesCompany = selectedCompany === "All Companies" || 
                            selectedCompany === "" ||
                            user.company === selectedCompany ||
                            userCompName.includes(selectedCompany.toLowerCase());
        } else {
            matchesCompany = user.company === userCompanyId;
        }

        const matchesStatus = selectedStatus === "All Status" || user.status === selectedStatus;
        const matchesRank = selectedRank === "All Rank" || selectedRank === "" || user.rank === selectedRank;

        const assignedShipName = ships.find(s => s.ship_id === user.ship)?.ship_name || "";
        const matchesShip = selectedShip === "All Ships" || selectedShip === "" || assignedShipName === selectedShip;

        return matchesSearch && matchesCompany && matchesStatus && matchesRank && matchesShip;
    });

    const handleExport = () => {
        if (filteredUsers.length === 0) return alert("No data available to export.");
        const exportData = filteredUsers.map((user) => ({
            "Seafarer ID": user.seafarer_id,
            "Full Name": user.name,
            "Trip": user.trip,
            "Rank": user.rank,
            "Status": user.status,
            "Ship": ships.find(s => s.ship_id === user.ship)?.ship_name || "N/A"
        }));
        const worksheet = XLSX.utils.json_to_sheet(exportData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Crew List");
        XLSX.writeFile(workbook, `Crew_Report_${new Date().toISOString().split('T')[0]}.xlsx`);
    };

    return (
        <div>
            <div>
                <h1>Crew Management</h1>
            </div>

            <div>
                <div>
                    <div>
                        <label>Search</label>
                        <input 
                            type='text' 
                            value={searchedTerm} 
                            placeholder='Name or ID' 
                            onChange={(e) => setSearchedTerm(e.target.value)}
                        />
                    </div>

                    {isSuperAdmin && (
                        <div>
                            <label>Company</label>
                            <input 
                                list="company-options" 
                                placeholder="Search company..." 
                                value={selectedCompany === "All Companies" ? "" : selectedCompany}
                                onChange={(e) => setSelectedCompany(e.target.value || "All Companies")}
                            />
                            <datalist id="company-options">
                                {companies.map((comp) => <option key={comp.company_id} value={comp.company_name} />)}
                            </datalist>
                        </div>
                    )}

                    {(isSuperAdmin || isAdmin) && (
                        <div>
                            <label>Ship</label>
                            <input 
                                list="ship-options" 
                                placeholder="Search ship..." 
                                value={selectedShip === "All Ships" ? "" : selectedShip}
                                onChange={(e) => setSelectedShip(e.target.value || "All Ships")}
                            />
                            <datalist id="ship-options">
                                {dynamicShipOptions.map((s, i) => <option key={i} value={s} />)}
                            </datalist>
                        </div>
                    )}

                    <div>
                        <label>Rank</label>
                        <input 
                            list="rank-options" 
                            placeholder="Search rank..." 
                            value={selectedRank === "All Rank" ? "" : selectedRank}
                            onChange={(e) => setSelectedRank(e.target.value || "All Rank")}
                        />
                        <datalist id="rank-options">
                            {dynamicRankOptions.map((rk, i) => <option key={i} value={rk} />)}
                        </datalist>
                    </div>

                    <div>
                        <label>Status</label>
                        <select value={selectedStatus} onChange={(e) => setSelectedStatus(e.target.value)}>
                            {statusOptions.map((stat, i) => <option key={i} value={stat}>{stat}</option>)}
                        </select>
                    </div>

                    <div>
                        <button onClick={handleExport}>
                            Export
                        </button>
                    </div>
                </div>
            </div>

            <div>
                {loading ? (
                    <div>
                        <div></div>
                        Synchronizing...
                    </div>
                ) : error ? (
                    <div>{error}</div>
                ) : (
                    <CrewTable data={filteredUsers} onStatusChange={handleStatusChange} />
                )}
            </div>
        </div>
    );
};

export default Crew;
