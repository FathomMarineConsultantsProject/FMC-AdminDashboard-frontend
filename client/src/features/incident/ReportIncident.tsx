import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const ReportIncident = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        title: '',
        type: '',
        severity: '',
        priority: '',
        location: '',
        dateOccured: '',
        description: '',
        immediateAction: '',
        rootCause: '',
        lessonLearned: '',
        correctiveActions: '',
        preventiveActions: '',
    });

    return (
        <div className="max-w-4xl mx-auto w-full pb-12 font-sans text-slate-900">
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-950">Create Incident Report</h1>
                    <p className="text-sm text-slate-500 font-medium mt-1">
                        Fill out the details of the incident. This can later be converted into a training program.
                    </p>
                </div>
                <button 
                    onClick={() => navigate(-1)} // Added basic back navigation
                    className="px-4 py-2 text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg font-bold transition-colors shadow-sm"
                >
                    ← Back
                </button>
            </div>

            {/* Form Card */}
            <form className="bg-white p-8 rounded-xl shadow-sm border border-slate-200">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    
                    {/* Title (Full Width) */}
                    <div className="col-span-1 md:col-span-2">
                        <label className="block text-sm font-bold text-slate-700 mb-2">Incident Title</label>
                        <input 
                            type="text" 
                            placeholder="Brief description of the Incident"
                            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                        />
                    </div>

                    {/* Type */}
                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">Incident Type</label>
                        <select className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all appearance-none">
                            <option>Select Incident Type</option>
                            <option>Equipment Failure</option>
                            <option>Near Miss</option>
                            <option>Injury</option>
                            <option>Environment</option>
                            <option>Security</option>
                            <option>Fire</option>
                            <option>Collision</option>
                            <option>Grounding</option>
                        </select>
                    </div>

                    {/* Severity */}
                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">Severity</label>
                        <select className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all appearance-none">
                            <option>Select Severity Level</option>
                            <option>Low</option>
                            <option>Medium</option>
                            <option>High</option>
                            <option>Critical</option>
                        </select>
                    </div>

                    {/* Priority */}
                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">Priority</label>
                        <select className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all appearance-none">
                            <option>Select Priority</option>
                            <option>Low</option>
                            <option>Medium</option>
                            <option>High</option>
                        </select>
                    </div>

                    {/* Location */}
                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">Location</label>
                        <select className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all appearance-none">
                            <option>Select Location</option>
                            <option>Cargo Hold</option>
                            <option>Engine Room</option>
                            <option>Accommodation</option>
                            <option>Deck</option>
                        </select>
                    </div>

                    {/* Date */}
                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">Date Occurred</label>
                        <input 
                            type="date"
                            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-slate-600"
                        />
                    </div>

                    {/* Spacer for grid alignment */}
                    <div className="hidden md:block"></div>

                    {/* Divider */}
                    <div className="col-span-1 md:col-span-2 my-4 border-t border-slate-200"></div>

                    {/* Incident Description (Full Width) */}
                    <div className="col-span-1 md:col-span-2">
                        <label className="block text-sm font-bold text-slate-700 mb-2">Incident Description</label>
                        <textarea 
                            rows={3}
                            placeholder="Detailed description of what happened..."
                            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all resize-none"
                        ></textarea>
                    </div>

                    {/* Immediate Actions (Full Width) */}
                    <div className="col-span-1 md:col-span-2">
                        <label className="block text-sm font-bold text-slate-700 mb-2">Immediate Actions Taken</label>
                        <textarea 
                            rows={2}
                            placeholder="What immediate actions were taken to address the incident?"
                            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all resize-none"
                        ></textarea>
                    </div>

                    {/* Root Cause (Full Width) */}
                    <div className="col-span-1 md:col-span-2">
                        <label className="block text-sm font-bold text-slate-700 mb-2">Root Cause</label>
                        <textarea 
                            rows={2}
                            placeholder="Analysis of the root cause..."
                            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all resize-none"
                        ></textarea>
                    </div>

                    {/* Lesson Learned (Full Width) */}
                    <div className="col-span-1 md:col-span-2">
                        <label className="block text-sm font-bold text-slate-700 mb-2">Lesson Learned</label>
                        <textarea 
                            rows={2}
                            placeholder="Key lessons learned from this incident..."
                            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all resize-none"
                        ></textarea>
                    </div>

                    {/* Corrective Actions (Half Width) */}
                    <div className="col-span-1 md:col-span-2">
                        <label className="block text-sm font-bold text-slate-700 mb-2">Corrective Actions</label>
                        <textarea 
                            rows={2}
                            placeholder="Actions taken to correct the issue..."
                            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all resize-none"
                        ></textarea>
                    </div>

                    {/* Preventive Actions (Half Width) */}
                    <div className="col-span-1 md:col-span-2">
                        <label className="block text-sm font-bold text-slate-700 mb-2">Preventive Actions</label>
                        <textarea 
                            rows={2}
                            placeholder="Actions to prevent similar incidents..."
                            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all resize-none"
                        ></textarea>
                    </div>

                </div>

                {/* Submit Button */}
                <div className="mt-8 flex justify-end">
                    <button 
                        type="submit"
                        className="w-full sm:w-auto px-8 py-3 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 transition-colors shadow-sm"
                    >
                        Submit Incident Report
                    </button>
                </div>
            </form>
        </div>
    );
};

export default ReportIncident;