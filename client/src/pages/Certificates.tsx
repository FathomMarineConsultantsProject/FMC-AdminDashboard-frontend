import UserCertificates from '@/features/certificates/UserCertificates';
import React, { useState, useEffect } from 'react';
//import { useNavigate } from 'react-router-dom';
import { getCertificateOptions, generateUserCertificate } from '../features/certificates/api'; 

interface DropdownOption {
  id: string;
  title: string;
  type: string;
}

const Certificates = () => {
 // const navigate = useNavigate();

  // --- Modal & Form State ---
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);
  
  const [formData, setFormData] = useState({ type: 'course', id: '' });
  const [dropdownOptions, setDropdownOptions] = useState({ courses: [], trainings: [], assessments: [] });
  const [isLoadingOptions, setIsLoadingOptions] = useState(false);

  // Fetch dropdown options when the modal opens
  useEffect(() => {
    if (isModalOpen && dropdownOptions.courses.length === 0) {
      const fetchOptions = async () => {
        setIsLoadingOptions(true);
        try {
          const data = await getCertificateOptions();
          setDropdownOptions({
            courses: data.courses || [],
            trainings: data.trainings || [],
            assessments: data.assessments || []
          });
        } catch (error) {
          console.error("Failed to fetch options", error);
        } finally {
          setIsLoadingOptions(false);
        }
      };
      fetchOptions();
    }
  }, [isModalOpen, dropdownOptions]);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsGenerating(true);
    setMessage(null);

    try {
      await generateUserCertificate(formData.type, formData.id);
      setMessage({ text: "Success! Certificate generated.", type: 'success' });
      
      // Close modal after a short delay so they see the success message
      setTimeout(() => {
        setIsModalOpen(false);
        setMessage(null);
        setFormData({ type: 'course', id: '' });
        // NOTE: If you want the UserCertificates table to refresh automatically here, 
        // you would pass a refresh trigger down to the UserCertificates component.
      }, 1500);

    } catch (error) {
      const err = error as { message?: string };
      
      setMessage({ text: err.message || "Failed to generate.", type: 'error' });
    } finally {
      setIsGenerating(false);
    }
  };

  // Determine which list to show based on selected type
  const currentList = dropdownOptions[`${formData.type}s` as keyof typeof dropdownOptions] || [];

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-10 font-sans relative">
      
      {/* Header Section */}
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Certificate Management</h1>
          <h3 className="text-lg text-slate-500 mt-2">Manage your maritime training & courses certificates</h3>
        </div>
        
        {/* Buttons Group */}
        <div className="flex items-center gap-3 shrink-0">
          {/* NEW: Generate Certificate Button */}
          <button 
            onClick={() => setIsModalOpen(true)}
            className="px-6 py-2.5 bg-emerald-600 text-white font-bold rounded-lg shadow-sm hover:bg-emerald-500 transition-colors flex items-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Generate Certificate
          </button>

          {/* Issue Certificate Button */}
          {/**
          <button 
            onClick={() => navigate('/certificates/issue')}
            className="px-6 py-2.5 bg-blue-600 text-white font-bold rounded-lg shadow-sm hover:bg-blue-500 transition-colors flex items-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Issue Certificate
          </button>
             */}
        </div>
      </div>
      
      {/* Filter and Data Table */}
      <div className="bg-transparent">
        <UserCertificates/>
      </div>

      {/* --- GENERATE CERTIFICATE MODAL --- */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden">
            
            <div className="bg-slate-900 px-6 py-4 flex justify-between items-center text-white">
              <h3 className="font-bold text-lg">Generate Certificate</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white transition-colors">
                ✕
              </button>
            </div>

            <form onSubmit={handleGenerate} className="p-6 space-y-5">
              
              {message && (
                  <div className={`p-3 rounded-lg text-sm font-bold ${message.type === 'success' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
                      {message.text}
                  </div>
              )}

              {/* Type Select */}
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Module Type</label>
                <select 
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-emerald-500 cursor-pointer"
                  value={formData.type}
                  onChange={(e) => setFormData({ type: e.target.value, id: '' })}
                >
                  <option value="course">Course</option>
                  <option value="training">Training</option>
                  <option value="assessment">Assessment</option>
                </select>
              </div>

              {/* Module ID Select */}
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Select {formData.type}</label>
                <select 
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-emerald-500 disabled:opacity-50 cursor-pointer"
                  value={formData.id}
                  onChange={(e) => setFormData(prev => ({ ...prev, id: e.target.value }))}
                  required
                  disabled={isLoadingOptions}
                >
                  <option value="" disabled>
                    {isLoadingOptions ? "Loading..." : "Select an option..."}
                  </option>
                  {currentList.map((item: DropdownOption) => (
                    <option key={item.id} value={item.id}>{item.title}</option>
                  ))}
                </select>
              </div>

              <div className="pt-2">
                <button 
                  type="submit" 
                  disabled={isGenerating || !formData.id}
                  className="w-full py-3 bg-emerald-600 text-white font-bold rounded-lg hover:bg-emerald-500 disabled:opacity-50 transition-colors"
                >
                  {isGenerating ? "Generating..." : "Generate Now"}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}
      
    </div>
  )
}

export default Certificates;