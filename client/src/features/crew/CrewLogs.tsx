import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { LogEntry } from '@/types/crew';
import { fetchAllShips } from './api';
import * as XLSX from 'xlsx'; // 1. Import the XLSX library

interface UserDetails {
    full_name: string;
    rank: string;
    ship_id?: number | string;
    ship_name: string;
}
interface Ship {
    id?: number | string;       
    ship_id?: number | string;
    name?: string;              
    ship_name?: string;
}

const CrewLogs = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    const [logs, setLogs] = useState<LogEntry[]>([]);
    const [user, setUser] = useState<UserDetails | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                setError(null);

                const accessToken = localStorage.getItem('token');
                const headers = {
                    'Authorization': `Bearer ${accessToken}`,
                    'Content-Type': 'application/json'
                }
                const [logsResponse, userResponse, shipsData] = await Promise.all([
                    axios.get(`https://fmc-lms-backend.vercel.app/activity?user_id=${id}`, { headers }),
                    axios.get(`https://fmc-lms-backend.vercel.app/users/${id}`, { headers }),
                    fetchAllShips()
                ]);

                setLogs(logsResponse.data);
                
                const userData = userResponse.data;
                let shipName = "Unknown Ship";

                if (userData.ship_id) {
                    const foundShip = shipsData.find((s: Ship) => {
                        const shipId = s.id || s.ship_id;
                        return String(shipId) === String(userData.ship_id);
                    });
                    if (foundShip) {
                        shipName = foundShip.name || foundShip.ship_name || "Name Not Found";
                    }
                }
                setUser({
                    ...userData,
                    ship_name: shipName
                });

            } catch (err: unknown) {
                if (axios.isAxiosError(err)) {
                    setError(err.response?.data?.error || "Failed to fetch logs");
                } else {
                    setError("An unexpected error occurred");
                }
            } finally {
                setLoading(false);
            }
        };

        if (id) fetchData();
    }, [id]);

    // 2. Add the Export Handler Function
    const handleExportExcel = () => {
        // Map the raw data to clean, human-readable column headers for Excel
        const exportData = logs.map((log) => ({
            'Activity Type': log.activity_type.toUpperCase(),
            'Training Detail': log.training_type || 'N/A',
            'Timestamp': new Date(log.created_at).toLocaleString(),
        }));

        // Convert the JSON data to an Excel Worksheet
        const worksheet = XLSX.utils.json_to_sheet(exportData);
        
        // Create a new Workbook and append the Worksheet
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Activity Logs");

        // Format the file name dynamically based on the user's name
        const safeUserName = user?.full_name ? user.full_name.replace(/\s+/g, '_') : 'User';
        const fileName = `${safeUserName}_Activity_Logs.xlsx`;

        // Trigger the download
        XLSX.writeFile(workbook, fileName);
    };

    return (
        <div className='p-6 space-y-6 animate-fade-in'>
            {/**Header Section */}
            <div className='flex flex-col md:flex-row md:items-center justify-between gap-4'>
                <div className='flex items-center gap-4'>
                    <button
                        onClick={() => navigate(-1)}
                        className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-600"
                    >
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                        </svg>
                    </button>
                    {/**User info headers */}
                    <div>
                        <h1 className='text-2xl font-bold text-[#043E52]'>Activity Logs</h1>
                        {user && (
                            <div className='flex items-center gap-3 mt-1 text-md text-slate-600'>
                                <span className='font-semibold text-slate-900'>
                                    {user.full_name}
                                </span>
                                <span className='w-1 h-1 bg-slate-400 rounded-full'></span>
                                <span className='px-2 py-0.5 bg-blue-50 text-blue-700 rounded border border-blue-100 font-medium text-xs'>
                                    {user.rank}
                                </span>
                                {user.ship_name && (
                                    <>
                                        <span className='w-1 h-1 bg-slate-400 rounded-full'></span>
                                        <span className='flex items-center gap-1'>
                                            {user.ship_name}
                                        </span>
                                    </>
                                )}
                            </div>
                        )}
                    </div>
                </div>

                {/* 3. Add the Export Button */}
                <button
                    onClick={handleExportExcel}
                    disabled={logs.length === 0 || loading}
                    className="flex items-center gap-2 px-4 py-2 bg-[#1C9290] text-white rounded-lg hover:bg-[#157371] transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium shadow-sm"
                >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                    Export to Excel
                </button>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                {loading ? (
                    <div className='p-20 text-center flex flex-col items-center gap-3'>
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#1C9290]"></div>
                        <p className='text-slate-500'>Retrieving logs...</p>
                    </div>
                ) : error ? (
                    <div className="p-10 text-center">
                        <div className="bg-red-50 inline-block px-6 py-4 rounded-xl text-red-700 font-bold">
                            {error}
                        </div>
                    </div>
                ) : logs.length === 0 ? (
                    <div className='p-20 text-center text-slate-400 italic'>
                        No activity found for this user.
                    </div>
                ) : (
                    <div className='overflow-x-auto'>
                        <table className='w-full'>
                            <thead className='bg-slate-50 border-b border-slate-200'>
                                <tr className="text-left text-xs font-bold text-slate-500 uppercase tracking-wider">
                                    <th className='px-6 py-4'>Activity Type</th>
                                    <th className='px-6 py-4 text-center'>Training Detail</th>
                                    <th className='px-6 py-4 text-center'>Timestamp</th>
                                </tr>
                            </thead>
                            <tbody className='divide-y divide-slate-100'>
                                {logs.map((log) => (
                                    <tr key={log.activity_id} className="hover:bg-slate-50 transition-colors">
                                        <td className='px-6 py-4 text-sm'>
                                            <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${log.activity_type === 'login' ? 'bg-blue-50 text-blue-600' : 'bg-teal-50 text-teal-600'
                                                }`}>
                                                {log.activity_type}
                                            </span>
                                        </td>
                                        <td className='px-6 py-4 text-sm text-slate-700 text-center'>
                                            {log.training_type || 'N/A'}
                                        </td>
                                        <td className=' py-6 text-sm text-slate-500 font-mono text-center'>
                                            {new Date(log.created_at).toLocaleString()}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default CrewLogs;