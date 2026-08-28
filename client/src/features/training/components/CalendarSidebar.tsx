import React from 'react';
import { format } from 'date-fns';
import { ChevronDown, Plus } from 'lucide-react';

export interface CalendarEvent {
    id: string | number;
    title: string;
    start: Date;
    end: Date;
    resource: any;
}

interface CalendarSidebarProps {
    isLoading: boolean;
    upcomingEvents: CalendarEvent[];
    onEventClick: (event: CalendarEvent) => void;
    onCreateClick: () => void;
}

const CalendarSidebar: React.FC<CalendarSidebarProps> = ({ 
    isLoading, 
    upcomingEvents, 
    onEventClick, 
    onCreateClick 
}) => {
    return (
        <div className="w-full h-full flex flex-col gap-4">
            
            {/* --- Google Style "+ Create" Pill Button --- */}
            <button 
                onClick={onCreateClick}
                className="bg-white text-[#3c4043] px-4 py-3 rounded-full text-[14px] font-medium shadow-[0_1px_2px_0_rgba(60,64,67,0.3),0_1px_3px_1px_rgba(60,64,67,0.15)] hover:shadow-[0_1px_3px_0_rgba(60,64,67,0.3),0_4px_8px_3px_rgba(60,64,67,0.15)] hover:bg-[#f8f9fa] transition-all flex items-center gap-2 w-fit shrink-0 ml-2 mt-2"
            >
                <Plus className="w-6 h-6 text-slate-600" />
                <span>Create</span>
                <ChevronDown className="w-4 h-4 text-slate-600 ml-1" />
            </button>

            {/* --- Sidebar Accordion List --- */}
            <div className="flex flex-col flex-1 overflow-hidden mt-4">
                {/* Accordion Header */}
                <div className="flex items-center justify-between px-3 py-2 cursor-pointer hover:bg-slate-100 rounded-md transition-colors">
                    <h3 className="text-[14px] font-medium text-[#3c4043]">Upcoming meetings</h3>
                    <ChevronDown className="w-4 h-4 text-[#3c4043]" />
                </div>

                {/* List Content */}
                <div className="flex-1 overflow-y-auto custom-scrollbar mt-1 px-3">
                    {isLoading ? (
                        <p className="text-xs text-slate-500 py-4">Loading...</p>
                    ) : upcomingEvents.length === 0 ? (
                        <p className="text-xs text-slate-500 py-4">No upcoming meetings</p>
                    ) : (
                        <div className="space-y-1">
                            {upcomingEvents.map((event) => (
                                <div 
                                    key={event.id}
                                    onClick={() => onEventClick(event)}
                                    className="group cursor-pointer p-2 rounded-md hover:bg-slate-100 transition-all flex items-start gap-3"
                                >
                                    <span 
                                        className="w-3 h-3 rounded-sm mt-0.5 shrink-0" 
                                        style={{ backgroundColor: event.resource.priority === 'high' ? '#ea4335' : '#1a73e8' }} 
                                    />
                                    <div className="flex flex-col min-w-0">
                                        <span className="text-sm text-[#3c4043] truncate group-hover:text-[#1a73e8] transition-colors leading-tight">
                                            {event.title}
                                        </span>
                                        <span className="text-xs text-slate-500 mt-0.5">
                                            {format(event.start, 'MMM d, h:mm a')}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default CalendarSidebar;