import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom';


const CreateMeeting = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        department: '',
        courseTitle: '',
        dateTime: '',
        priority: 'Medium',
        meetingType: 'Briefing',
        meetingLink: '',
        sendInvitation: true,
    });

    const department = [
        "Navigation",
        "Deck",
        "Engine",
        "Galley",
        "Shore",
        "Others",
    ];

    const [attendees, setAttendees] = useState<string[]>(['']);

    //Add attendee
    const addAttendee = () => {
        setAttendees([...attendees, '']);
    }

    //Remove attendee
    const removeAttendee = (index: number) => {
        const newAttendee = attendees.filter((_, i) => i !== index);
        setAttendees(newAttendee);
    }

    //handle attendee
    const handleAttendeeChange = (index: number, value: string) => {
        const newAttendee = [...attendees];
        newAttendee[index] = value;
        setAttendees(newAttendee)
    }

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {

        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }))
    }

    const handleSubmit = async (e: React.FormEvent) => {

        e.preventDefault();

        //clean up email before sending
        const validAttendees = attendees.filter(email => email.trim() !== '');

        const payload = {
            ...formData, attendees: validAttendees
        };
        console.log("Submitting meeting payload", payload);
        navigate('/training');
    }

    return (
        <div className="min-h-screen bg-slate-50 p-6 md:p-8">
            <div className="max-w-3xl mx-auto">
                {/**Header */}
                <div className="flex items-center justify-between mb-6">
                    <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                        <span>📅</span>Create New Meeting
                    </h1>
                    <button
                        onClick={() => navigate(-1)}>
                        Cancel
                    </button>
                </div>
                {/**Form Card */}
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 md:p-8">
                    <form onSubmit={handleSubmit} className="space-y-5">
                        {/**Title */}
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Meeting Title</label>
                            <input
                                type='text'
                                name='title'
                                placeholder='Meeting Title'
                                value={formData.title}
                                onChange={handleInputChange}
                                className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-sm"
                                required
                            />
                        </div>
                        {/**Description */}
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                                Meeting Description
                            </label>
                            <textarea
                                name='description'
                                placeholder='Meeting Description'
                                value={formData.description}
                                onChange={handleInputChange}
                                rows={3}
                                className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all resize-y text-sm"
                                required
                            />
                        </div>
                        {/**Department */}
                        <div >
                            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Select Department</label>
                            <select
                                name='department'
                                value={formData.department}
                                onChange={handleInputChange}
                                className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none bg-white text-sm"
                                required
                            >
                                {department.map((dpt, index) => (
                                    <option
                                        key={index}
                                        value={dpt}>
                                        {dpt}
                                    </option>
                                ))}
                            </select>
                        </div>
                        {/**Course */}
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Course Title</label>
                            <input
                                type='text'
                                name='description'
                                placeholder='Meeting Description'
                                value={formData.description}
                                onChange={handleInputChange}
                                className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                                required
                            />
                        </div>
                        {/**date, priority and type */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                            {/**Date & Time */}
                            <div>
                                <label className="grid grid-cols-1 md:grid-cols-3 gap-5">Date & Time</label>
                                <input
                                    type='datetime-local'
                                    name='dateTime'
                                    value={formData.dateTime}
                                    onChange={handleInputChange}
                                    className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none text-slate-700 text-sm"
                                    required />
                            </div>

                            {/**Priority */}
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Priority</label>
                                <select
                                    name='priority'
                                    value={formData.priority}
                                    onChange={handleInputChange}
                                    className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none bg-white text-sm"
                                >
                                    <option value="High Priority">High Proirity</option>
                                    <option value="Medium Priority">Medium Proirity</option>
                                    <option value="Low Priority">Low Proirity</option>
                                </select>
                            </div>

                            {/**Meeting Type */}
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Meeting Type</label>
                                <select
                                    name='meetingType'
                                    value={formData.meetingType}
                                    onChange={handleInputChange}
                                    className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none bg-white text-sm"
                                    required
                                >
                                    <option value="Briefing">💬 Briefing</option>
                                    <option value="Debriefing">📝 Debriefing</option>
                                    <option value="Safety Meeting">⚠️ Safety Meeting</option>
                                    <option value="Planning Meeting">📋 Planning Meeting</option>
                                    <option value="Review Meeting">🔍 Review Meeting</option>
                                    <option value="Training Session">🎯 Training Session</option>
                                </select>
                            </div>
                        </div>
                        {/**Meeting Link */}
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Meeting Link</label>
                            <input
                                type="url"
                                name='meetingLink'
                                placeholder='Meeting Link (Zoom, Meet and Teams)'
                                value={formData.meetingLink}
                                onChange={handleInputChange}
                                className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none transition-all text-sm"
                            />
                        </div>
                        {/**Dynamic Attendees */}
                        <div className="space-y-3">
                            <label className="block text-sm font-semibold text-slate-700">Attendees</label>
                            <div className="space-y-2">
                                {attendees.map((email, index)=>(
                                    <div key={index} className="flex items-center gap-2">
                                        <input 
                                            type='email'
                                            placeholder='Email'
                                            value={email}
                                            onChange={(e)=>handleAttendeeChange(index, e.target.value)}
                                            className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                                        />
                                        {/**Show remove button to remove the attendee */}
                                        {attendees.length>1 && (
                                            <button
                                                type='button'
                                                onClick={()=>removeAttendee(index)}
                                                title='Remove Attendee'
                                                className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors shrink-0"
                                            >
                                                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                                                </button>
                                        )}
                                    </div>
                                ))}
                                {/**Adding another attendee */}
                                <button
                                    type='button'
                                    onClick={addAttendee}
                                    className="text-blue-600 text-sm font-medium flex items-center gap-1 hover:text-blue-800 transition-colors mt-2"
                                    >
                                    + Add another attendee
                                </button>
                            </div>
                            {/**Checkbox to meeting invite */}
                            <div className="flex items-center gap-2 pt-2">
                                <input
                                    type='checkbox'
                                    id="sendInvitations"
                                    name='sendInvitations'
                                    checked={formData.sendInvitation}
                                    onChange={handleInputChange}
                                    className="w-4 h-4 text-blue-600 rounded border-gray-300 cursor-pointer focus:ring-blue-500"
                                />
                                <label htmlFor='sendInvitations' className="text-sm font-medium text-slate-900 cursor-pointer select-none">
                                    Send Meeting Invitation
                                </label>
                            </div>
                            {/**Submit */}
                            <div className="pt-4">
                                <button
                                    type='submit'
                                    className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-lg font-semibold shadow-sm transition-all flex items-center gap-2 text-sm"
                                >
                                    Create Meeting
                                </button>
                            </div>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    )
}

export default CreateMeeting