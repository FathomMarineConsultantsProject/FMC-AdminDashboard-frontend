import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAllAssessment } from '../features/assessments/api';
import { AssessmentSummary } from '../features/assessments/types';
import AssessmentResults from '../features/assessments/AssessmentResults';
import AssessmentAnalytics from '../features/assessments/AssessmentAnalytics';




const Assessment = () => {
    const navigate = useNavigate();

    // --- State ---
    const [activeTab, setActiveTab] = useState('browse');
    const [activeFilter, setActiveFilter] = useState('all');

    const [assessmentList, setAssessmentList] = useState<AssessmentSummary[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

    // --- Fetch API Data ---
    useEffect(() => {
        const fetchAssessments = async () => {
            setIsLoading(true);
            try {

                const assessments = await getAllAssessment();

                if (Array.isArray(assessments)) {
                    setAssessmentList(assessments);
                } else {
                    setAssessmentList([]);
                }
            } catch (error) {
                if (error instanceof Error) {
                    setMessage({ text: error.message, type: "error" });
                } else {
                    setMessage({ text: "Failed to load assessments.", type: "error" });
                }
            } finally {
                setIsLoading(false);
            }
        };

        fetchAssessments();
    }, []);

    // --- Filter Logic ---
    const safeAssessmentList = Array.isArray(assessmentList) ? assessmentList : [];

    const filteredAssessments = safeAssessmentList.filter(assessment => {
        if (activeFilter === 'all') return true;
        if (activeFilter === 'single' && assessment.assessment_type === 'mcq_single') return true;
        if (activeFilter === 'multiple' && assessment.assessment_type === 'mcq_multiple') return true;
        if (activeFilter === 'subjective' && assessment.assessment_type === 'subjective') return true;
        return false;
    });

    return (
        <div className="min-h-screen bg-slate-50 p-6 md:p-10 font-sans text-slate-800">

            {/* Header Section */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">Assessments</h1>
                    <p className="text-lg text-slate-500 mt-2">Comprehensive evaluation system with multiple assessment types</p>
                </div>
                <button
                    className="px-6 py-2.5 bg-blue-600 text-white font-medium rounded-lg shadow-sm hover:bg-blue-700 transition-colors shrink-0"
                    onClick={() => navigate('/assessments/create')}
                >
                    + New Assessment
                </button>
            </div>

            {/* Error Message */}
            {message && (
                <div className={`w-full p-4 rounded-lg mb-8 font-bold ${message.type === 'success' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'}`}>
                    {message.text}
                </div>
            )}

            {/* Tabs */}
            <div className="flex gap-8 border-b border-slate-200 mb-8">
                <button
                    onClick={() => setActiveTab('browse')}
                    className={`pb-3 font-medium transition-colors relative ${activeTab === 'browse' ? 'text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}
                >
                    Browse Assessments
                    {activeTab === 'browse' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-blue-600"></div>}
                </button>
                <button
                    onClick={() => setActiveTab('results')}
                    className={`pb-3 font-medium transition-colors relative ${activeTab === 'results' ? 'text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}
                >
                    My Results
                    {activeTab === 'results' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-blue-600"></div>}
                </button>
                <button
                    onClick={() => setActiveTab('analytics')}
                    className={`pb-3 font-medium transition-colors relative ${activeTab === 'analytics' ? 'text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}
                >
                    Analytics
                    {activeTab === 'analytics' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-blue-600"></div>}
                </button>
            </div>
            {activeTab === 'browse' && (
                <>
                    {/* Filter Section */}
                    <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 mb-8">
                        <h3 className="text-lg font-bold text-slate-900 mb-4">Assessment Types</h3>
                        <div className="flex flex-wrap gap-4">
                            <button onClick={() => setActiveFilter('all')} className={`flex items-center gap-2 px-5 py-3 rounded-xl border font-medium transition-colors ${activeFilter === 'all' ? 'bg-blue-600 text-white border-blue-600' : 'bg-slate-50 text-slate-600 border-slate-100 hover:bg-slate-100'}`}>
                                📄 All Types
                            </button>
                            <button onClick={() => setActiveFilter('single')} className={`flex items-center gap-2 px-5 py-3 rounded-xl border font-medium transition-colors ${activeFilter === 'single' ? 'bg-blue-600 text-white border-blue-600' : 'bg-slate-50 text-slate-600 border-slate-100 hover:bg-slate-100'}`}>
                                🔘 Single Choice
                            </button>
                            <button onClick={() => setActiveFilter('multiple')} className={`flex items-center gap-2 px-5 py-3 rounded-xl border font-medium transition-colors ${activeFilter === 'multiple' ? 'bg-blue-600 text-white border-blue-600' : 'bg-slate-50 text-slate-600 border-slate-100 hover:bg-slate-100'}`}>
                                ✅ Multiple Choice
                            </button>
                            <button onClick={() => setActiveFilter('subjective')} className={`flex items-center gap-2 px-5 py-3 rounded-xl border font-medium transition-colors ${activeFilter === 'subjective' ? 'bg-blue-600 text-white border-blue-600' : 'bg-slate-50 text-slate-600 border-slate-100 hover:bg-slate-100'}`}>
                                ✍️ Subjective
                            </button>
                        </div>
                    </div>

                    {/* Assessment Cards Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

                        {isLoading ? (
                            <div className="col-span-full py-12 text-center text-slate-500 font-bold">
                                Loading assessments...
                            </div>
                        ) : filteredAssessments.length > 0 ? (

                            filteredAssessments.map((assessment) => (
                                <div key={assessment.assessment_id} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col hover:shadow-md transition-shadow">

                                    {/* Type Icon & Status */}
                                    <div className="flex justify-between items-start mb-4">
                                        <div className="w-10 h-10 rounded bg-blue-50 text-blue-600 flex items-center justify-center text-xl">
                                            {assessment.assessment_type === 'mcq_multiple' ? '✅' : assessment.assessment_type === 'mcq_single' ? '🔘' : '✍️'}
                                        </div>
                                        <button
                                            onClick={() => navigate(`/assessments/edit/${assessment.assessment_id}`)}
                                            className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
                                            title="Edit Assessment"
                                        >
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                                            </svg>
                                        </button>
                                    </div>

                                    {/* Title & Description */}
                                    <div className="mb-4">
                                        <h3 className="text-xl font-bold text-slate-900 line-clamp-1" title={assessment.title}>
                                            {assessment.title}
                                        </h3>
                                        <p className="text-slate-500 text-sm mt-1 line-clamp-2" title={assessment.description}>
                                            {assessment.description}
                                        </p>
                                    </div>

                                    {/* Meta Data List (Using your real backend data!) */}
                                    <div className="space-y-2.5 text-sm text-slate-600 mb-6 flex-1 bg-slate-50 p-4 rounded-lg border border-slate-100">
                                        <div className="flex justify-between items-center">
                                            <span className="text-slate-400 font-medium">Category</span>
                                            <span className="font-semibold capitalize">{assessment.category}</span>
                                        </div>
                                        <div className="flex justify-between items-center">
                                            <span className="text-slate-400 font-medium">Difficulty</span>
                                            <span className="font-semibold capitalize">{assessment.difficulty_level}</span>
                                        </div>

                                        <div className="flex justify-between items-center">
                                            <span className="text-slate-400 font-medium">Passing</span>
                                            <span className="font-semibold text-emerald-600">{Number(assessment.passing_percentage)}%</span>
                                        </div>
                                        <div className="flex justify-between items-center">
                                            <span className="text-slate-400 font-medium">Questions</span>
                                            <span className="font-semibold">{assessment.question_count}</span>
                                        </div>
                                    </div>

                                    {/* Action Button */}
                                    <button className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors" onClick={()=>navigate(`/assessments/${assessment.assessment_id}/take`)}>
                                        Start Assessment
                                    </button>

                                </div>
                            ))
                        ) : (
                            <div className="col-span-full py-12 text-center text-slate-500 bg-white rounded-xl border border-slate-200">
                                No assessments found for this type.
                            </div>
                        )}
                    </div>
                </>
            )}
        

        {/**My Result Tab */}
        {activeTab === 'results' && (
            <div>
            <AssessmentResults/>
            </div>
        )}

        {/**Analytics Tab */}
        {activeTab === 'analytics' && (
            <div>
            <AssessmentAnalytics/>
            </div>
        )}
    </div>
    );
}

export default Assessment;