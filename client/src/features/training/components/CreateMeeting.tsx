import React, { useState, useEffect } from 'react'; 
import { useNavigate, useLocation } from 'react-router-dom'; 
import { createMeeting } from '../api';
import { usePlatformAuth } from '../hooks/usePlatformAuth'; 
import axios from 'axios';
import { CreateMeetingPayload } from '../types';

const departmentList = [
    "Navigation",
    "Deck",
    "Engine",
    "Galley",
    "Shore",
    "Others",
];

const CreateMeeting = () => {
    const navigate = useNavigate();
    const location = useLocation(); 
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        department: '',
        courseTitle: '',
        scheduledAt: '',
        durationMinutes: 60,
        priority: 'medium',
        meetingType: 'briefing',
        platform: 'google',
        meetingLink: '',
        sendInvitations: true,
    });

    const [attendees, setAttendees] = useState<string[]>(['']);
    const [generatedLink, setGeneratedLink] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const { isConnected, isChecking, handleConnect } = usePlatformAuth(formData.platform);

    // --- 2. AUTO-POPULATE DATE EFFECT ---
    useEffect(() => {
        // Check if we arrived here by clicking a date on the calendar
        if (location.state && location.state.prefilledDate) {
            const selectedDate = new Date(location.state.prefilledDate);
            
            // Adjust for local timezone so the datetime-local input shows the correct local time
            const tzOffset = selectedDate.getTimezoneOffset() * 60000;
            const localISOTime = new Date(selectedDate.getTime() - tzOffset).toISOString().slice(0, 16);
            
            // Update the form data with the prefilled date
            setFormData(prev => ({
                ...prev,
                scheduledAt: localISOTime
            }));
        }
    }, [location.state]);

    const addAttendee = () => {
        setAttendees([...attendees, '']);
    }

    const removeAttendee = (index: number) => {
        const newAttendee = attendees.filter((_, i) => i !== index);
        setAttendees(newAttendee);
    }

    const handleAttendeeChange = (index: number, value: string) => {
        const newAttendee = [...attendees];
        newAttendee[index] = value;
        setAttendees(newAttendee);
    }

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        const checked = (e.target as HTMLInputElement).checked;
        setFormData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        
        try {
            const validAttendees = attendees.filter(email => email.trim() !== '');

            const userRole = localStorage.getItem('role'); 
            const companyId = localStorage.getItem('company_id');

            const payload: CreateMeetingPayload = {
                title: formData.title,
                department: formData.department,
                scheduled_at: new Date(formData.scheduledAt).toISOString(),
                duration_minutes: Number(formData.durationMinutes),
                priority: formData.priority,
                meeting_type: formData.meetingType,
                platform: formData.platform,
                send_invitations: formData.sendInvitations,
                attendees: validAttendees,
                ...(formData.description && { description: formData.description }),
                ...(formData.courseTitle && { course_title: formData.courseTitle }),
            };

            if (userRole === 'superadmin' && companyId) {
                payload.company_id = companyId;
            }

            console.log("SENDING THIS TO BACKEND:", JSON.stringify(payload, null, 2));

            const response = await createMeeting(payload);

            const newLink = response.meeting?.meeting_link || response.meeting?.provider_join_url;
            
            if (newLink) {
                setGeneratedLink(newLink);
            } else {
                alert("Meeting created successfully");
                navigate('/training');
            }
        } catch (error: unknown) {
            console.error(error);
            
            if (axios.isAxiosError(error)) {
                if (error.response?.data?.detail === 'Google not connected') {
                    alert("⚠️ Your Google Calendar is not connected! Please connect it before generating Meet links.");
                } else {
                    alert("Failed to create meeting. Please check console.");
                }
            } else {
                alert("An unexpected error occurred. Please check console.");
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    // --- SUCCESS SCREEN ---
    if (generatedLink) {
        return (
            <div className="min-h-screen bg-slate-50 p-6 flex items-center justify-center">
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8 max-w-md w-full text-center space-y-4">
                    <div className="text-5xl mb-4">🎉</div>
                    <h2 className="text-2xl font-bold text-slate-900">Meeting Created!</h2>
                    <p className="text-slate-600 text-sm">Your meeting has been scheduled and invitations have been sent.</p>
                    <div className="bg-blue-50 border border-blue-100 p-4 rounded-lg mt-4 text-left">
                        <label className="block text-xs font-semibold text-blue-800 uppercase mb-1">Meeting Link</label>
                        <a href={generatedLink} target="_blank" rel="noreferrer" className="text-blue-600 font-medium break-all hover:underline">
                            {generatedLink}
                        </a>
                    </div>
                    <button onClick={() => navigate('/training')} className="mt-6 w-full bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg font-semibold transition-colors">
                        Return to Dashboard
                    </button>
                </div>
            </div>
        );
    }

    // --- MAIN FORM ---
    return (
        <div className="min-h-screen bg-slate-50 p-6 md:p-8">
            <div className="max-w-3xl mx-auto">
                <div className="flex items-center justify-between mb-6">
                    <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                        <span>📅</span>Create New Meeting
                    </h1>
                    <button onClick={() => navigate(-1)} className="px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors">
                        Cancel
                    </button>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 md:p-8">
                    <form onSubmit={handleSubmit} className="space-y-5">
                        
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Meeting Title</label>
                            <input type='text' name='title' placeholder='Meeting Title' value={formData.title} onChange={handleInputChange} className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none transition-all text-sm" required />
                        </div>
                        
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Meeting Description</label>
                            <textarea name='description' placeholder='Meeting Description/Agenda' value={formData.description} onChange={handleInputChange} rows={3} className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none transition-all resize-y text-sm" />
                        </div>
                        
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Select Department</label>
                            <select name='department' value={formData.department} onChange={handleInputChange} className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none bg-white text-sm" required>
                                <option value="" disabled>Select Department</option>
                                {departmentList.map((dpt, index) => (
                                    <option key={index} value={dpt.toLowerCase()}>{dpt}</option>
                                ))}
                            </select>
                        </div>
                        
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Select Course Title (Optional)</label>
                            <select name='courseTitle' value={formData.courseTitle} onChange={handleInputChange} className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none bg-white text-sm">
                                <option value="">Select Course Title (Optional)</option>
                                <option value="Dual Fuel Training">Dual Fuel Training</option>
                                <option value="Ship Board Operation Series">Ship Board Operation Series</option>
                                <option value="Ship Safety Series">Ship Safety Series</option>
                                <option value="Personal Safety Series">Personal Safety Series</option>
                                <option value="Environmental Protection Series">Environmental Protection Series</option>
                                <option value="ISMS Series">ISMS Series</option>
                            </select>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Date & Time</label>
                                {/* Form input uses formData.scheduledAt normally */}
                                <input type='datetime-local' name='scheduledAt' value={formData.scheduledAt} onChange={handleInputChange} className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none text-slate-700 text-sm" required />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Duration (Minutes)</label>
                                <input type='number' name='durationMinutes' value={formData.durationMinutes} onChange={handleInputChange} min="15" step="15" className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none text-slate-700 text-sm" required />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Priority</label>
                                <select name='priority' value={formData.priority} onChange={handleInputChange} className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none bg-white text-sm">
                                    <option value="high">High Priority</option>
                                    <option value="medium">Medium Priority</option>
                                    <option value="low">Low Priority</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Meeting Type</label>
                                <select name='meetingType' value={formData.meetingType} onChange={handleInputChange} className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none bg-white text-sm" required>
                                    <option value="Briefing">💬 Briefing</option>
                                    <option value="Debriefing">📝 Debriefing</option>
                                    <option value="Safety">⚠️ Safety Meeting</option>
                                    <option value="Planning">📋 Planning Meeting</option>
                                    <option value="Review">🔍 Review Meeting</option>
                                    <option value="Training">🎯 Training Session</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Platform</label>
                                <select name='platform' value={formData.platform} onChange={handleInputChange} className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none bg-white text-sm" required>
                                    <option value="google">🎥 Google Meet</option>
                                </select>
                            </div>
                        </div>

                        <div className="space-y-3 pt-2">
                            <label className="block text-sm font-semibold text-slate-700">Attendees</label>
                            <div className="space-y-2">
                                {attendees.map((email, index)=>(
                                    <div key={index} className="flex items-center gap-2">
                                        <input type='email' placeholder='Email' value={email} onChange={(e)=>handleAttendeeChange(index, e.target.value)} className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none text-sm" />
                                        {attendees.length>1 && (
                                            <button type='button' onClick={()=>removeAttendee(index)} title='Remove Attendee' className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors shrink-0">
                                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                                            </button>
                                        )}
                                    </div>
                                ))}
                                <button type='button' onClick={addAttendee} className="text-blue-600 text-sm font-medium flex items-center gap-1 hover:text-blue-800 transition-colors mt-2">
                                    + Add another attendee
                                </button>
                            </div>
                        </div>

                        <div className="flex items-center gap-2 pt-2">
                            <input type='checkbox' id="sendInvitations" name='sendInvitations' checked={formData.sendInvitations} onChange={handleInputChange} className="w-4 h-4 text-blue-600 rounded border-gray-300 cursor-pointer focus:ring-blue-500" />
                            <label htmlFor='sendInvitations' className="text-sm font-medium text-slate-900 cursor-pointer select-none">Send Meeting Invitation</label>
                        </div>

                        <div className="pt-4 border-t border-slate-100 mt-6">
                            {!isConnected && !isChecking ? (
                                <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 flex items-center justify-between">
                                    <div>
                                        <h4 className="text-amber-800 font-semibold text-sm capitalize">{formData.platform} Not Connected</h4>
                                        <p className="text-amber-700 text-xs mt-0.5">You must authorize {formData.platform} to generate Meet links.</p>
                                    </div>
                                    <button 
                                        type="button" 
                                        onClick={handleConnect}
                                        className="bg-white border border-amber-300 text-amber-800 hover:bg-amber-100 px-4 py-2 rounded-lg font-semibold transition-colors text-sm shadow-sm capitalize"
                                    >
                                        Connect {formData.platform}
                                    </button>
                                </div>
                            ) : (
                                <button 
                                    type='submit' 
                                    disabled={isSubmitting || isChecking} 
                                    className="bg-blue-600 hover:bg-blue-700 disabled:opacity-70 text-white px-6 py-2.5 rounded-lg font-semibold shadow-sm transition-all flex items-center gap-2 text-sm"
                                >
                                    {isChecking ? "Checking connection..." : isSubmitting ? "Generating..." : "📅 Create Meeting"}
                                </button>
                            )}
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}

export default CreateMeeting;