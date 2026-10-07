import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCertificateOptions, issueCertificate } from './api'; 

interface DropdownOption {
    id: string;
    title: string;
    type: string;
}


const IssueCertificate = () => {
    const navigate = useNavigate();

    // 1. Form state mapped perfectly to your POST payload requirements
    const [formData, setFormData] = useState({
        type: 'course', // Default module type
        course_id: '',
        certificate_name: '',
        certificate_description: '',
        notes: '',
        issuing_authority: '',
    });

    // 2. State to hold the API response arrays
    const [dropdownOptions, setDropdownOptions] = useState({
        courses: [],
        // trainings: [],
        // assessments: []
    });

    // UI Feedback states
    const [isLoadingOptions, setIsLoadingOptions] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

    // 3. Fetch the real options when the component mounts
    useEffect(() => {
        const fetchOptions = async () => {
            try {
                setIsLoadingOptions(true);
                const data = await getCertificateOptions();
                
                // Store the arrays in state
                setDropdownOptions({
                    courses: data.courses || [],
                    // trainings: data.trainings || [],
                    // assessments: data.assessments || []
                });
            } catch (error) {
                console.error("Error fetching options:", error);
                setMessage({ text: "Failed to load courses. Please refresh the page.", type: 'error' });
            } finally {
                setIsLoadingOptions(false);
            }
        };
        fetchOptions();
    }, []);

    // Handle input changes
    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        
        // If the user changes Module Type (e.g., Course -> Training), clear the previously selected ID
        if (name === 'type') {
            setFormData(prev => ({ ...prev, [name]: value, course_id: '' }));
        } else {
            setFormData(prev => ({ ...prev, [name]: value }));
        }
    };

    // 4. Handle form submission to your POST api
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault(); 
        setIsSubmitting(true);
        setMessage(null);
        
        try {
            await issueCertificate(formData);
            
            setMessage({ 
                text: "Success! The certificate template has been linked and issued.", 
                type: 'success' 
            });
            
            // Clear the form after success
            setFormData({
                type: 'course',
                course_id: '',
                certificate_name: '',
                certificate_description: '',
                notes: '',
                issuing_authority: '',
            });
        } catch (error) {
            const err = error as { message?: string };
            
            setMessage({ 
                text: err.message || "Failed to issue certificate. Please try again.", 
                type: 'error' 
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    // Determine which array to show in the dropdown based on selected 'type'
    // This dynamically grabs 'courses', 'trainings', or 'assessments'
    const currentListToDisplay = dropdownOptions[`${formData.type}s` as keyof typeof dropdownOptions] || [];

    return (
        <div className="min-h-screen bg-slate-50 p-6 md:p-10 font-sans flex flex-col items-center">
            
            {/* Back Button Wrapper */}
            <div className="w-full max-w-2xl mt-4 mb-4">
                <button 
                    onClick={() => navigate(-1)} 
                    className="flex items-center gap-2 text-slate-500 hover:text-slate-800 font-semibold transition-colors"
                >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                    </svg>
                    Back to Certificates
                </button>
            </div>

            {/* Main Form Card */}
            <div className="w-full max-w-2xl bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                
                {/* Header */}
                <div className="bg-slate-900 px-8 py-6 text-white">
                    <h2 className="text-2xl font-bold">Issue Certificate</h2>
                    <p className="text-slate-400 text-sm mt-1">Issue the certificate for it to be available to the users</p>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="p-8 space-y-6">
                    
                    {/* Status Message */}
                    {message && (
                        <div className={`p-4 rounded-lg text-sm font-bold ${message.type === 'success' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
                            {message.text}
                        </div>
                    )}

                    {/* Certificate Name */}
                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">Certificate Name *</label>
                        <input 
                            type="text" 
                            name="certificate_name" 
                            placeholder="e.g. Master Mariner Cert" 
                            value={formData.certificate_name} 
                            onChange={handleChange}
                            className="w-full bg-slate-50 border border-slate-300 text-slate-900 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            required
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Module Type Selector */}
                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-2">Module Type *</label>
                            <select 
                                name="type" 
                                value={formData.type} 
                                onChange={handleChange} 
                                className="w-full bg-slate-50 border border-slate-300 text-slate-900 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                            >
                                <option value="course">Course</option>
                                <option value="training">Training</option>
                                <option value="assessment">Assessment</option>
                            </select>
                        </div>

                        {/* Dynamic Course/Training Dropdown */}
                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-2">
                                Link to {formData.type.charAt(0).toUpperCase() + formData.type.slice(1)} *
                            </label>
                            <select 
                                name="course_id" 
                                value={formData.course_id} 
                                onChange={handleChange} 
                                disabled={isLoadingOptions}
                                className="w-full bg-slate-50 border border-slate-300 text-slate-900 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer disabled:opacity-50"
                                required
                            >
                                <option value="" disabled>
                                    {isLoadingOptions ? "Loading options..." : "Select an option..."}
                                </option>
                                {currentListToDisplay.map((item: DropdownOption) => (
                                    <option key={item.id} value={item.id}>
                                        {item.title}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Description */}
                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">Description</label>
                        <input 
                            type="text" 
                            name="certificate_description" 
                            placeholder="Enter the description" 
                            value={formData.certificate_description}
                            onChange={handleChange}
                            className="w-full bg-slate-50 border border-slate-300 text-slate-900 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    {/* Notes */}
                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">Notes</label>
                        <input 
                            type="text" 
                            name="notes" 
                            placeholder="e.g. Valid for 3 months from issue date." 
                            value={formData.notes}
                            onChange={handleChange}
                            className="w-full bg-slate-50 border border-slate-300 text-slate-900 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    {/* Issue Authority */}
                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">Issuing Authority</label>
                        <input 
                            type="text" 
                            name="issuing_authority" 
                            placeholder="Enter the Issue Authority" 
                            value={formData.issuing_authority}
                            onChange={handleChange} 
                            className="w-full bg-slate-50 border border-slate-300 text-slate-900 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    <div className="h-px bg-slate-200 my-6"></div>

                    {/* Submit Button */}
                    <div className="flex justify-end">
                        <button 
                            type="submit"
                            disabled={isSubmitting || isLoadingOptions}
                            className="px-6 py-2.5 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-500 transition-colors shadow-sm disabled:opacity-50"
                        >
                            {isSubmitting ? "Saving..." : "Save Certificate"}
                        </button>
                    </div>

                </form>
            </div>
        </div>
    );
}

export default IssueCertificate;