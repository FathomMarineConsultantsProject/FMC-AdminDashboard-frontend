import { useState,useEffect } from 'react';

import Table, {Column} from '../components/common/Table';
import { fetchAllCrewData } from '@/features/crew/api';
interface CrewMember {
  id:string;
  name:string;
  trip:string;
  embark:string;
  disembark:string;
  userId:string;
  password?:string;
  status:string;
  rank?:string;
  company?:string;
}

const Crew = () => {

  const [users,setUsers] = useState<CrewMember>([]);
  const [loading,setLoading]  = useState<boolean>(false);
  const [error,setError] = useState<string | null>(null);

  const [searchedTerm,setSearchedTerm] = useState("");
  const [selectedCompany,setSelectedCompany] = useState("");
  const [selectedRank, setSelectedRank] = useState("All Rank");
  const [selectedStatus, setSelectedStatus] = useState("All Status");
  

  const columns: Column<CrewMember>[] = [
    {header: "Seafarer ID", accessor:"id"},
    {header:"Name", accessor:"name"},
    {header:"Trip", accessor:"trip"},
    {header:"Embarkation", accessor:"embark"},
    {header:"Disembarkation", accessor:"disembark"},
    {header:"Status", accessor:"status"},
    {header:"UserId", accessor:"userId"},
    {header:"Password", accessor:"password"},
  ]

  // --- DUMMY DATA ---
  {/*const crewList: CrewMember[] = [
  { 
    id: "SEA001", name: "Alex Rover", trip: "TR-001", 
    embark: "2024-01-01", disembark: "2024-06-01", 
    status: "Onboard", userId: "arover_01", password: "hashed_password_1" 
  },
  { 
    id: "SEA002", name: "Sarah Connor", trip: "TR-002", 
    embark: "2023-12-15", disembark: "2024-05-15", 
    status: "Vacation", userId: "sconnor_02", password: "hashed_password_2" 
  },
  { 
    id: "SEA003", name: "John Doe", trip: "TR-003", 
    embark: "2024-02-10", disembark: "2024-08-10", 
    status: "Onboard", userId: "jdoe_03", password: "hashed_password_3" 
  },
  { 
    id: "SEA004", name: "Ellen Ripley", trip: "TR-004", 
    embark: "2024-03-01", disembark: "2024-09-01", 
    status: "Onboard", userId: "eripley_04", password: "hashed_password_4" 
  },
  { 
    id: "SEA005", name: "James Holden", trip: "TR-005", 
    embark: "2024-01-20", disembark: "2024-07-20", 
    status: "Onboard", userId: "jholden_05", password: "hashed_password_5" 
  },
  { 
    id: "SEA006", name: "Naomi Nagata", trip: "TR-006", 
    embark: "2023-11-10", disembark: "2024-04-10", 
    status: "Vacation", userId: "nnagata_06", password: "hashed_password_6" 
  },
  { 
    id: "SEA007", name: "Arthur Curry", trip: "TR-007", 
    embark: "2024-04-05", disembark: "2024-10-05", 
    status: "Onboard", userId: "acurry_07", password: "hashed_password_7" 
  },
  { 
    id: "SEA008", name: "Hester Shaw", trip: "TR-008", 
    embark: "2024-05-12", disembark: "2024-11-12", 
    status: "Onboard", userId: "hshaw_08", password: "hashed_password_8" 
  },
  { 
    id: "SEA009", name: "Jack Sparrow", trip: "TR-009", 
    embark: "2023-10-01", disembark: "2024-03-01", 
    status: "Vacation", userId: "jsparrow_09", password: "hashed_password_9" 
  },
  { 
    id: "SEA010", name: "Kara Thrace", trip: "TR-010", 
    embark: "2024-02-28", disembark: "2024-08-28", 
    status: "Onboard", userId: "kthrace_10", password: "hashed_password_10" 
  }
];*/}
  const kpi = [
    {
      name: "Total Crew",
      color: "bg-[#043E52]",
      icon: <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>,
      num: "52"
    },
    {
      name: "Training Complete",
      color: "bg-[#1C9290]",
      icon: <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>,
      num: "25"
    },
    {
      name: "In Training",
      color: "bg-[#FFA45D]",
      icon: <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>,
      num: "27"
    },
    {
      name: "Compliance Rate",
      color: "bg-[#E16A3D]",
      icon: <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>,
      num: "72%"
    },
  ];

  const companies = [
    "All companies",
    "Eastaway Ship Management",
    "PIL-Pacific International Lines",
    "Seaspan Ship Management Ltd."
  ];
  const rank = [
    "All Rank",
    "Master",
    "Chief Officer",
    "Second Officer",
    "Third Officer",
    "Deck Cadet",
    "Bosun",
    "Able Seaman",
    "Ordinary Seaman",
    "Trainee Os",
    "Chief Engineer",
    "Second Engineer",
    "Third Engineer",
    "Fourth Engineer",
    "Junior Engineer",
    "Electrical Engineer",
    "Electrician",
    "Assistant Electrician",
    "Engine Cadet",
    "Fitter",
    "Fitter / Motorman",
    "Oiler",
    "Wiper",
    "Cook",
    "Superintendent"
  ];
  const status = [
    "All status",
    "Onboard",
    "Vacation",
    "Completed",
    "In Progress",
  ];

  //Fetch data on mount
  useEffect(()=>{
    const loadUsers = async()=>{
      try {
        setLoading(true);
        const data = await fetchAllCrewData();
        setUsers(data);
      } catch (error: unknown) {
        if (error instanceof Error) setError(error.message);
        else setError("Could not load crew list");
      }finally{
        setLoading(false);
      }
    };loadUsers();
  },[]);

  //filter logic
  const filteredUsers = users.filter((user:CrewMember)=>{
    const matchesSearch = user.name.toLowerCase().includes(searchedTerm.toLowerCase());
    const matchesCompany = user.company===selectedCompany;
    const matchesStatus =selectedStatus==="All status" || user.status === selectedStatus;
    const matchesRank = selectedRank==="All Rank" || user.rank === selectedRank;

    return matchesSearch && matchesCompany && matchesStatus && matchesRank;
  });


  return (
    <div className='space-y-6 animate-fade-in'>
      {/**Title */}
      <div className='flex justify-between items-center mb-6'>
        <div className='flex flex-col'>
          <h1 className='text-3xl font-bold text-[#043E52] tracking-tight'>
            Crew Management
          </h1>
          <p className='text-slate-500 mt-1 text-sm font-medium'>
            Manage seafarers, track status, and monitor compliance
          </p>
        </div>      
      </div>
      {/*KPI*/}
      <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4'>

        {kpi.map((kp, index) => (
          <div key={index} className={`bg-${kp.color}/2 p-5 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow`}>
            <div className='flex justify-between items-start'>
              <div>
                <p className='text-sm font-medium text-slate-500 mb-1'>{kp.name}</p>
                <h3 className='text-2xl font-bold text-[#043E52]'>{kp.num}</h3>
              </div>
              <div className={`p-3 rounded-xl ${kp.color} shadow-lg shadow-gray-200/50`}>
                {kp.icon}
              </div>
            </div>

          </div>
        ))}

      </div>


      {/*Filters*/}
      <div className='bg-white p-5 rounded-2xl shadow-sm border border-slate-100'>
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-5 items-end'>

          {/*Search crew*/}
          <div className='lg:col-span-1'>
            <label className='block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2'>Search</label>
            <div className='relative'>
              <input type='text'
                value={searchedTerm}
                placeholder='Search Name'
                onChange={(e)=>setSearchedTerm(e.target.value)}
                className='w-full pl-3 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none'
              />
            </div>
          </div>


          {/**Select companies */}
          <div className='lg:col-span-1'>
            <label className='block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2'>
              Search by company
            </label>
            <select 
              value={selectedCompany}
              onChange={(e)=>setSelectedCompany(e.target.value)}
              className='w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-600 focus:outline-none focus:border-[#1C9290] focus:ring-1 focus:ring-[#1C9290] transition-all cursor-pointer'>
              {companies.map((comp, index) => (
                <option key={index}>
                  {comp}
                </option>
              ))}
            </select>
          </div>


          {/** Select Ranks  */}
          <div className='lg:col-span-1'>
            <label className='block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2'>
              Search by rank
            </label>
            <select 
              value={selectedRank}
              onChange={(e)=>setSelectedRank(e.target.value)}
              className='w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-600 focus:outline-none focus:border-[#1C9290] focus:ring-1 focus:ring-[#1C9290] transition-all cursor-pointer'
              >
              {rank.map((rk, index) => (
                <option key={index}>
                  {rk}
                </option>
              ))}
            </select>
          </div>


          {/**Select status */}
          <div className='lg:col-span-1'>
            <label className='block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2'>
              Select Status
            </label>
            <select 
              value={selectedStatus}
              onChange={(e)=>setSelectedStatus(e.target.value)}
              className='w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-600 focus:outline-none focus:border-[#1C9290] focus:ring-1 focus:ring-[#1C9290] transition-all cursor-pointer'
              >
              {status.map((stat, index) => (
                <option key={index}>
                  {stat}
                </option>
              ))}
            </select>
          </div>

          {/**Exports */}
          <div className='lg:col-span-1'>
            <button className='w-full bg-white border-2 border-[#1C9290] text-[#1C9290] hover:bg-[#1C9290] hover:text-white px-4 py-2.5 rounded-xl font-semibold text-sm transition-all flex justify-center items-center gap-2'>
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
              Export Crew
            </button>
          </div>
        </div>
      </div>


      {/*List for now only dummy data*/}
      <div>
        {loading ? (
          <div className='p-10 text-center text-[#1C9290]'>Loading Data...</div>
        ):error ? (
          <div className="p-10 text-center text-red-500">{error}</div>
        ):(
          <Table columns={columns} data={filteredUsers}/>
        )}
      </div>

    </div>
  )
}

export default Crew;