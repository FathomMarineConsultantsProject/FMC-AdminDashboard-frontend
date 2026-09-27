import { getIncidents } from '../features/incident/api';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { IncidentList } from '@/features/incident/types';
import { deleteIncident } from '../features/incident/api';
//import { generateTrainingMailto } from '@/features/incident/mailTemplate';
import { TrainingRequestCell } from '@/features/incident/component/TrainingRequestCellProps';
import { ConfirmDeleteModal } from "../components/layout/ConfirmDeleteModal"
import { AiActionCell } from '@/features/incident/component/AiActionCell';

type IncidentWithTraining = IncidentList & {
    incident_id?: string;
    training_requested?: boolean;
    training_request_type?: string[];
};

//const TRAINING_OPTIONS = ['2D', '3D', 'Immersive'];

const IncidentReporting = () => {
    const [incidents, setIncidents] = useState<IncidentList[]>([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState<{ text: string, type: 'success' | 'error' } | null>(null);

    // --- MODAL STATE ---
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [incidentToDelete, setIncidentToDelete] = useState<string | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);

    const userRole = localStorage.getItem('role');
    const isSuperAdmin = userRole === 'super_admin';
    const canManageAI = userRole === 'admin' || userRole === 'super_admin';
    // KPI calculation
    const totalIncidents = incidents.length;
    const convertedTraining = 2;
    const highPriority = incidents.filter(i => i.severity === 'High' || i.severity === "Critical").length;

    const navigate = useNavigate();


    const fetchIncident = async () => {
        setLoading(true);
        try {
            const response = await getIncidents();
            setIncidents(response);
        } catch (error) {
            if (error instanceof Error) {
                setMessage({ text: error.message, type: "error" });
            } else {
                setMessage({ text: "Failed to load incident", type: "error" });
            }
        } finally {
            setLoading(false);
        }
    };
    useEffect(() => {
        fetchIncident();
    }, []);


    //Opens modal for deletion
    const promptDelete = (incidentId: string) => {
        setIncidentToDelete(incidentId);
        setIsDeleteModalOpen(true);
    }
    //  Actually executes the deletion when the user confirms in the modal
    const executeDelete = async () => {
        if (!incidentToDelete) return;

        setIsDeleting(true);
        try {
            await deleteIncident(incidentToDelete);
            setMessage({ text: "Incident deleted successfully!", type: 'success' });
            fetchIncident();

            // Auto-clear success message after 3 seconds
            setTimeout(() => setMessage(null), 3000);
        } catch (error) {
            console.error(error);
            setMessage({ text: "Failed to delete the incident", type: 'error' });
        } finally {
            setIsDeleting(false);
            setIsDeleteModalOpen(false);
            setIncidentToDelete(null);
        }
    };

    // Helper functions for styling badges
    const getSeverityColor = (severity: string) => {
        switch (severity) {
            case 'Critical': return 'bg-red-100 text-red-800 border-red-200';
            case 'High': return 'bg-orange-100 text-orange-800 border-orange-200';
            case 'Medium': return 'bg-amber-100 text-amber-800 border-amber-200';
            case 'Low': return 'bg-emerald-100 text-emerald-800 border-emerald-200';
            default: return 'bg-slate-100 text-slate-800 border-slate-200';
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'Reported':
            case 'Open': return 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/20';
            case 'Under Investigation': return 'bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-700/10';
            case 'Closed':
            case 'Resolved': return 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20';
            default: return 'bg-slate-50 text-slate-600 ring-1 ring-inset ring-slate-500/10';
        }
    };

    // Render loading state
    if (loading) {
        return (
            <div className="w-full h-64 flex flex-col items-center justify-center">
                <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                <p className="mt-4 text-slate-500 font-medium">Loading incidents...</p>
            </div>
        );
    }
    //Handling mailing
    // const handleMailUs = (inc: IncidentList) => {
    //     const mailtoLink = generateTrainingMailto(inc);
    //     window.location.href = mailtoLink;
    // };

    return (
        <div className="w-full font-sans text-slate-900 pb-12">

            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
                <div>
                    <h1 className='text-3xl text-slate-950 font-bold'>Incident Reporting</h1>
                    <div className="mt-1">
                        <span className='text-sm text-slate-500 font-medium'>
                            Report incidents and convert them into learning modules and training programs.
                        </span>
                    </div>
                </div>
                <button
                    onClick={() => navigate('/incidents/report')}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 transition-colors shadow-sm whitespace-nowrap"
                >
                    + Report Incident
                </button>
            </div>

            {/* Error Message */}
            {message && (
                <div className={`mb-6 p-4 rounded-lg font-medium border ${message.type === 'error' ? 'bg-red-50 text-red-800 border-red-200' : 'bg-green-50 text-green-800 border-green-200'}`}>
                    {message.type === 'error' ? '⚠️ ' : '✅ '} {message.text}
                </div>
            )}

            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center text-xl">📋</div>
                    <div className="flex flex-col">
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Incidents</span>
                        <span className="text-2xl font-black">{totalIncidents}</span>
                    </div>
                </div>

                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-emerald-50 flex items-center justify-center text-xl">🎓</div>
                    <div className="flex flex-col">
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Converted to Training</span>
                        <span className="text-2xl font-black">{convertedTraining}</span>
                    </div>
                </div>

                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center text-xl">🚨</div>
                    <div className="flex flex-col">
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">High Priority</span>
                        <span className="text-2xl font-black">{highPriority}</span>
                    </div>
                </div>
            </div>

            {/* Recent Incidents Table */}
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                <div className="px-6 py-5 border-b border-slate-100 bg-slate-50">
                    <h2 className="text-lg font-bold text-slate-900">Recent Incidents</h2>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500 font-bold border-b border-slate-200">
                            <tr>
                                <th className="px-6 py-4">Incident Details</th>
                                <th className="px-6 py-4">Location</th>
                                <th className="px-6 py-4">Severity</th>
                                <th className="px-6 py-4">Status</th>
                                <th className="px-6 py-4">Reported Date</th>
                                <th className="px-6 py-4">Request Training</th>
                                {canManageAI && <th className="px-6 py-4 text-center">Actions</th>}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {incidents.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-8 text-center text-slate-500 font-medium">
                                        No incidents reported yet.
                                    </td>
                                </tr>
                            ) : (
                                incidents.map((inc, index) => {
                                    const typedInc = inc as IncidentWithTraining;
                                    const id = typedInc.incident_id || String(index);


                                    return (
                                        <tr key={id} className="hover:bg-slate-50 transition-colors">
                                            {/* Incident details (Title, Desc, Type) */}
                                            <td className="px-6 py-4">
                                                <div className="font-bold text-slate-900 mb-1">{inc.title}</div>
                                                <div className="text-sm text-slate-500 max-w-md line-clamp-2 mb-2">
                                                    {inc.description}
                                                </div>
                                                <span className="inline-flex text-xs font-medium px-2 py-1 bg-slate-100 text-slate-600 rounded">
                                                    {inc.incidentType}
                                                </span>
                                            </td>

                                            {/* Location */}
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-700">
                                                {inc.location}
                                            </td>

                                            {/* Severity Badge */}
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`text-xs font-bold px-2.5 py-1 rounded-md border ${getSeverityColor(inc.severity)}`}>
                                                    {inc.severity}
                                                </span>
                                            </td>

                                            {/* Status Badge */}
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${getStatusColor(inc.status)}`}>
                                                    {inc.status}
                                                </span>
                                            </td>

                                            {/* Date */}
                                            <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-slate-500 font-medium">
                                                {new Date(inc.reportedAt).toLocaleDateString('en-US', {
                                                    year: 'numeric',
                                                    month: 'short',
                                                    day: 'numeric'
                                                })}
                                            </td>

                                            {/* *Create Training button
                                        <td className="px-6 py-4 whitespace-nowrap text-left">
                                            <button
                                                onClick={() => handleMailUs(inc)}
                                                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 text-slate-600 text-xs font-bold rounded-lg hover:bg-slate-50 hover:text-blue-600 transition-colors shadow-sm"
                                            >
                                                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                                </svg>
                                                Mail Us
                                            </button>
                                        </td> */}
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <TrainingRequestCell
                                                    incidentId={id}
                                                    isRequested={!!typedInc.training_requested}
                                                    requestedTypes={typedInc.training_request_type || []}
                                                    onSuccessRefresh={fetchIncident}
                                                />
                                            </td>
                                            {/* ACTIONS CELL */}
                                            {canManageAI && (
                                                <td className="px-6 py-4 whitespace-nowrap text-center">
                                                    <div className="flex items-center justify-center gap-3">

                                                        {/* EDIT */}
                                                        <button
                                                            onClick={() => navigate(`/incidents/${id}/edit`)}
                                                            className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
                                                            title="Edit Incident"
                                                        >
                                                            <svg
                                                                className="w-5 h-5"
                                                                fill="none"
                                                                viewBox="0 0 24 24"
                                                                stroke="currentColor"
                                                            >
                                                                <path
                                                                    strokeLinecap="round"
                                                                    strokeLinejoin="round"
                                                                    strokeWidth={2}
                                                                    d="M16.862 3.487a2.25 2.25 0 013.182 3.182L8.25 18.563 3.75 20.25l1.687-4.5L16.862 3.487z"
                                                                />
                                                            </svg>
                                                        </button>

                                                        {/* AI */}
                                                        <AiActionCell
                                                            incidentId={id}
                                                            hasAnalysis={!!typedInc.ai_dashboard_data}
                                                            onSuccessRefresh={fetchIncident}
                                                            onError={(msg) =>
                                                                setMessage({
                                                                    text: msg,
                                                                    type: 'error'
                                                                })
                                                            }
                                                        />

                                                        {/* DELETE */}
                                                        {isSuperAdmin && (
                                                            <button
                                                                onClick={() => promptDelete(id)}
                                                                className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
                                                                title="Delete Incident"
                                                            >
                                                                <svg
                                                                    className="w-5 h-5"
                                                                    fill="none"
                                                                    viewBox="0 0 24 24"
                                                                    stroke="currentColor"
                                                                >
                                                                    <path
                                                                        strokeLinecap="round"
                                                                        strokeLinejoin="round"
                                                                        strokeWidth={2}
                                                                        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                                                                    />
                                                                </svg>
                                                            </button>
                                                        )}

                                                    </div>
                                                </td>
                                            )}
                                        </tr>
                                    )
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
            <ConfirmDeleteModal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                onConfirm={executeDelete}
                itemName="Incident"
                isDeleting={isDeleting}
            />
        </div>
    );
};

export default IncidentReporting;