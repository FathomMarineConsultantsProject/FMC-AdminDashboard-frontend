import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
interface AssessmentItem {
  id: number;
  title: string;
  description: string;
  timeLimit: number; // in minutes
  passingScore: string;
  assignedTo: string;
  category: string;
  type: 'single' | 'multiple' | 'subjective';
}

const dummyAssessments: AssessmentItem[] = [
  {
    id: 2,
    title: 'hj',
    description: 'Assessment on MCQ - MCQ',
    timeLimit: 30,
    passingScore: '60%',
    assignedTo: 'A',
    category: 'MCQ',
    type: 'multiple'
  },
  {
    id: 1,
    title: 'asd',
    description: 'Assessment on Single Choice - Basic',
    timeLimit: 20,
    passingScore: '40%',
    assignedTo: 'all',
    category: 'Safety',
    type: 'single'
  },
  {
    id: 3,
    title: 'Engine Check',
    description: 'Written descriptive answers required',
    timeLimit: 60,
    passingScore: '75%',
    assignedTo: 'Engineers',
    category: 'Technical',
    type: 'subjective'
  }
];

const Assessment = () => {

  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('browse');
  const [activeFilter, setActiveFilter] = useState('all');
  
  // Filter logic
  const filteredAssessments = dummyAssessments.filter(assessment => {
    if (activeFilter === 'all') return true;
    return assessment.type === activeFilter;
  });

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-10 font-sans text-slate-800">
      
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Assessments</h1>
          <p className="text-lg text-slate-500 mt-2">Comprehensive evaluation system with multiple assessment types</p>
        </div>
        <button className="px-6 py-2.5 bg-blue-600 text-white font-medium rounded-lg shadow-sm hover:bg-blue-700 transition-colors shrink-0"
          onClick={()=>navigate('/assessments/create')}>
          + New Assessment
        </button>
      </div>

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

      {/* Filter Section */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 mb-8">
        <h3 className="text-lg font-bold text-slate-900 mb-4">Assessment Types</h3>
        <div className="flex flex-wrap gap-4">
          
          <button 
            onClick={() => setActiveFilter('all')}
            className={`flex items-center gap-2 px-5 py-3 rounded-xl border font-medium transition-colors ${
              activeFilter === 'all' ? 'bg-blue-600 text-white border-blue-600' : 'bg-slate-50 text-slate-600 border-slate-100 hover:bg-slate-100'
            }`}
          >
            📄 All Types
          </button>
          
          <button 
            onClick={() => setActiveFilter('single')}
            className={`flex items-center gap-2 px-5 py-3 rounded-xl border font-medium transition-colors ${
              activeFilter === 'single' ? 'bg-blue-600 text-white border-blue-600' : 'bg-slate-50 text-slate-600 border-slate-100 hover:bg-slate-100'
            }`}
          >
            🔘 Single Choice
          </button>

          <button 
            onClick={() => setActiveFilter('multiple')}
            className={`flex items-center gap-2 px-5 py-3 rounded-xl border font-medium transition-colors ${
              activeFilter === 'multiple' ? 'bg-blue-600 text-white border-blue-600' : 'bg-slate-50 text-slate-600 border-slate-100 hover:bg-slate-100'
            }`}
          >
            ✅ Multiple Choice
          </button>

          <button 
            onClick={() => setActiveFilter('subjective')}
            className={`flex items-center gap-2 px-5 py-3 rounded-xl border font-medium transition-colors ${
              activeFilter === 'subjective' ? 'bg-blue-600 text-white border-blue-600' : 'bg-slate-50 text-slate-600 border-slate-100 hover:bg-slate-100'
            }`}
          >
            ✍️ Subjective
          </button>

        </div>
      </div>

      {/* Assessment Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredAssessments.length > 0 ? (
          filteredAssessments.map((assessment) => (
            <div key={assessment.id} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col hover:shadow-md transition-shadow">
              
              {/* Type Icon */}
              <div className="w-10 h-10 rounded bg-emerald-100 text-emerald-600 flex items-center justify-center text-xl mb-4">
                 {assessment.type === 'multiple' ? '✅' : assessment.type === 'single' ? '🔘' : '✍️'}
              </div>

              {/* Title & Description */}
              <div className="mb-4">
                <div className="flex items-baseline gap-1">
                  <span className="text-slate-400 font-bold">#{assessment.id}</span>
                  <h3 className="text-xl font-bold text-slate-900">{assessment.title}</h3>
                </div>
                <p className="text-slate-500 text-sm mt-1">{assessment.description}</p>
              </div>

              {/* Meta Data List */}
              <div className="space-y-2.5 text-sm text-slate-600 mb-6 flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-slate-400">⏱️</span> {assessment.timeLimit} mins
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-slate-400">✅</span> {assessment.passingScore} to pass
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-slate-400">👤</span> {assessment.assignedTo}
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-slate-400">📁</span> {assessment.category}
                </div>
              </div>

              {/* Action Button */}
              <button className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors">
                View Assessment
              </button>

            </div>
          ))
        ) : (
          <div className="col-span-full py-12 text-center text-slate-500 bg-white rounded-xl border border-slate-200">
            No assessments found for this type.
          </div>
        )}
      </div>

    </div>
  )
}

export default Assessment;