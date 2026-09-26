import { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAllAssessment, getAssignedAssessments,deleteAssessment } from '../features/assessments/api'; 
import { AssessmentSummary } from '../features/assessments/types';
import AssessmentResults from '../features/assessments/AssessmentResults';
import AssessmentAnalytics from '../features/assessments/AssessmentAnalytics';
import { ConfirmDeleteModal } from '@/components/layout/ConfirmDeleteModal';
// Import the Assign Modal
import AssignAssessmentModal from '@/features/assessments/AssignAssessmentModal';

const Assessment = () => {
    const navigate = useNavigate();

    // --- State ---
    const [activeTab, setActiveTab] = useState('browse');
    const [activeFilter, setActiveFilter] = useState('all');

    const [assessmentList, setAssessmentList] = useState<AssessmentSummary[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

    const [deleteModalData, setDeleteModalData] = useState<{
        isOpen: boolean;
        assessmentId: string | null;
        assessmentName: string;
    }>({
        isOpen: false,
        assessmentId: null,
        assessmentName: '',
    });

    const [isDeleting, setIsDeleting] = useState(false);
    // --- Modal State ---
    const [assignModalData, setAssignModalData] = useState<{ isOpen: boolean; assessmentId: string | null }>({
        isOpen: false,
        assessmentId: null,
    });

    // Check Role (Only allow Superadmins(1) and Admins(2) to assign and view all)
    const canAssign = useMemo(() => {
        const role = localStorage.getItem('role');
        return role === 'super_admin' || role === 'superadmin' || role === 'admin' || role === '1' || role === '2';
    }, []);

    // --- Fetch API Data ---
    useEffect(() => {
        const fetchAssessments = async () => {
            setIsLoading(true);
            try {
                // FETCH LOGIC BASED ON ROLE
                let assessments;
                if (canAssign) {
                    assessments = await getAllAssessment(); // Admins see everything
                } else {
                    assessments = await getAssignedAssessments(); // Users see only assigned
                }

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
    }, [canAssign]); // <-- Added canAssign to dependency array

    const handleDeleteAssessment = async () => {
        if (!deleteModalData.assessmentId) return;

        setIsDeleting(true);

        try {
            await deleteAssessment(deleteModalData.assessmentId);

            setAssessmentList(prev =>
                prev.filter(
                    assessment =>
                        assessment.assessment_id !== deleteModalData.assessmentId
                )
            );

            setMessage({
                text: 'Assessment deleted successfully.',
                type: 'success',
            });

            setDeleteModalData({
                isOpen: false,
                assessmentId: null,
                assessmentName: '',
            });
        } catch (error) {
            console.error(error);

            setMessage({
                text:
                    error instanceof Error
                        ? error.message
                        : 'Failed to delete assessment.',
                type: 'error',
            });
        } finally {
            setIsDeleting(false);
        }
    };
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
                    <p className="text-lg text-slate-500 mt-2">
                        {canAssign ? "Comprehensive evaluation system with multiple assessment types" : "View and complete your required training modules"}
                    </p>
                </div>
                {canAssign && (
                    <button
                        className="px-6 py-2.5 bg-blue-600 text-white font-medium rounded-lg shadow-sm hover:bg-blue-700 transition-colors shrink-0"
                        onClick={() => navigate('/assessments/create')}
                    >
                        + New Assessment
                    </button>
                )}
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
                    {/* Dynamic Tab Name based on Role */}
                    {canAssign ? 'Browse Assessments' : 'My Assignments'}
                    {activeTab === 'browse' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-blue-600"></div>}
                </button>
                <button
                    onClick={() => setActiveTab('results')}
                    className={`pb-3 font-medium transition-colors relative ${activeTab === 'results' ? 'text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}
                >
                    My Results
                    {activeTab === 'results' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-blue-600"></div>}
                </button>
                {/* Only show Analytics tab for Admins/Superadmins */}
                {canAssign && (
                    <button
                        onClick={() => setActiveTab('analytics')}
                        className={`pb-3 font-medium transition-colors relative ${activeTab === 'analytics' ? 'text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                        Analytics
                        {activeTab === 'analytics' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-blue-600"></div>}
                    </button>
                )}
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

                            filteredAssessments.map((assessment: any) => (
                                <div key={assessment.assessment_id} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col hover:shadow-md transition-shadow">

                                    {/* Type Icon & Action Buttons */}
                                    <div className="flex justify-between items-start mb-4">
                                        <div className="w-10 h-10 rounded bg-blue-50 text-blue-600 flex items-center justify-center text-xl">
                                            {assessment.assessment_type === 'mcq_multiple' ? '✅' : assessment.assessment_type === 'mcq_single' ? '🔘' : '✍️'}
                                        </div>

                                        {/* BUTTON GROUP (Assign & Edit) - ONLY VISIBLE TO ADMINS */}
                                        <div className="flex items-center gap-1">
                                            {canAssign && (
                                                <button
                                                    onClick={() => setAssignModalData({ isOpen: true, assessmentId: String(assessment.assessment_id) })}
                                                    className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-md transition-colors flex items-center gap-1 text-sm font-semibold"
                                                    title="Assign Assessment"
                                                >
                                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                                                    </svg>
                                                    Assign
                                                </button>
                                            )}

                                            {canAssign && (
                                                <button
                                                    onClick={() => navigate(`/assessments/edit/${assessment.assessment_id}`)}
                                                    className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
                                                    title="Edit Assessment"
                                                >
                                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                                                    </svg>
                                                </button>
                                            )}
                                            {canAssign && (
                                                <button
                                                    onClick={() =>
                                                        setDeleteModalData({
                                                            isOpen: true,
                                                            assessmentId: String(assessment.assessment_id),
                                                            assessmentName: assessment.title,
                                                        })
                                                    }
                                                    className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
                                                    title="Delete Assessment"
                                                >
                                                    <svg
                                                        className="w-5 h-5"
                                                        fill="none"
                                                        stroke="currentColor"
                                                        viewBox="0 0 24 24"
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

                                    {/* Meta Data List */}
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

                                        {/* Display Due Date if it exists (for Assigned users) */}
                                        {!canAssign && assessment.due_date && (
                                            <div className="flex justify-between items-center pt-2 border-t border-slate-200 mt-2">
                                                <span className="text-slate-500 font-bold">Due Date</span>
                                                <span className="font-bold text-red-500">
                                                    {new Date(assessment.due_date).toLocaleDateString()}
                                                </span>
                                            </div>
                                        )}
                                    </div>

                                    {/* Action Button */}
                                    {assessment.linked_course_id && !assessment.can_take && <p className="text-sm text-slate-600 mb-2">Complete the linked training to take this assessment.</p>}
                                    <button
                                        className={`w-full py-2.5 font-medium rounded-lg transition-colors ${(assessment.linked_course_id ? !assessment.can_take || (assessment.attempt_count || 0) >= (assessment.max_attempts || 1) : assessment.is_completed)
                                            ? 'bg-emerald-100 text-emerald-700 cursor-not-allowed'
                                            : 'bg-blue-600 hover:bg-blue-700 text-white'
                                            }`}
                                        onClick={() => navigate(`/assessments/${assessment.assessment_id}/take`)}
                                        disabled={assessment.linked_course_id ? !assessment.can_take || (assessment.attempt_count || 0) >= (assessment.max_attempts || 1) : assessment.is_completed}
                                    >
                                        {assessment.linked_course_id && !assessment.can_take ? 'Locked' : assessment.linked_course_id && (assessment.attempt_count || 0) >= (assessment.max_attempts || 1) ? 'Maximum Attempts Reached' : assessment.linked_course_id ? 'Take Assessment' : assessment.is_completed
                                            ? 'Completed ✓'
                                            : assessment.attempt_status === 'in_progress'
                                                ? 'Resume Assessment'
                                                : 'Start Assessment'}
                                    </button>

                                </div>
                            ))
                        ) : (
                            <div className="col-span-full py-12 text-center text-slate-500 bg-white rounded-xl border border-slate-200">
                                {canAssign ? "No assessments found for this type." : "You have no assigned assessments at this time."}
                            </div>
                        )}
                    </div>
                </>
            )}

            {/**My Result Tab */}
            {activeTab === 'results' && (
                <div>
                    <AssessmentResults />
                </div>
            )}

            {/**Analytics Tab */}
            {activeTab === 'analytics' && canAssign && (
                <div>
                    <AssessmentAnalytics />
                </div>
            )}

            {/* ASSIGNMENT MODAL COMPONENT */}
            {assignModalData.isOpen && assignModalData.assessmentId && (
                <AssignAssessmentModal
                    assessmentId={assignModalData.assessmentId}
                    onClose={() => setAssignModalData({ isOpen: false, assessmentId: null })}
                />
            )}
            <ConfirmDeleteModal
                isOpen={deleteModalData.isOpen}
                onClose={() =>
                    setDeleteModalData({
                        isOpen: false,
                        assessmentId: null,
                        assessmentName: '',
                    })
                }
                onConfirm={handleDeleteAssessment}
                itemName={deleteModalData.assessmentName}
                isDeleting={isDeleting}
            />
        </div>
    );
}

export default Assessment;
