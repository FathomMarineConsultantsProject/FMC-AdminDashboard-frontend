import { useState, useEffect, useMemo } from 'react';
import { Calendar, dateFnsLocalizer } from 'react-big-calendar';
import { format, parse, startOfWeek, getDay, addMonths, subMonths, addWeeks, subWeeks, addDays, subDays } from 'date-fns';
import { enUS } from 'date-fns/locale/en-US'; 
import { Clock, CalendarDays, Video, X, ChevronLeft, ChevronRight, Menu, Search, HelpCircle, Settings } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

import { fetchUserMeetingsHistory } from '../api';
import CalendarSidebar, { CalendarEvent } from './CalendarSidebar'; 

import 'react-big-calendar/lib/css/react-big-calendar.css';

// Setup localizer for the calendar
const localizer = dateFnsLocalizer({ format, parse, startOfWeek, getDay, locales: { 'en-US': enUS } });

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
                const response = await fetchUserMeetingsHistory(currentUserId, { type: 'all', page: 1, limit: 500 });
                const apiMeetings = response.items || [];

                const formattedEvents = apiMeetings.map((meeting: any) => {
                    const startDate = new Date(meeting.scheduled_at);
                    const durationMs = (meeting.duration_minutes || 60) * 60 * 1000;
                    return {
                        id: meeting.meeting_id || meeting.id,
                        title: meeting.title || 'Untitled Meeting',
                        start: startDate,
                        end: new Date(startDate.getTime() + durationMs),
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

    const handleSelectSlot = (slotInfo: { start: Date; end: Date }) => {
        navigate('/training/createMeeting', { state: { prefilledDate: slotInfo.start.toISOString() } });
    };

    // Global Navigation Handler to replace default toolbar
    const handleNavigate = (action: 'PREV' | 'NEXT' | 'TODAY') => {
        if (action === 'TODAY') {
            setCurrentDate(new Date());
            return;
        }
        if (currentView === 'month') {
            setCurrentDate(action === 'PREV' ? subMonths(currentDate, 1) : addMonths(currentDate, 1));
        } else if (currentView === 'week') {
            setCurrentDate(action === 'PREV' ? subWeeks(currentDate, 1) : addWeeks(currentDate, 1));
        } else if (currentView === 'day') {
            setCurrentDate(action === 'PREV' ? subDays(currentDate, 1) : addDays(currentDate, 1));
        }
    };

    // Calculate Upcoming Events
    const upcomingEvents = useMemo(() => {
        const now = new Date();
        return events.filter(event => event.start >= now).sort((a, b) => a.start.getTime() - b.start.getTime()).slice(0, 8); 
    }, [events]);

    return (
        <div className="h-screen bg-white font-sans flex flex-col overflow-hidden text-[#3c4043]">
            
            {/* --- FULL WIDTH GOOGLE CALENDAR HEADER --- */}
            <header className="flex items-center justify-between px-4 py-2 border-b border-[#dadce0] shrink-0">
                
                <div className="flex items-center gap-2 sm:gap-6">
                    {/* Left: Hamburger & Logo */}
                    <div className="flex items-center gap-2">
                        <button onClick={() => navigate(-1)} className="p-3 hover:bg-slate-100 rounded-full transition-colors text-[#5f6368]">
                            <Menu className="w-6 h-6" />
                        </button>
                        <div className="flex items-center gap-2 ml-1 cursor-pointer" onClick={() => navigate('/training')}>
                            <div className="w-10 h-10 rounded text-[#1a73e8] flex items-center justify-center bg-blue-50">
                                <span className="font-bold text-xl">{format(new Date(), 'd')}</span>
                            </div>
                            <h1 className="text-[22px] font-normal text-[#3c4043] tracking-tight hidden sm:block">Calendar</h1>
                        </div>
                    </div>

                    {/* Middle: Date Navigation */}
                    <div className="flex items-center gap-4 sm:ml-8">
                        <button 
                            onClick={() => handleNavigate('TODAY')} 
                            className="px-4 py-2 border border-[#dadce0] rounded-md text-sm font-medium hover:bg-slate-50 transition-colors"
                        >
                            Today
                        </button>
                        <div className="flex items-center gap-1">
                            <button onClick={() => handleNavigate('PREV')} className="p-2 rounded-full hover:bg-slate-100 text-[#5f6368] transition-colors">
                                <ChevronLeft className="w-5 h-5" />
                            </button>
                            <button onClick={() => handleNavigate('NEXT')} className="p-2 rounded-full hover:bg-slate-100 text-[#5f6368] transition-colors">
                                <ChevronRight className="w-5 h-5" />
                            </button>
                        </div>
                        <h2 className="text-[22px] font-normal text-[#3c4043] ml-2 hidden lg:block min-w-[200px]">
                            {format(currentDate, 'MMMM yyyy')}
                        </h2>
                    </div>
                </div>

                {/* Right: Actions & View Switcher */}
                <div className="flex items-center gap-4">
                    {/* <div className="hidden lg:flex items-center gap-2 mr-4 text-[#5f6368]">
                        <button className="p-2.5 hover:bg-slate-100 rounded-full"><Search className="w-5 h-5" /></button>
                        <button className="p-2.5 hover:bg-slate-100 rounded-full"><HelpCircle className="w-5 h-5" /></button>
                        <button className="p-2.5 hover:bg-slate-100 rounded-full"><Settings className="w-5 h-5" /></button>
                    </div> */}
                    
                    {/* Google Style View Dropdown */}
                    <select 
                        value={currentView} 
                        onChange={(e) => setCurrentView(e.target.value)}
                        className="border border-[#dadce0] font-medium rounded-md px-3 py-2 text-sm hover:bg-slate-50 outline-none cursor-pointer"
                    >
                        <option value="month">Month</option>
                        <option value="week">Week</option>
                        <option value="day">Day</option>
                    </select>
                </div>
            </header>

            {/* --- MAIN LAYOUT --- */}
            <div className="flex flex-col xl:flex-row flex-1 overflow-hidden">
                
                {/* LEFT PANE: Extracted Sidebar Component */}
                <div className="w-full xl:w-[256px] shrink-0 pt-4 px-2 overflow-y-auto">
                    <CalendarSidebar 
                        isLoading={isLoading} 
                        upcomingEvents={upcomingEvents} 
                        onEventClick={(event) => setSelectedEvent(event)} 
                        onCreateClick={() => navigate('/training/createMeeting')} 
                    />
                </div>

                {/* RIGHT PANE: Calendar Container */}
                <div className="flex-1 min-w-0 h-full relative calendar-wrapper">
                    {isLoading && (
                        <div className="absolute inset-0 bg-white/60 backdrop-blur-sm z-20 flex items-center justify-center">
                            <div className="animate-spin rounded-full h-8 w-8 border-2 border-[#dadce0] border-t-[#1a73e8]" />
                        </div>
                    )}

                    <Calendar
                        localizer={localizer}
                        events={events}
                        startAccessor="start"
                        endAccessor="end"
                        date={currentDate}
                        view={currentView as any}
                        toolbar={false} // Disable internal toolbar so our top bar controls it
                        views={['month', 'week', 'day']}
                        components={{
                            event: (props) => (
                                <div className="flex items-center gap-1.5 text-[11px] sm:text-[12px] font-medium leading-tight truncate px-1.5 text-[#3c4043] hover:bg-[#f1f3f4] rounded py-0.5 transition-colors cursor-pointer w-full">
                                    <span 
                                        className="w-2 h-2 rounded-full shrink-0" 
                                        style={{ backgroundColor: props.event.resource.priority === 'high' ? '#ea4335' : '#1a73e8' }}
                                    ></span>
                                    <span className="truncate">
                                        {format(props.event.start, 'h:mma').toLowerCase()} {props.title}
                                    </span>
                                </div>
                            )
                        }}
                        selectable={true}
                        onSelectSlot={handleSelectSlot}
                        onSelectEvent={(event: any) => setSelectedEvent(event as CalendarEvent)}
                        eventPropGetter={() => ({
                            style: { backgroundColor: 'transparent', color: 'inherit', border: 'none', boxShadow: 'none', padding: 0 }
                        })}
                    />
                </div>
            </div>

            {/* --- Meeting Details Modal --- */}
            {selectedEvent && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
                        <div className="flex items-center justify-between p-5 border-b border-slate-100 bg-slate-50/50">
                            <h3 className="font-bold text-lg text-slate-900 truncate pr-4">{selectedEvent.title}</h3>
                            <button onClick={() => setSelectedEvent(null)} className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg"><X className="w-5 h-5" /></button>
                        </div>
                        <div className="p-6 space-y-5">
                            <div className="flex items-start gap-3">
                                <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-[#1a73e8] shrink-0"><CalendarDays className="w-5 h-5" /></div>
                                <div><p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-0.5">Date</p><p className="font-semibold text-slate-800">{format(selectedEvent.start, 'EEEE, MMMM d, yyyy')}</p></div>
                            </div>
                            <div className="flex items-start gap-3">
                                <div className="w-10 h-10 rounded-full bg-amber-50 flex items-center justify-center text-amber-600 shrink-0"><Clock className="w-5 h-5" /></div>
                                <div>
                                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-0.5">Time</p>
                                    <p className="font-semibold text-slate-800">{format(selectedEvent.start, 'h:mm a')} - {format(selectedEvent.end, 'h:mm a')}</p>
                                </div>
                            </div>
                        </div>
                        <div className="p-5 border-t border-slate-100 flex gap-3">
                            {selectedEvent.resource.provider_join_url || selectedEvent.resource.meeting_link ? (
                                <a href={selectedEvent.resource.provider_join_url || selectedEvent.resource.meeting_link} target="_blank" rel="noopener noreferrer" className="flex-1 bg-[#1a73e8] hover:bg-blue-700 text-white font-semibold py-2.5 rounded-lg flex items-center justify-center gap-2">
                                    <Video className="w-4 h-4" /> Join Meeting
                                </a>
                            ) : (
                                <button disabled className="flex-1 bg-slate-100 text-slate-400 font-semibold py-2.5 rounded-lg flex items-center justify-center gap-2 cursor-not-allowed">
                                    <Video className="w-4 h-4" /> No Link Provided
                                </button>
                            )}
                            <button onClick={() => setSelectedEvent(null)} className="px-5 py-2.5 border border-slate-300 text-slate-700 font-semibold rounded-lg hover:bg-slate-50">Close</button>
                        </div>
                    </div>
                </div>
            )}

            {/* --- INJECTED CSS FOR EXACT GOOGLE CALENDAR STYLING --- */}
            <style>{`
                .calendar-wrapper .rbc-calendar {
                    font-family: inherit;
                    border: none;
                }
                .calendar-wrapper .rbc-header {
                    padding: 8px 0;
                    font-weight: 500;
                    font-size: 0.75rem;
                    color: #70757a;
                    text-transform: uppercase;
                    border-bottom: none; 
                    border-left: none;
                }
                .calendar-wrapper .rbc-header + .rbc-header {
                    border-left: none; 
                }
                .calendar-wrapper .rbc-month-view {
                    border: none; /* Strip outer grid border */
                    border-top: 1px solid #dadce0;
                    background: white;
                }
                .calendar-wrapper .rbc-day-bg + .rbc-day-bg {
                    border-left: 1px solid #dadce0;
                }
                .calendar-wrapper .rbc-month-row + .rbc-month-row {
                    border-top: 1px solid #dadce0;
                }
                .calendar-wrapper .rbc-date-cell {
                    padding: 4px;
                    font-size: 0.75rem;
                    font-weight: 500;
                    color: #3c4043;
                    text-align: center;
                }
                .calendar-wrapper .rbc-date-cell .rbc-button-link {
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    width: 24px;
                    height: 24px;
                    border-radius: 50%;
                    text-align: center;
                }
                .calendar-wrapper .rbc-today {
                    background-color: transparent;
                }
                .calendar-wrapper .rbc-today .rbc-button-link {
                    background-color: #1a73e8;
                    color: white;
                }
                .calendar-wrapper .rbc-off-range-bg {
                    background-color: transparent;
                }
                .calendar-wrapper .rbc-off-range .rbc-button-link {
                    color: #70757a;
                }
                .calendar-wrapper .rbc-event {
                    background: transparent;
                    padding: 0;
                }
                .calendar-wrapper .rbc-time-view {
                    border: none;
                    border-top: 1px solid #dadce0;
                }
                .calendar-wrapper .rbc-timeslot-group {
                    border-bottom: 1px solid #dadce0;
                }
                .calendar-wrapper .rbc-time-content {
                    border-top: 1px solid #dadce0;
                }
                .calendar-wrapper .rbc-time-header.rbc-overflowing {
                    border-right: none;
                }
                .custom-scrollbar::-webkit-scrollbar {
                    width: 6px;
                }
                .custom-scrollbar::-webkit-scrollbar-track {
                    background: transparent;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb {
                    background-color: #cbd5e1;
                    border-radius: 20px;
                }
            `}</style>
        </div>
    );
};

export default MeetingCalendar;