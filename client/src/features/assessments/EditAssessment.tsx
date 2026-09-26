import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom';
import { deleteAssessment, editBasicInfo, getAssessmentById } from './api'; // removed updateAssessmentQuestions as it was unused here
import { AssessmentQuestionDetail } from './types';
import EditQuestionAndOption from './components/EditQuestionAndOption';

const EditAssessment = () => {
    const navigate = useNavigate();
    const { assessment_id } = useParams<{ assessment_id: string }>();

    // --- State ---
    const [isLoading, setIsLoading] = useState(true);
    const [isDeleting, setIsDeleting] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [message, setMessage] = useState<{ text: string, type: 'success' | 'error' } | null>(null);
    const [settings, setSettings] = useState({
        title: '',
        description: '',
        category: '',
        difficulty_level: 'medium',
        passing_percentage: '' as number | '',
        duration_minutes: '' as number | '',
        assessment_type: 'mcq_single' as 'mcq_single' | 'mcq_multiple' | 'subjective',
    });

    const [isSavingSettings, setIsSavingSettings] = useState(false);

    const [questions, setQuestions] = useState<AssessmentQuestionDetail[]>([]);

    // --- Fetch data on Load ---
    useEffect(() => {
        const fetchAssessmentData = async () => {
            if (!assessment_id) return;

            setIsLoading(true);
            try {
                const data = await getAssessmentById(assessment_id);
                setSettings({
                    title: data.title || '',
                    description: data.description || '',
                    category: data.category || '',
                    difficulty_level: data.difficulty_level || 'medium',
                    passing_percentage: data.passing_percentage ? Number(data.passing_percentage) : '',
                    duration_minutes: data.duration_minutes ? Number(data.duration_minutes) : '',
                    assessment_type: data.assessment_type as 'mcq_single' | 'mcq_multiple' | 'subjective',
                })
                setQuestions(data.questions);
            } catch (error) {
                console.error(error); 
                setMessage({ text: "Failed to load assessment data.", type: "error" });
            } finally {
                setIsLoading(false);
            }
        };
        fetchAssessmentData();
    }, [assessment_id]);

    // --- Handle Update Setting ---
    const handleUpdateSettings = async () => {
        if (!assessment_id) return;
        
        if (!settings.title) {
            return setMessage({ text: "Title is required", type: "error" })
        }
        
        setIsSavingSettings(true);
        try {
            await editBasicInfo(assessment_id, {
                title: settings.title,
                description: settings.description,
                category: settings.category,
                difficulty_level: settings.difficulty_level,
                passing_percentage: Number(settings.passing_percentage),
                duration_minutes: Number(settings.duration_minutes),
            })
            setMessage({ text: "Basic Info updated Successfully", type: "success" })
        } catch (error) {
            console.error(error); // FIXED: Used the error variable
            setMessage({ text: "Failed to update settings.", type: "error" });
        } finally {
            setIsSavingSettings(false);
        }
    }

    // --- Handle Delete Assessment ---
    const handleDeleteAssessment = async () => {
        if (!assessment_id) return;
        
        setIsDeleting(true);
        try {
            await deleteAssessment(assessment_id);
            setShowDeleteModal(false);
            navigate('/assessment', { replace: true });
        } catch (error) {
            console.error(error); // FIXED: Used the error variable
            setMessage({ text: "Failed to delete assessment.", type: "error" });
            setIsDeleting(false);
            setShowDeleteModal(false);
        }
    }

    // --- Loading UI ---
    if (isLoading) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center font-bold text-slate-500">
                Loading Assessment Data...
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 p-6 md:p-10 font-sans flex flex-col items-center">
            
            {/* --- Message Banner --- */}
            {message && (
                <div className={`w-full max-w-4xl p-4 rounded-lg mb-4 font-bold ${message.type === 'success' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'}`}>
                    {message.text}
                </div>
            )}

            {/* --- Header --- */}
            <div className="w-full max-w-4xl mt-4 mb-6 flex justify-between items-center">
                <div className="flex items-center gap-4">
                    <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-slate-500 hover:text-slate-800 font-semibold transition-colors">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
                        Back
                    </button>
                    <h1 className="text-2xl font-bold text-slate-900 border-l-2 border-slate-300 pl-4">Edit Assessment</h1>
                </div>

                <button onClick={() => setShowDeleteModal(true)} className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 hover:bg-red-100 hover:text-red-700 font-bold rounded-lg transition-colors border border-red-200">
                    Delete Assessment
                </button>
            </div>

            {/* --- DELETE CONFIRMATION MODAL --- */}
            {showDeleteModal && (
                <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6 text-center">
                        <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
                            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                            </svg>
                        </div>
                        <h3 className="text-2xl font-bold text-slate-900 mb-2">Delete Assessment?</h3>
                        <p className="text-slate-500 mb-8">This action cannot be undone. All questions, options, and related data will be permanently removed.</p>
                        <div className="flex gap-4 justify-center">
                            <button onClick={() => setShowDeleteModal(false)} className="px-6 py-2.5 font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors">
                                Cancel
                            </button>
                            <button onClick={handleDeleteAssessment} disabled={isDeleting} className="px-6 py-2.5 font-bold text-white bg-red-600 hover:bg-red-700 disabled:opacity-50 rounded-lg transition-colors">
                                {isDeleting ? "Deleting..." : "Yes, Delete It"}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* --- Meta Data Form --- */}
            <div className="w-full max-w-4xl bg-white rounded-xl shadow-sm border-t-8 border-t-blue-600 border-x border-b border-slate-200 p-8 mb-6">
                
                <div className="flex flex-col gap-5">
                    
                    {/* Title */}
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Title</label>
                        <input className="w-full bg-slate-50 border border-slate-200 rounded px-3 py-2 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500" type='text' value={settings.title} onChange={(e) => setSettings({ ...settings, title: e.target.value })} />
                    </div>
                    
                    {/* Description */}
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Description</label>
                        <input className="w-full bg-slate-50 border border-slate-200 rounded px-3 py-2 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500" type='text' value={settings.description} onChange={(e) => setSettings({ ...settings, description: e.target.value })} />
                    </div>
                    
                    {/* 2-Column Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Category</label>
                            <input className="w-full bg-slate-50 border border-slate-200 rounded px-3 py-2 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500" type='text' value={settings.category} onChange={(e) => setSettings({ ...settings, category: e.target.value })} />
                        </div>
                        
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Difficulty Level</label>
                            <select className="w-full bg-slate-50 border border-slate-200 rounded px-3 py-2 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500" value={settings.difficulty_level} onChange={(e) => setSettings({ ...settings, difficulty_level: e.target.value })}>
                                <option value="easy">Easy</option>
                                <option value="medium">Medium</option>
                                <option value="hard">Hard</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Passing Percentage</label>
                            <input 
                                className="w-full bg-slate-50 border border-slate-200 rounded px-3 py-2 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                                type='number' 
                                value={settings.passing_percentage} 
                                onChange={(e) => setSettings({ ...settings, passing_percentage: e.target.value === '' ? '' : Number(e.target.value) })} 
                            />
                        </div>

                    
                    </div>

                    {/* Save Button */}
                    <div className="mt-4 flex justify-end pt-4 border-t border-slate-100">
                        <button 
                            onClick={handleUpdateSettings} 
                            disabled={isSavingSettings}
                            className="bg-blue-600 text-white px-8 py-2.5 rounded-lg font-bold shadow-sm hover:bg-blue-700 disabled:opacity-50 transition-colors"
                        >
                            {isSavingSettings ? "Saving..." : "Save Settings"}
                        </button>
                    </div>

                </div>
            </div>

            {/**Edit and delete questionnaire and options */}
            <div className="w-full max-w-4xl">
                <EditQuestionAndOption assessmentId={assessment_id || ''} initialQuestions={questions} assessmentType={settings.assessment_type} context={{ title: settings.title, description: settings.description, difficulty_level: settings.difficulty_level, category: settings.category }}/>
            </div>
        </div>
    )
}

export default EditAssessment;
