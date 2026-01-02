import { useState, useEffect, useMemo } from 'react';
import * as XLSX from 'xlsx';
import CrewTable from '../features/crew/CrewTable';
import { fetchAllCompanies, fetchAllCrewData, updateCrew } from '@/features/crew/api';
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
  password_hash: string | null;
  plain_password?: string;
}

interface Company {
  company_id: string;
  company_name: string;
}

interface ApiErrorResponse {
  error: string;
}

const STATUS_MAP: Record<string, string> = {
  "onboard": "Active",
  "offboard":"Paused",
  "Onboard": "Active",
  "Offboard":"Paused",
  "Active": "Onboard",
  "Paused":"Offboard"
}
const Crew = () => {
  //fetching role
  const [userRole] = useState<string>(() => 
    (localStorage.getItem('role') || "").toLowerCase().trim()
  );
  //fetching compnayId
  const [userCompanyId] = useState<string | null>(() => 
    localStorage.getItem('company_id')
  );

  const [users, setUsers] = useState<CrewMember[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [companies, setCompanies] = useState<Company[]>([]);

  const [searchedTerm, setSearchedTerm] = useState("");
  const [selectedCompany, setSelectedCompany] = useState("All Companies");
  const [selectedRank, setSelectedRank] = useState("All Rank");
  const [selectedStatus, setSelectedStatus] = useState("All Status");

  const isSuperAdmin = userRole === 'super_admin' || userRole === 'superadmin';

  const dynamicRankOptions = useMemo(()=> {
    const ranks = users.map(user=>user.rank)

    const uniqueRanks = Array.from(new Set(ranks)).filter(r=>r && r!=="N/A");

    return ["All Rank", ...uniqueRanks.sort()];
  },[users]);
  //handling status changing in the table
  const handleStatusChange = async (dbId: string, newStatus: string) => {
    try {
      const dbStatus = STATUS_MAP[newStatus]
      await updateCrew(dbId, dbStatus);
      
      setUsers(prevUsers => prevUsers.map(user => 
        user.id === dbId ? { ...user, status: newStatus } : user
      ));


      
    } catch (err: unknown) { 
      if (axios.isAxiosError(err)) {
        const axiosError = err as AxiosError<ApiErrorResponse>;
        setError(axiosError.response?.data?.error || "Could not update status");
      }
    }
  };

  //fetching all companies
  useEffect(() => {
    const loadCompanies = async () => {
      try {
        const res: Company[] = await fetchAllCompanies();
        setCompanies(res);
      } catch (err: unknown) {
        if (axios.isAxiosError(err)) {
          const axiosError = err as AxiosError<ApiErrorResponse>;
          setError(axiosError.response?.data?.error || "Could not load companies");
        }
      }
    };
    if (isSuperAdmin) loadCompanies();
  }, [isSuperAdmin]);

  //fetching all the crew list
  useEffect(() => {
    const loadUsers = async () => {
      try {
        setLoading(true);
        const response = await fetchAllCrewData();
        const formattedData: CrewMember[] = response.map((user: RawUser) => ({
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
        company: user.company_id || "N/A"
}));
        console.log("formatted data is",formattedData);
        setUsers(formattedData);
      } catch (err: unknown) {   
        if (axios.isAxiosError(err)) {
          const axiosError = err as AxiosError<ApiErrorResponse>;
          setError(axiosError.response?.data?.error || "Could not load crew list");
        }
      } finally {
        setLoading(false);
      }
    };
    loadUsers();
  }, []);

  //const rankOptions = ["All Rank", "Master", "Captain", "Chief Officer", "Second Officer", "Third Officer", "Deck Cadet", "Bosun", "Able Seaman", "Ordinary Seaman", "Trainee Os", "Chief Engineer", "Second Engineer", "Third Engineer", "Fourth Engineer", "Junior Engineer", "Electrical Engineer", "Electrician", "Assistant Electrician", "Engine Cadet", "Fitter", "Fitter / Motorman", "Oiler", "Wiper", "Cook", "Superintendent"];
  const statusOptions = ["All Status", "Active", "Paused"];

  // filtering crew data logic
  const filteredUsers = users.filter((user: CrewMember) => {

  //search filter
  const matchesSearch = user.name.toLowerCase().includes(searchedTerm.toLowerCase()) || 
                        user.seafarer_id.toLowerCase().includes(searchedTerm.toLowerCase());
  // company filter
  let matchesCompany = true;
  if (isSuperAdmin) {
    
    const userCompName = companies.find(c => c.company_id === user.company)?.company_name.toLowerCase() || "";
    
    
    matchesCompany = selectedCompany === "All Companies" || 
                    selectedCompany === "" ||
                    String(user.company) === String(selectedCompany) ||
                    userCompName.includes(selectedCompany.toLowerCase());
  } else {
    matchesCompany = String(user.company) === String(userCompanyId);
  }

  // Inside filteredUsers logic in Crew.tsx
  const matchesStatus = selectedStatus === "All Status" || user.status === selectedStatus;

  //rank filter logic
  const matchesRank = selectedRank === "All Rank" || 
                      selectedRank === "" ||
                      user.rank.toLowerCase().includes(selectedRank.toLowerCase());

  return matchesSearch && matchesCompany && matchesStatus && matchesRank;
});

  const handleExport = () => {
    if (filteredUsers.length === 0) return alert("No data available to export.");
    const exportData = filteredUsers.map((user) => ({
      "Seafarer ID": user.seafarer_id, 
      "Full Name": user.name, 
      "Trip": user.trip, 
      "Embarkation": user.embark,
      "Disembarkation": user.disembark, 
      "Rank": user.rank, 
      "Status": user.status, 
      "Username": user.userId, 
      "Company ID": user.company
    }));
    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Crew List");
    XLSX.writeFile(workbook, `Crew_Report_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  return (
    <div className='space-y-6 animate-fade-in'>
      <div className='flex justify-between items-center mb-6'>
        <h1 className='text-3xl font-bold text-[#043E52] tracking-tight'>Crew Management</h1>
      </div>

      <div className='bg-white p-5 rounded-2xl shadow-sm border border-slate-100'>
        <div className={`grid grid-cols-1 md:grid-cols-2 ${isSuperAdmin ? 'lg:grid-cols-5' : 'lg:grid-cols-4'} gap-5 items-end`}>
          <div>
            <label className='block text-xs font-semibold text-slate-500 uppercase mb-2'>Search</label>
            <input type='text' value={searchedTerm} placeholder='Search Name or ID' onChange={(e) => setSearchedTerm(e.target.value)}
              className='w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-[#1C9290]' />
          </div>

          {/**handle company */}
          {isSuperAdmin && (
            <div>
              <label className='block text-xs font-semibold text-slate-500 uppercase mb-2'>Company</label>
              <input
                list="company-options"
                placeholder="Type to search company..."
                value={selectedCompany === "All Companies" ? "" : selectedCompany}
                onChange={(e) => setSelectedCompany(e.target.value)}
                className='w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-600 focus:outline-none focus:ring-1 focus:ring-[#1C9290]'
              />
              <datalist id="company-options">
                {companies.map((comp) => (
                  
                  <option key={comp.company_id} value={comp.company_name} />
                ))}
              </datalist>
            </div>
          )}
          {/**handle rank */}
          <div>
            <label className='block text-xs font-semibold text-slate-500 uppercase mb-2'>Rank</label>
            <input
              list="rank-options"
              placeholder="Type to search rank..."
              // If "All Rank" is active, show empty placeholder; otherwise show the typed value
              value={selectedRank === "All Rank" ? "" : selectedRank}
              onChange={(e) => setSelectedRank(e.target.value || "All Rank")}
              className='w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-600 focus:outline-none focus:ring-1 focus:ring-[#1C9290]'
            />
            <datalist id="rank-options">
              {dynamicRankOptions.map((rk, index) => (
                <option key={index} value={rk} />
              ))}
            </datalist>
          </div>

          {/**Status */}
          <div>
            <label className='block text-xs font-semibold text-slate-500 uppercase mb-2'>Status</label>
            <select value={selectedStatus} onChange={(e) => setSelectedStatus(e.target.value)}
              className='w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-600 focus:outline-none focus:ring-1 focus:ring-[#1C9290] cursor-pointer'>
              {statusOptions.map((stat, index) => <option key={index} value={stat}>{stat}</option>)}
            </select>
          </div>
              {/**handle export */}
          <div>
            <button onClick={handleExport} className='w-full bg-[#1C9290] text-white px-4 py-2.5 rounded-xl font-semibold text-sm hover:bg-[#157a78] transition-all flex justify-center items-center gap-2'>
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
              Export Excel
            </button>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        {loading ? (
          <div className='p-20 text-center text-slate-500 font-medium flex flex-col items-center gap-3'>
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#1C9290]"></div>
            Synchronizing...
          </div>
        ) : error ? (
          <div className="p-20 text-center text-red-500 font-medium">{error}</div>
        ) : (
          <CrewTable 
              data={filteredUsers} 
              onStatusChange={handleStatusChange} 
          />
        )}
      </div>
    </div>
  );
};

export default Crew;