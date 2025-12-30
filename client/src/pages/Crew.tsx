import { useState, useEffect } from 'react';
import * as XLSX from 'xlsx';
import CrewTable from '../features/crew/CrewTable';
import { fetchAllCompanies, fetchAllCrewData, updateCrew } from '@/features/crew/api';
import axios, { AxiosError } from 'axios';

// Updated interface to distinguish between DB primary key and the Seafarer string ID
interface CrewMember {
  id: string;         // Maps to numeric user_id (required for API updates)
  seafarer_id: string; // Maps to display string (e.g., S123)
  name: string;
  trip: string;
  embark: string;
  disembark: string;
  userId: string;     // username
  password: string;
  status: string;
  rank: string;
  company: string;
}

interface RawUser {
  user_id: string;     // Numeric PK from DB
  seafarer_id: string; // Display ID string
  full_name: string | null;
  rank: string | null;
  trip: number | null;
  embarkation_date: string | null;
  disembarkation_date: string | null;
  status: string | null;
  username: string | null;
  company_id: string | null;
  password_hash: string | null;
  plain_password?: string; // Decrypted if role allows
}

interface Company {
  company_id: string;
  company_name: string;
}

interface ApiErrorResponse {
  error: string;
}

const Crew = () => {
  const [userRole] = useState<string>(() => 
    (localStorage.getItem('role') || "").toLowerCase().trim()
  );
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

  const handleStatusChange = async (dbId: string, newStatus: string) => {
    try {
      // dbId is now strictly the numeric user_id string
      const response = await updateCrew(dbId, newStatus);
      
      setUsers(prevUsers => prevUsers.map(user => 
        user.id === dbId ? { ...user, status: newStatus } : user
      ));

      // Handle the credential generation logic from the backend
      if (response.credentials) {
        alert(`Credentials Generated for Activated User:\nUsername: ${response.credentials.username}\nPassword: ${response.credentials.password}`);
      } else {
        alert("Status updated successfully!");
      }
    } catch (err: unknown) { 
      if (axios.isAxiosError(err)) {
        const axiosError = err as AxiosError<ApiErrorResponse>;
        setError(axiosError.response?.data?.error || "Could not update status");
      }
    }
  };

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

  useEffect(() => {
    const loadUsers = async () => {
      try {
        setLoading(true);
        const response = await fetchAllCrewData();
        const formattedData: CrewMember[] = response.map((user: RawUser) => ({
          // CRITICAL: Map numeric user_id to 'id' for backend update consistency
          id: String(user.user_id), 
          seafarer_id: user.seafarer_id || "N/A",
          name: user.full_name || "Unknown",
          trip: user.trip != null ? String(user.trip) : "N/A",
          embark: user.embarkation_date || "N/A",
          disembark: user.disembarkation_date || "N/A",
          status: user.status || "Unknown",
          userId: user.username || "N/A",
          password: user.plain_password || "********", // Use decrypted if available
          rank: user.rank || "N/A",
          company: user.company_id || "N/A"
        }));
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

  const rankOptions = ["All Rank", "Master", "Captain", "Chief Officer", "Second Officer", "Third Officer", "Deck Cadet", "Bosun", "Able Seaman", "Ordinary Seaman", "Trainee Os", "Chief Engineer", "Second Engineer", "Third Engineer", "Fourth Engineer", "Junior Engineer", "Electrical Engineer", "Electrician", "Assistant Electrician", "Engine Cadet", "Fitter", "Fitter / Motorman", "Oiler", "Wiper", "Cook", "Superintendent"];
  const statusOptions = ["All Status", "Onboard", "On Leave", "Offboard"];

  const filteredUsers = users.filter((user: CrewMember) => {
    const matchesSearch = user.name.toLowerCase().includes(searchedTerm.toLowerCase()) || 
                          user.seafarer_id.toLowerCase().includes(searchedTerm.toLowerCase());
    
    let matchesCompany = true;
    if (isSuperAdmin) {
      matchesCompany = selectedCompany === "All Companies" || String(user.company) === String(selectedCompany);
    } else {
      matchesCompany = String(user.company) === String(userCompanyId);
    }

    const matchesStatus = selectedStatus === "All Status" || user.status === selectedStatus;
    const matchesRank = selectedRank === "All Rank" || user.rank.toLowerCase() === selectedRank.toLowerCase();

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

          {isSuperAdmin && (
            <div>
              <label className='block text-xs font-semibold text-slate-500 uppercase mb-2'>Company</label>
              <select value={selectedCompany} onChange={(e) => setSelectedCompany(e.target.value)}
                className='w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-600 focus:outline-none focus:ring-1 focus:ring-[#1C9290] transition-all cursor-pointer'>
                <option value="All Companies">All Companies</option>
                {companies.map((comp) => (
                    <option key={comp.company_id} value={comp.company_id}>{comp.company_name}</option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className='block text-xs font-semibold text-slate-500 uppercase mb-2'>Rank</label>
            <select value={selectedRank} onChange={(e) => setSelectedRank(e.target.value)}
              className='w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-600 focus:outline-none focus:ring-1 focus:ring-[#1C9290] cursor-pointer'>
              {rankOptions.map((rk, index) => <option key={index} value={rk}>{rk}</option>)}
            </select>
          </div>

          <div>
            <label className='block text-xs font-semibold text-slate-500 uppercase mb-2'>Status</label>
            <select value={selectedStatus} onChange={(e) => setSelectedStatus(e.target.value)}
              className='w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-600 focus:outline-none focus:ring-1 focus:ring-[#1C9290] cursor-pointer'>
              {statusOptions.map((stat, index) => <option key={index} value={stat}>{stat}</option>)}
            </select>
          </div>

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