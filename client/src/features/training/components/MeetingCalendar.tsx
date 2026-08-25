import { useState, useEffect, useMemo } from 'react';
import { Calendar, dateFnsLocalizer } from 'react-big-calendar';
import { format, parse, startOfWeek, getDay } from 'date-fns';
import { enUS } from 'date-fns/locale/en-US'; // <-- FIXED: Named import
import { Calendar as CalendarIcon, Clock, CalendarDays, Video, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

import { fetchUserMeetingsHistory } from '../api';

import 'react-big-calendar/lib/css/react-big-calendar.css';

// Setup localizer for the calendar
const localizer = dateFnsLocalizer({ format, parse, startOfWeek, getDay, locales: { 'en-US': enUS } });

interface CalendarEvent {
    id: string | number;
    title: string;
    start: Date;
    end: Date;
    resource: any;
}

const MeetingCalendar = () => {
    const navigate = useNavigate();
    const [events, setEvents] = useState<CalendarEvent[]>([]);
    const [isLoading, setIsLoading] = useState(false);

    // Calendar Controlled State
    const [currentDate, setCurrentDate] = useState(new Date());
    const [currentView, setCurrentView] = useState('month');

    // Modal State
    const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);

    // Decode the user ID
    const currentUserId = useMemo(() => {
        try {
            const token = localStorage.getItem('token');
            if (!token) return null;
            const payload = JSON.parse(atob(token.split('.')[1]));
            return payload.user_id;
        } catch (e) {
            return null;
        }
    }, []);

    useEffect(() => {
        const fetchCalendarMeetings = async () => {
            if (!currentUserId) return;
            setIsLoading(true);

            try {
                const response = await fetchUserMeetingsHistory(currentUserId, { 
                    type: 'all', 
                    page: 1, 
                    limit: 500 
                });
                
                // FIXED: Removed response.data. Your API wrapper already returns the object directly!
                const apiMeetings = response.items || [];

                const formattedEvents = apiMeetings.map((meeting: any) => {
                    const startDate = new Date(meeting.scheduled_at);
                    
                    const durationMs = (meeting.duration_minutes || 60) * 60 * 1000;
                    const endDate = new Date(startDate.getTime() + durationMs);

                    return {
                        id: meeting.meeting_id || meeting.id,
                        title: meeting.title || 'Untitled Meeting',
                        start: startDate,
                        end: endDate,
                        resource: meeting
                    };
                });

                setEvents(formattedEvents);
                
            } catch (error) {
                console.error("Failed to fetch meetings for calendar:", error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchCalendarMeetings();
    }, [currentUserId]);

    return (
        <div className="min-h-screen bg-slate-50 p-6 md:p-8">
            <div className="max-w-[1600px] mx-auto">

                {/* --- Header --- */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                    <div>
                        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Meeting Calendar</h1>
                        <p className="text-sm text-slate-500 mt-1">View and navigate your upcoming and past meetings</p>
                    </div>

                    <button 
                        onClick={() => navigate('/training/createMeeting')}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg text-sm font-semibold shadow-sm transition-colors flex items-center gap-2"
                    >
                        <CalendarIcon className="w-4 h-4" />
                        Schedule Meeting
                    </button>
                </div>

                {/* --- Calendar Container --- */}
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                    <div className="h-[700px] w-full relative">

                        {isLoading && (
                            <div className="absolute inset-0 bg-white/50 backdrop-blur-sm z-10 flex items-center justify-center rounded-xl">
                                <div className="animate-spin rounded-full h-8 w-8 border-2 border-slate-200 border-t-blue-600" />
                            </div>
                        )}

                        <Calendar
                            localizer={localizer}
                            events={events}
                            startAccessor="start"
                            endAccessor="end"
                            
                            date={currentDate}
                            // FIXED: Added TS type (newDate: Date)
                            onNavigate={(newDate: Date) => setCurrentDate(newDate)}
                            
                            view={currentView as any}
                            // FIXED: Added TS type (newView: string)
                            onView={(newView: string) => setCurrentView(newView)}
                            
                            views={['month', 'week', 'day']}
                            
                            // FIXED: Added TS type (event: any) to bypass strict generic checks
                            onSelectEvent={(event: any) => {
                                setSelectedEvent(event as CalendarEvent);
                            }}
                            
                            // FIXED: Added TS type (event: any)
                            eventPropGetter={(event: any) => {
                                const isHighPriority = event.resource.priority === 'high';
                                return {
                                    className: `text-white text-xs border-none rounded-md px-2 py-0.5 ${
                                        isHighPriority ? 'bg-red-500 hover:bg-red-600' : 'bg-blue-500 hover:bg-blue-600'
                                    } transition-colors cursor-pointer shadow-sm`,
                                };
                            }}
                        />
                    </div>
                </div>

            </div>

            {/* --- Meeting Details Modal --- */}
            {selectedEvent && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">

                        {/* Modal Header */}
                        <div className="flex items-center justify-between p-5 border-b border-slate-100 bg-slate-50/50">
                            <h3 className="font-bold text-lg text-slate-900 truncate pr-4">
                                {selectedEvent.title}
                            </h3>
                            <button
                                onClick={() => setSelectedEvent(null)}
                                className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Modal Body (Date & Time details) */}
                        <div className="p-6 space-y-5">

                            {/* Date */}
                            <div className="flex items-start gap-3">
                                <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 shrink-0">
                                    <CalendarDays className="w-5 h-5" />
                                </div>
                                <div>
                                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-0.5">Date</p>
                                    <p className="font-semibold text-slate-800">
                                        {format(selectedEvent.start, 'EEEE, MMMM d, yyyy')}
                                    </p>
                                </div>
                            </div>

                            {/* Start & End Time */}
                            <div className="flex items-start gap-3">
                                <div className="w-10 h-10 rounded-full bg-amber-50 flex items-center justify-center text-amber-600 shrink-0">
                                    <Clock className="w-5 h-5" />
                                </div>
                                <div>
                                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-0.5">Time</p>
                                    <p className="font-semibold text-slate-800">
                                        {format(selectedEvent.start, 'h:mm a')} - {format(selectedEvent.end, 'h:mm a')}
                                    </p>
                                    <p className="text-xs text-slate-500 mt-0.5">
                                        Duration: {selectedEvent.resource.duration_minutes || 60} minutes
                                    </p>
                                </div>
                            </div>

                            {/* Department / Details */}
                            <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 mt-2">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <span className="text-[11px] font-bold text-slate-400 uppercase">Department</span>
                                        <p className="text-sm font-medium text-slate-800 mt-0.5">{selectedEvent.resource.department || 'N/A'}</p>
                                    </div>
                                    <div>
                                        <span className="text-[11px] font-bold text-slate-400 uppercase">Priority</span>
                                        <p className={`text-sm font-medium mt-0.5 capitalize ${selectedEvent.resource.priority === 'high' ? 'text-red-600' : 'text-slate-800'}`}>
                                            {selectedEvent.resource.priority || 'Normal'}
                                        </p>
                                    </div>
                                </div>
                            </div>

                        </div>

                        {/* Modal Footer */}
                        <div className="p-5 border-t border-slate-100 flex gap-3">
                            {selectedEvent.resource.provider_join_url || selectedEvent.resource.meeting_link ? (
                                <a
                                    href={selectedEvent.resource.provider_join_url || selectedEvent.resource.meeting_link}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-lg flex items-center justify-center gap-2 transition-colors"
                                >
                                    <Video className="w-4 h-4" />
                                    Join Meeting
                                </a>
                            ) : (
                                <button disabled className="flex-1 bg-slate-100 text-slate-400 font-semibold py-2.5 rounded-lg flex items-center justify-center gap-2 cursor-not-allowed">
                                    <Video className="w-4 h-4" />
                                    No Link Provided
                                </button>
                            )}
                            <button
                                onClick={() => setSelectedEvent(null)}
                                className="px-5 py-2.5 border border-slate-300 text-slate-700 font-semibold rounded-lg hover:bg-slate-50 transition-colors"
                            >
                                Close
                            </button>
                        </div>

                    </div>
                </div>
            )}

        </div>
    );
};

export default MeetingCalendar;