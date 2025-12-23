import { useState, useEffect } from 'react';
import Table, { Column } from '../components/common/Table';
import { fetchAllCrewData } from '@/features/crew/api';

// Strict Type Definition
interface CrewMember {
  id: string;
  name: string;
  trip: string;
  embark: string;
  disembark: string;
  userId: string;
  status: string;
  rank?: string;
  company?: string;
  password?: string;
}

const Crew = () => {
  // 1. Data & Request State
    const [users, setUsers] = useState<CrewMember[]>([]);
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    // 2. Filter States
    const [searchedTerm, setSearchedTerm] = useState("");
    const [selectedCompany, setSelectedCompany] = useState("All companies");
    const [selectedRank, setSelectedRank] = useState("All Rank");
    const [selectedStatus, setSelectedStatus] = useState("All status");

    const columns: Column<CrewMember>[] = [
        { header: "Seafarer ID", accessor: "id" },
        { header: "Name", accessor: "name" },
        { header: "Trip", accessor: "trip" },
        { header: "Embarkation", accessor: "embark" },
        { header: "Disembarkation", accessor: "disembark" },
        { header: "Status", accessor: "status" },
        { header: "UserId", accessor: "userId" },
    ];

    // Static Data for Dropdowns
    const companies = ["All companies", "Eastaway Ship Management", "PIL-Pacific International Lines", "Seaspan Ship Management Ltd."];
    const ranks = ["All Rank", "Master", "Chief Officer", "Second Officer", "Third Officer", "Deck Cadet", "Bosun", "Cook", "Superintendent"];
    const statuses = ["All status", "Onboard", "Vacation", "Completed", "In Progress"];

    // 3. Fetch Data
    useEffect(() => {
        const loadUsers = async () => {
        try {
            setLoading(true);
            setError(null);
            const data = await fetchAllCrewData();
            setUsers(data || []);
        } catch (err: unknown) {
            if (err instanceof Error) setError(err.message);
            else setError("Could not load crew list");
        } finally {
            setLoading(false);
        }
        };
        loadUsers();
    }, []);

    // 4. Strict Filtering Logic
    const filteredUsers = users.filter((user: CrewMember) => {
        // Search Logic (Handles potentially null name/id)
        const nameMatch = (user.name ?? "").toLowerCase().includes(searchedTerm.toLowerCase());
        const idMatch = (user.id ?? "").toLowerCase().includes(searchedTerm.toLowerCase());
        const matchesSearch = searchedTerm === "" || nameMatch || idMatch;

        // Dropdown Logic
        const matchesCompany = selectedCompany === "All companies" || user.company === selectedCompany;
        const matchesRank = selectedRank === "All Rank" || user.rank === selectedRank;
        const matchesStatus = selectedStatus === "All status" || user.status === selectedStatus;

        return matchesSearch && matchesCompany && matchesRank && matchesStatus;
    });

    return (
        <div className='space-y-6 animate-fade-in'>
        <div className='flex justify-between items-center mb-6'>
            <div className='flex flex-col'>
            <h1 className='text-3xl font-bold text-[#043E52] tracking-tight'>Crew Management</h1>
            <p className='text-slate-500 mt-1 text-sm font-medium'>Manage seafarers and monitor compliance</p>
            </div>
        </div>

        {/* KPI Section omitted for brevity - keep your existing KPI code here */}

        {/* Filters Section */}
        <div className='bg-white p-5 rounded-2xl shadow-sm border border-slate-100'>
            <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-5 items-end'>
            
            {/* Search */}
            <div>
                <label className='block text-xs font-semibold text-slate-500 uppercase mb-2'>Search</label>
                <input 
                type='text' value={searchedTerm} placeholder='Search Name or ID'
                onChange={(e) => setSearchedTerm(e.target.value)}
                className='w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-[#1C9290]'
                />
            </div>

            {/* Company */}
            <div>
                <label className='block text-xs font-semibold text-slate-500 uppercase mb-2'>Company</label>
                <select 
                value={selectedCompany} onChange={(e) => setSelectedCompany(e.target.value)}
                className='w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-600 outline-none'
                >
                {companies.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
            </div>

            {/* Rank */}
            <div>
                <label className='block text-xs font-semibold text-slate-500 uppercase mb-2'>Rank</label>
                <select 
                value={selectedRank} onChange={(e) => setSelectedRank(e.target.value)}
                className='w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none'
                >
                {ranks.map((r) => <option key={r} value={r}>{r}</option>)}
                </select>
            </div>

            {/* Status */}
            <div>
                <label className='block text-xs font-semibold text-slate-500 uppercase mb-2'>Status</label>
                <select 
                value={selectedStatus} onChange={(e) => setSelectedStatus(e.target.value)}
                className='w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none'
                >
                {statuses.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
            </div>

            <button className='bg-[#1C9290] text-white px-4 py-2.5 rounded-xl font-semibold text-sm hover:bg-[#157a78] transition-all'>
                Export Crew
            </button>
            </div>
        </div>

        {/* Main Table */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
            {loading ? (
            <div className="p-10 text-center text-[#1C9290]">Loading data...</div>
            ) : error ? (
            <div className="p-10 text-center text-red-500">{error}</div>
            ) : (
            <Table columns={columns} data={filteredUsers} />
            )}
        </div>
        </div>
    );
};

export default Crew;