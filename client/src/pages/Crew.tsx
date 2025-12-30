import { useState, useEffect } from 'react';
import * as XLSX from 'xlsx';
import Table, { Column } from '../components/common/Table';
import { fetchAllCompanies, fetchAllCrewData, updateCrewStatus } from '@/features/crew/api';
import axios,{ AxiosError } from 'axios';

interface CrewMember {
  id: string;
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
  
  // Changed to store objects to map ID to Name correctly
  const [companies, setCompanies] = useState<Company[]>([]);

  const [searchedTerm, setSearchedTerm] = useState("");
  const [selectedCompany, setSelectedCompany] = useState("All Companies");
  const [selectedRank, setSelectedRank] = useState("All Rank");
  const [selectedStatus, setSelectedStatus] = useState("All Status");

  const isSuperAdmin = userRole === 'super_admin' || userRole === 'superadmin';
//  const isAdmin = userRole === 'admin';

  const handleStatusChange = async(userId:string, newStatus:string)=> {
    try {
      await updateCrewStatus(userId, newStatus);
      setUsers(prevUsers=>prevUsers.map(user=> user.userId===userId ? {...user, status: newStatus}:user));
      alert("Status updated Successfully!")
    } catch (err: unknown) { 
        if (axios.isAxiosError(err)) {
            const axiosError = err as AxiosError<ApiErrorResponse>;
            setError(axiosError.response?.data?.error || "Could not update status");
        }
    }
  }

  // Fetch all companies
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

  // Fetch all crew data
  useEffect(() => {
    const loadUsers = async () => {
      try {
        setLoading(true);
        const response = await fetchAllCrewData();
        const formattedData: CrewMember[] = response.map((user: RawUser) => ({
          id: user.seafarer_id,
          name: user.full_name || "Unknown",
          trip: user.trip != null ? String(user.trip) : "N/A",
          embark: user.embarkation_date || "N/A",
          disembark: user.disembarkation_date || "N/A",
          status: user.status || "Unknown",
          userId: user.username || "N/A",
          password: user.password_hash || "********",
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

  const columns: Column<CrewMember>[] = [
    { header: "Seafarer ID", accessor: "id" },
    { header: "Name", accessor: "name" },
    { header: "Trip", accessor: "trip" },
    { header: "Embarkation", accessor: "embark" },
    { header: "Rank", accessor: "rank" },
    { header: "Disembarkation", accessor: "disembark" },
    { 
      header: "Status", 
      accessor: "status",
      render :(row: CrewMember) => (
        <select
          value={row.status}
          onChange={(e)=> handleStatusChange(row.userId, e.target.value)}
          className='bg-white border border-slate-200 rounded-lg px-2 py-1 text-xs font-medium focus:ring-1 focus:ring-[#1C9290] outline-none cursor-pointer'>
          <option value="Onboard">Onboard</option>
          <option value="On Leave">On Leave</option>
          <option value="Offboard">Offboard</option>
        </select>
      )
    },
    { header: "UserId", accessor: "userId" },
    { header: "Password", accessor: "password" },
  ];

  const kpi = [
    { name: "Total Crew", color: "bg-[#043E52]", icon: <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>, num: users.length.toString() },
    { name: "Training Complete", color: "bg-[#1C9290]", icon: <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>, num: "25" },
    { name: "In Training", color: "bg-[#FFA45D]", icon: <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>, num: "27" },
    { name: "Compliance Rate", color: "bg-[#E16A3D]", icon: <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>, num: "72%" },
  ];

  const rankOptions = ["All Rank", "Master", "Captain", "Chief Officer", "Second Officer", "Third Officer", "Deck Cadet", "Bosun", "Able Seaman", "Ordinary Seaman", "Trainee Os", "Chief Engineer", "Second Engineer", "Third Engineer", "Fourth Engineer", "Junior Engineer", "Electrical Engineer", "Electrician", "Assistant Electrician", "Engine Cadet", "Fitter", "Fitter / Motorman", "Oiler", "Wiper", "Cook", "Superintendent"];
  const statusOptions = ["All Status", "Onboard", "On Leave", "Offboard"];

  const filteredUsers = users.filter((user: CrewMember) => {
    const matchesSearch = user.name.toLowerCase().includes(searchedTerm.toLowerCase());
    
    let matchesCompany = true;
    if (isSuperAdmin) {
      
      matchesCompany = selectedCompany === "All Companies" || String(user.company) === String(selectedCompany);
    } else{
      matchesCompany = String(user.company) === String(userCompanyId);
    }

    const matchesStatus = selectedStatus === "All Status" || user.status === selectedStatus;
    const matchesRank = selectedRank === "All Rank" || user.rank.toLowerCase() === selectedRank.toLowerCase();

    return matchesSearch && matchesCompany && matchesStatus && matchesRank;
  });

  const handleExport = () => {
    if (filteredUsers.length === 0) return alert("No data available to export.");
    const exportData = filteredUsers.map((user) => ({
      "Seafarer ID": user.id, "Full Name": user.name, "Trip": user.trip, "Embarkation": user.embark,
      "Disembarkation": user.disembark, "Rank": user.rank, "Status": user.status, "Username": user.userId, "Company ID": user.company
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

      <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4'>
        {kpi.map((kp, index) => (
          <div key={index} className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
            <div className='flex justify-between items-start'>
              <div>
                <p className='text-sm font-medium text-slate-500 mb-1'>{kp.name}</p>
                <h3 className='text-2xl font-bold text-[#043E52]'>{kp.num}</h3>
              </div>
              <div className={`p-3 rounded-xl ${kp.color} shadow-lg shadow-gray-200/50`}>{kp.icon}</div>
            </div>
          </div>
        ))}
      </div>

      <div className='bg-white p-5 rounded-2xl shadow-sm border border-slate-100'>
        <div className={`grid grid-cols-1 md:grid-cols-2 ${isSuperAdmin ? 'lg:grid-cols-5' : 'lg:grid-cols-4'} gap-5 items-end`}>
          <div>
            <label className='block text-xs font-semibold text-slate-500 uppercase mb-2'>Search</label>
            <input type='text' value={searchedTerm} placeholder='Search Name' onChange={(e) => setSearchedTerm(e.target.value)}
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
          <Table columns={columns} data={filteredUsers} />
        )}
      </div>
    </div>
  );
};

export default Crew;