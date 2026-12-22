import { useNavigate, useSearchParams } from "react-router-dom";
import CreateCourseForm from "./CreateCourseForm";

const CreateTraining = () => {
    const navigate = useNavigate();

    const [searchParams] = useSearchParams();

    const incidentId = searchParams.get("incidentId");

    return (
        <div className="min-h-screen bg-slate-50 p-6 md:p-8">

            <div className="max-w-3xl mx-auto">

                {/* Header */}

                <div className="flex items-center justify-between mb-6">

                    <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                        📚 Create Training Content
                    </h1>

                    <button
                        type="button"
                        onClick={() => navigate(-1)}
                        className="px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors"
                    >
                        ← Back
                    </button>

                </div>

                <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">

                    {/* Course heading */}

                    <div className="flex border-b border-slate-200 px-6 pt-2">

                        <div className="px-4 py-3 text-sm font-semibold border-b-2 border-blue-600 text-blue-600">
                            Create Course
                        </div>

                    </div>

                    <div className="p-6 md:p-8">

                        <CreateCourseForm
                            key={incidentId ?? "normal-course"}
                            incidentId={incidentId}
                        />

                    </div>

                </div>

            </div>

        </div>
    );
};

export default CreateTraining;