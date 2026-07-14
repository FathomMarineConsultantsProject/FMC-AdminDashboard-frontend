// src/features/training/pages/CreateTraining.tsx
import  { useState } from 'react';
import { useNavigate } from 'react-router-dom';
//import SingleTrainingForm from './SingleTrainingForm';
import CreateCourseForm from './CreateCourseForm';

const CreateTraining = () => {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState<'single' | 'course'>('course');

    return (
        <div className="min-h-screen bg-slate-50 p-6 md:p-8">
            <div className="max-w-3xl mx-auto">
                
                {/* Header & Back Button */}
                <div className="flex items-center justify-between mb-6">
                    <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                        📚 Create Training Content
                    </h1>
                    <button 
                        onClick={() => navigate(-1)}
                        className="px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors"
                    >
                        ← Back
                    </button>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                    
                    {/* Tabs */}
                    <div className="flex border-b border-slate-200 px-6 pt-2">
                        {/* <button
                            onClick={() => setActiveTab('single')}
                            className={`px-4 py-3 text-sm font-semibold transition-colors border-b-2 ${
                                activeTab === 'single' 
                                    ? 'border-blue-600 text-blue-600' 
                                    : 'border-transparent text-slate-500 hover:text-slate-700'
                            }`}
                        >
                            Single Training
                        </button> */}
                        <button
                            onClick={() => setActiveTab('course')}
                            className={`px-4 py-3 text-sm font-semibold transition-colors border-b-2 ${
                                activeTab === 'course' 
                                    ? 'border-blue-600 text-blue-600' 
                                    : 'border-transparent text-slate-500 hover:text-slate-700'
                            }`}
                        >
                            Create Course
                        </button>
                    </div>

                    <div className="p-6 md:p-8">
                        {/* Conditionally render the forms based on the active tab */}
                        {/* {activeTab === 'single' ? <SingleTrainingForm /> : <CreateCourseForm />} */}
                        <CreateCourseForm />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CreateTraining;