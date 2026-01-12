import {useState, useEffect, useMemo} from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { fetchCrewByShip } from './api';

interface CrewMembers {
    user_id: string;
    seafarer_id: string;
    full_name:string;
    rank:string;
    trip:string;
    status:string;
    ship_id:string;
    embarkation_date:Date;
    disembarkation_date:Date;
}

// --- Rank Sorting Helper ---
const RANK_PRIORITY: Record<string, number> = {
    "MASTER": 1, "MSTR": 1,
    "CHIEF ENGINEER": 2, "CENG": 2, "CHENG": 2,
    "CHIEF OFFICER": 3, "COFF": 3,
    "SECOND OFFICER": 4, "2OFF": 4, "2/OFF": 4,
    "THIRD OFFICER": 5, "3OFF": 5, "3/OFF": 5,
    "DECK CADET": 6, "TDCK": 6,
    "SECOND ENGINEER": 7, "2ENG": 7,
    "THIRD ENGINEER": 8, "3ENG": 8,
    "FOURTH ENGINEER": 9, "4ENG": 9,
    "ENGINE CADET": 10, "GENG": 10,
    "ELECTRICAL ENGINEER": 11, "EE": 11, "ELEC": 11,
    "BOSUN": 13, "AB": 14, "OS": 15,
    "FITTER": 17, "OILER": 18, "WIPER": 19,
    "COOK": 22, "MESS": 24
};

const getRankPriority = (rank: string)=>RANK_PRIORITY[rank?.toUpperCase().trim()] || 99;

const getStatusConfig = (rawStatus: string) =>{
    const isActive = rawStatus?.toLowerCase() === 'onboard';
    if(isActive) {
        return {
            label: "Active",
            className:"bg-emerald-100 text-emerald-700 border-emerald-200",
            dotColor:"bg-emerald-500"
        };
    } else {
        return {
            label: "Paused",
            className: "bg-amber-100 text-amber-700 border-amber-200",
            dotColor: "bg-amber-500"
        };
    }
}
const ViewCrewByShip = () => {
    const navigate = useNavigate();
    const {shipId} = useParams();

    const [crew,setCrew] = useState<CrewMembers[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error,setError] = useState<string | null>(null);

    useEffect(()=>{
        const loadData = async()=> {
            if (!shipId) return;
            try {
                setLoading(true);
                const allCrew = await fetchCrewByShip(shipId);
                setCrew(allCrew);
                console.log("All crew are", allCrew);
            } catch (error) {
                console.error(error);
                setError("Failed to load the crew data");
            }finally{
                setLoading(false);
            }
        };
        loadData();
    },[shipId]);
    const sortedCrew = useMemo(()=>{
        return [...crew].sort((a,b)=>{
            return getRankPriority(a.rank)-getRankPriority(b.rank);
        });
    },[crew]);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
            </div>
        );
    }

    return (
        <div className='min-h-screen bg-slate-50 p-4 md:p-8'>
            <div className='mx-auto max-w-7xl space-y-6'>
                
                {/* --- Header --- */}
                <div className='flex items-center justify-between px-8 py-5 rounded-xl shadow-lg bg-white'>
                    <div>
                        <h1 className='text-2xl font-bold text-black tracking-tight'>
                            Crew List
                        </h1>
                    </div>
                    <button
                        onClick={() => navigate(-1)}
                        className='bg-slate-100 hover:bg-slate-200 text-black px-4 py-2 rounded-lg text-sm font-medium transition-all border border-slate-200 flex items-center gap-2'
                    >
                        <span>←</span> Back
                    </button>
                </div>

                {/* --- Error Message --- */}
                {error && (
                    <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-xl flex items-center gap-3">
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
                        {error}
                    </div>
                )}

                {/* --- Table Container --- */}
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-blue-600 border-b border-slate-200">
                                    {["Rank", "Full Name", "Seafarer ID", "Voyages", "Status", "Embarkation", "Disembarkation"].map((h, i) => (
                                        <th key={i} className="px-6 py-4 text-xs font-bold text-white uppercase tracking-wider border-b border-blue-700 text-center align-middle whitespace-nowrap">
                                            {h}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {sortedCrew.length > 0 ? (
                                    sortedCrew.map((member) => {
                                        const statusConfig = getStatusConfig(member.status);
                                        return(
                                        <tr key={member.user_id} className="hover:bg-slate-50 transition-colors">
                                            {/* Rank */}
                                            <td className="px-6 py-4 align-middle text-sm text-slate-700 font-bold text-center whitespace-nowrap">
                                                {member.rank || "-"}
                                            </td>

                                            {/* Name */}
                                            <td className="px-6 py-4 align-middle text-sm text-slate-900 font-medium text-center whitespace-nowrap">
                                                {member.full_name || "-"}
                                            </td>

                                            {/* ID */}
                                            <td className="px-6 py-4 align-middle text-sm text-slate-600 font-mono text-center whitespace-nowrap">
                                                {member.seafarer_id || "-"}
                                            </td>

                                            {/* Trip */}
                                            <td className="px-6 py-4 align-middle text-sm text-slate-700 text-center whitespace-nowrap">
                                                {member.trip || "0"}
                                            </td>

                                            {/* Status Badge */}
                                            <td className="px-6 py-4 align-middle text-center whitespace-nowrap">
                                                    <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide inline-flex items-center gap-1.5 border ${statusConfig.className}`}>
                                                        <span className={`w-1.5 h-1.5 rounded-full ${statusConfig.dotColor}`}></span>
                                                        {statusConfig.label}
                                                    </span>
                                                </td>

                                            {/* Dates */}
                                            <td className="px-6 py-4 align-middle text-sm text-slate-600 text-center whitespace-nowrap">
                                                {member.embarkation_date ? new Date(member.embarkation_date).toLocaleDateString() : "-"}
                                            </td>
                                            <td className="px-6 py-4 align-middle text-sm text-slate-600 text-center whitespace-nowrap">
                                                {member.disembarkation_date ? new Date(member.disembarkation_date).toLocaleDateString() : "-"}
                                            </td>
                                        </tr>
                                        );
})
                                ) : (
                                    <tr>
                                        <td colSpan={7} className='px-6 py-16 text-center text-sm text-slate-500 bg-slate-50/50'>
                                            <div className="flex flex-col items-center justify-center gap-2">
                                                <span className="text-2xl">🚢</span>
                                                <p>No crew members currently assigned to this ship.</p>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ViewCrewByShip