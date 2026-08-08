import { useEffect, useState, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';
import { AlertTriangle, Download, CheckCircle, MapPin, Clock, Activity, Wrench, ShieldAlert, Flame, Droplet, FileText } from 'lucide-react';
import { FileText as WordIcon } from 'lucide-react';
import api from "@/config/axios";
import { exportElementToPDF } from './pdfExport';
import { exportIncidentToWord } from './wordExport';

const IncidentDashboard = () => {
    const { id } = useParams();
    const [incidentData, setIncidentData] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [isExporting, setIsExporting] = useState(false);

    const dashboardRef = useRef<HTMLDivElement>(null);
    // Fetch dynamic data based on the incident ID from the URL
    useEffect(() => {
        if (!id) {
            setError("No Incident ID found in the URL. Please check your React Router paths.");
            setLoading(false);
            return;
        }
        const fetchDashboardData = async () => {
            try {
                const response = await api.get(`/incidents/${id}`);

                setIncidentData(response.data);
            } catch (err: any) {
                console.error(err);
                setError(err.response?.data?.error || err.message || "Failed to load dashboard data.");
            } finally {
                setLoading(false);
            }
        };

        if (id) {
            fetchDashboardData();
        }
    }, [id]);

    const handleExport = async () => {
        if (!dashboardRef.current || !incidentData) return;

        setIsExporting(true);
        try {
            const fileName = `Incident_Report_${incidentData.reference_code || incidentData.incident_id.slice(0, 8)}.pdf`;

            // Call your separated utility function
            await exportElementToPDF(dashboardRef.current, fileName);

        } catch (err) {
            alert("Failed to export PDF. Please try again.");
        } finally {
            setIsExporting(false);
        }
    };

    const handleExportWord = async () => {
        if (!incidentData) return;
        try {
            await exportIncidentToWord(incidentData);
        } catch (err) {
            alert("Failed to export Word document.");
        }
    };
    // Helper to dynamically assign UI styles to timeline events
    const getTimelineUI = (index: number) => {
        const styles = [
            { icon: AlertTriangle, color: "text-red-500", bg: "bg-red-50" },
            { icon: ShieldAlert, color: "text-amber-500", bg: "bg-amber-50" },
            { icon: Wrench, color: "text-blue-500", bg: "bg-blue-50" },
            { icon: CheckCircle, color: "text-green-500", bg: "bg-green-50" }
        ];
        return styles[index % styles.length]; // Cycles through the styles
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center">
                <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                <p className="mt-4 text-slate-500 font-medium">Loading AI Dashboard...</p>
            </div>
        );
    }

    if (error || !incidentData || !incidentData.ai_dashboard_data) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
                <div className="bg-red-50 text-red-700 p-6 rounded-xl border border-red-200 flex items-center gap-3 shadow-sm">
                    <AlertTriangle className="w-6 h-6" />
                    <div>
                        <h3 className="font-bold">Dashboard Unavailable</h3>
                        <p className="text-sm">{error || "AI Analysis has not been generated for this incident yet."}</p>
                    </div>
                </div>
            </div>
        );
    }

    const aiData = incidentData.ai_dashboard_data;

    // SVG Gauge Calculations
    const radius = 80;
    const circumference = Math.PI * radius;
    const strokeDashoffset = circumference - (aiData.danger_gauge.score / 100) * circumference;

    return (
        <div ref={dashboardRef} className="min-h-screen bg-slate-50 p-6 font-sans text-slate-800">
            {/* Header */}
            <header className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <div className="bg-red-100 p-2 rounded-lg">
                        <Flame className="w-6 h-6 text-red-600" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-slate-900">
                            <span className="text-slate-500 mr-2">{incidentData.reference_code || incidentData.incident_id.slice(0, 8).toUpperCase()}:</span>
                            {incidentData.title}
                        </h1>
                    </div>
                </div>

                {/* Report buttons */}
                <div className="flex items-center gap-3" data-html2canvas-ignore>

                    <button
                        onClick={handleExportWord}
                        className="flex items-center gap-2 px-4 py-2 bg-blue-50 border border-blue-200 text-blue-700 rounded-lg hover:bg-blue-100 font-medium transition-colors shadow-sm"
                    >
                        <WordIcon className="w-4 h-4" />
                        Export Word
                    </button>
                    <button
                        onClick={handleExport}
                        disabled={isExporting}
                        className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 font-medium transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isExporting ? (
                            <div className="w-4 h-4 border-2 border-slate-500 border-t-transparent rounded-full animate-spin" />
                        ) : (
                            <Download className="w-4 h-4" />
                        )}
                        {isExporting ? 'Exporting...' : 'Export PDF'}
                    </button> 

                    
                </div>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">

                {/* Threat Level Gauge */}
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col">
                    <h2 className="text-sm font-bold tracking-widest text-slate-500 uppercase mb-4">Threat Level</h2>
                    <div className="flex flex-wrap gap-2 mb-8 justify-center">
                        {aiData.smart_tags.map((tag: string, idx: number) => (
                            <span key={idx} className="px-3 py-1 bg-slate-100 text-slate-600 text-xs font-semibold rounded-full border border-slate-200">
                                {tag}
                            </span>
                        ))}
                    </div>
                    <div className="relative flex-1 flex flex-col items-center justify-center">
                        <svg className="w-64 h-32" viewBox="0 0 200 100">
                            <path d="M 20 90 A 80 80 0 0 1 180 90" fill="none" stroke="#f1f5f9" strokeWidth="16" strokeLinecap="round" />
                            <path
                                d="M 20 90 A 80 80 0 0 1 180 90"
                                fill="none"
                                stroke={aiData.danger_gauge.color_code}
                                strokeWidth="16"
                                strokeLinecap="round"
                                strokeDasharray={circumference}
                                strokeDashoffset={strokeDashoffset}
                                className="transition-all duration-1000 ease-out"
                            />
                        </svg>
                        <div className="absolute bottom-2 flex flex-col items-center">
                            <span className="text-5xl font-black text-slate-900">
                                {aiData.danger_gauge.score}<span className="text-2xl text-slate-400 font-medium">/100</span>
                            </span>
                            <span className="text-sm font-bold mt-1 uppercase tracking-wide" style={{ color: aiData.danger_gauge.color_code }}>
                                {aiData.danger_gauge.label}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Risk Radar */}
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col">
                    <h2 className="text-sm font-bold tracking-widest text-slate-500 uppercase mb-2">Risk Radar</h2>
                    {/* Added min-h-[250px] to fix mobile viewing */}
                    <div className="w-full h-[250px] min-h-[250px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <RadarChart cx="50%" cy="50%" outerRadius="70%" data={aiData.radar_chart_data}>
                                <PolarGrid stroke="#e2e8f0" />
                                <PolarAngleAxis dataKey="category" tick={{ fill: '#64748b', fontSize: 11, fontWeight: 700 }} />
                                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                                <Radar isAnimationActive={false} name="Risk" dataKey="score" stroke="#ef4444" strokeWidth={2} fill="#fee2e2" fillOpacity={0.7} />
                            </RadarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/*original incident*/}
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm mb-6">
                <div className="flex items-center gap-2 mb-4">
                    <FileText className="w-5 h-5 text-slate-500" />
                    <h2 className="text-sm font-bold tracking-widest text-slate-500 uppercase">Incident Report</h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <div className="col-span-1 md:col-span-2 lg:col-span-3 bg-slate-50 p-4 rounded-lg border border-slate-100">
                        <h3 className="text-xs font-bold text-slate-400 uppercase mb-1">Description</h3>
                        <p className="text-sm text-slate-800 font-medium">{incidentData.description || 'Not provided'}</p>
                    </div>

                    <div>
                        <h3 className="text-xs font-bold text-slate-400 uppercase mb-1">Immediate Action</h3>
                        <p className="text-sm text-slate-800">{incidentData.immediate_action || 'Not provided'}</p>
                    </div>

                    <div>
                        <h3 className="text-xs font-bold text-slate-400 uppercase mb-1">Root Cause</h3>
                        <p className="text-sm text-slate-800">{incidentData.root_cause || 'Not provided'}</p>
                    </div>

                    <div>
                        <h3 className="text-xs font-bold text-slate-400 uppercase mb-1">Corrective Action</h3>
                        <p className="text-sm text-slate-800">{incidentData.corrective_action || 'Not provided'}</p>
                    </div>

                    <div>
                        <h3 className="text-xs font-bold text-slate-400 uppercase mb-1">Preventive Action</h3>
                        <p className="text-sm text-slate-800">{incidentData.preventive_action || 'Not provided'}</p>
                    </div>

                    <div className="lg:col-span-2">
                        <h3 className="text-xs font-bold text-slate-400 uppercase mb-1">Lessons Learned</h3>
                        <p className="text-sm text-slate-800">{incidentData.lesson_learned || 'Not provided'}</p>
                    </div>
                </div>
            </div>


            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">

                {/* Timeline */}
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                    <h2 className="text-sm font-bold tracking-widest text-slate-500 uppercase mb-6">Incident Timeline</h2>
                    <div className="space-y-6 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-slate-200">
                        {aiData.timeline_events.map((event: any, idx: number) => {
                            const ui = getTimelineUI(idx);
                            const Icon = ui.icon;

                            return (
                                <div key={idx} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                                    <div className={`flex items-center justify-center w-10 h-10 rounded-full border-4 border-white ${ui.bg} shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10`}>
                                        <Icon className={`w-4 h-4 ${ui.color}`} />
                                    </div>
                                    <div className="w-[calc(100%-3rem)] md:w-[calc(50%-2.5rem)] p-4 rounded-xl border border-slate-100 bg-slate-50 shadow-sm">
                                        <div className="flex items-center justify-between mb-1">
                                            <span className={`text-xs font-bold uppercase tracking-wider ${ui.color}`}>{event.type}</span>
                                            <time className="text-xs font-medium text-slate-500 flex items-center gap-1">
                                                <Clock className="w-3 h-3" />
                                                {new Date(event.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </time>
                                        </div>
                                        <p className="text-sm text-slate-700 font-medium leading-snug">{event.description}</p>
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                </div>

                {/* Root Cause Analysis */}
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col">
                    <h2 className="text-sm font-bold tracking-widest text-slate-500 uppercase mb-6">Root Cause Analysis</h2>
                    <div className="flex-1 flex flex-col justify-center gap-6">
                        <div className="flex flex-col sm:flex-row items-stretch justify-center w-full max-w-md mx-auto sm:h-32 gap-2 sm:gap-0">
                            <div className="flex-1 bg-slate-50 border border-slate-200 rounded-xl sm:rounded-r-none sm:rounded-l-xl p-4 flex flex-col items-center justify-center relative">
                                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Origin</span>
                                <span className="text-lg font-bold text-slate-800 text-center leading-tight">
                                    {aiData.fishbone_mapping.primary_category}
                                </span>
                                <div className="hidden sm:block absolute right-0 top-1/2 translate-x-1/2 -translate-y-1/2 w-6 h-6 bg-slate-50 border-t border-r border-slate-200 rotate-45 z-10"></div>
                            </div>
                            <div className="flex-1 bg-red-50 border border-red-100 rounded-xl sm:rounded-l-none sm:rounded-r-xl p-4 sm:pl-8 flex flex-col items-center justify-center shadow-inner">
                                <span className="text-xs font-bold text-red-400 uppercase tracking-widest mb-1">Factor</span>
                                <span className="text-md sm:text-lg font-bold text-red-700 text-center leading-tight">
                                    {aiData.fishbone_mapping.factor}
                                </span>
                            </div>
                        </div>
                        <div className="flex items-center justify-center gap-2 mt-4 text-slate-600 bg-slate-50 py-3 rounded-lg border border-slate-100">
                            <Droplet className="w-5 h-5 text-red-500" />
                            <span className="font-semibold text-sm">Resulting Event: {aiData.smart_tags[0]}</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Footer */}
            <footer className="flex flex-wrap items-center justify-between gap-4 px-6 py-4 bg-white border border-slate-200 rounded-xl shadow-sm text-xs font-bold text-slate-500 uppercase tracking-wider">
                <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span>Status: {incidentData.status}</span>
                </div>
                <div className="flex items-center gap-2 text-red-600">
                    <AlertTriangle className="w-4 h-4" />
                    <span>Severity: {incidentData.severity}</span>
                </div>
                <div className="flex items-center gap-2">
                    <Activity className="w-4 h-4 text-blue-500" />
                    <span>Updated: {new Date(incidentData.updated_at).toLocaleDateString()}</span>
                </div>
                <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-slate-400" />
                    <span>Loc: {incidentData.location_on_ship}</span>
                </div>
            </footer>
        </div>
    );
};

export default IncidentDashboard;