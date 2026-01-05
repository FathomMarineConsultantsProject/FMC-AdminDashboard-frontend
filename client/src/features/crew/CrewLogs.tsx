import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

interface LogEntry {
    activity_id: string;
    activity_type: string;
    username: string;
    training_type: string | null;
    created_at: string;
}

const CrewLogs = () => {
    // This 'id' must correspond to the numeric user_id (e.g., 14) from your Crew table
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    
    const [logs, setLogs] = useState<LogEntry[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchLogs = async () => {
            try {
                setLoading(true);
                setError(null);

                const accessToken = localStorage.getItem('token');
                const refreshToken = localStorage.getItem('refreshToken');

                // Using the dynamic ID from the URL to fetch specific user activity
                const response = await axios.get(`https://fmc-lms-backend.vercel.app/activity?user_id=${id}`, {
                    headers: {
                        'Authorization': `Bearer ${accessToken}`,
                        'x-refresh-token': refreshToken,
                        'Content-Type': 'application/json'
                    }
                });

                console.log('User logs fetched:', response.data);
                setLogs(response.data);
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

        if (id) fetchLogs();
    }, [id]);

    return (
        <div className='p-6 space-y-6 animate-fade-in'>
            <div className='flex items-center gap-4'>
                <button 
                    onClick={() => navigate(-1)}
                    className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-600"
                >
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                    </svg>
                </button>
                <div>
                    <h1 className='text-3xl font-bold text-[#043E52]'>User Activity Logs</h1>
                </div>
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
                                    <th className='px-6 py-4'>Training Detail</th>
                                    <th className='px-6 py-4'>Timestamp</th>
                                </tr>
                            </thead>
                            <tbody className='divide-y divide-slate-100'>
                                {logs.map((log) => (
                                    <tr key={log.activity_id} className="hover:bg-slate-50 transition-colors">
                                        <td className='px-6 py-4 text-sm'>
                                            <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${
                                                log.activity_type === 'login' ? 'bg-blue-50 text-blue-600' : 'bg-teal-50 text-teal-600'
                                            }`}>
                                                {log.activity_type}
                                            </span>
                                        </td>
                                        <td className='px-6 py-4 text-sm text-slate-700'>
                                            {log.training_type || 'N/A'}
                                        </td>
                                        <td className='px-6 py-4 text-sm text-slate-500 font-mono'>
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