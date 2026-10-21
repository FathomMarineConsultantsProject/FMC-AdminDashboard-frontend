import React, { useRef } from 'react';

export const TRAINING_CATEGORIES = [
    "All",
    "FOS", "SMS", "Basic Safety (COSWP)", "Soft Skills", "Port State Control (PSC)",
    "Emergency Procedures", "Safety procedures", "Health and Well Being",
    "Bridge and Navigation Procedures", "Engine Room Procedures(ERPG)",
    "Electrical Procedures", "Mooring", "Medical Emergencies",
    "Equipment/ Machinery", "Commercial Knowledge", "SIRE", "RISQ", "CDI",
    "OVID", "CMID", "SIGTTO", "SGMF (LNG)", "Bulk Cargoes", "Container Cargoes",
    "Chemical Cargoes", "Oil Cargoes/ Fuel", "Product Cargoes", "LPG Cargoes/ Fuel",
    "LNG Cargoes/ Fuel", "Ammonia Cargoes/ Fuel", "Methanol Cargoes/ Fuel",
    "STCW", "SOLAS", "Marpol and Pollution Prevention", "MLC", "ISM",
    "ISPS/ Cyber Security", "IGF", "TMSA", "DBMS", "OVMSA",
    "CoC course: Second Mates (FG)", "CoC course: First Mate (FG)  -Phase I",
    "CoC course: First Mate (FG)  -Phase II", "CoC course: Master (FG)",
    "CoC course: MEO Class IV", "CoC course: MEO Class II", "CoC course: MEO Class I",
    "CoC course: ETO", "Briefing", "SMS Manuals", "Learning from Incidents", "Seminars"
];

interface TrainingCategoryScrollProps {
    activeCategory: string;
    onCategoryChange: (category: string) => void;
}

const TrainingCategoryScroll: React.FC<TrainingCategoryScrollProps> = ({ 
    activeCategory, 
    onCategoryChange 
}) => {
    const scrollContainerRef = useRef<HTMLDivElement>(null);

    const scroll = (direction: 'left' | 'right') => {
        if (scrollContainerRef.current) {
            const scrollAmount = 300; 
            scrollContainerRef.current.scrollBy({
                left: direction === 'left' ? -scrollAmount : scrollAmount,
                behavior: 'smooth'
            });
        }
    };

    return (
        <div className="relative flex items-center w-full group py-2">
            
            {/* Left Scroll Button */}
            <button 
                onClick={() => scroll('left')}
                className="absolute left-0 z-20 p-1.5 bg-white border border-slate-200 rounded-full shadow-md text-slate-600 hover:text-blue-600 hover:bg-blue-50 transition-all flex items-center justify-center opacity-90 sm:opacity-0 sm:group-hover:opacity-100"
                title="Scroll Left"
            >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
                </svg>
            </button>

            {/* Scrollable Container */}
            <div 
                ref={scrollContainerRef}
                className="flex items-center gap-2 overflow-x-auto no-scrollbar w-full px-6 sm:px-4 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
            >
                {TRAINING_CATEGORIES.map(category => (
                    <button
                        key={category}
                        onClick={() => onCategoryChange(category)}
                        className={`whitespace-nowrap px-4 py-1.5 rounded-full text-sm font-medium transition-all shadow-sm border shrink-0 ${
                            activeCategory === category 
                            ? "bg-slate-800 text-white border-slate-800" 
                            : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50 hover:border-slate-300"
                        }`}
                    >
                        {category}
                    </button>
                ))}
            </div>

            {/* Right Scroll Button */}
            <button 
                onClick={() => scroll('right')}
                className="absolute right-0 z-20 p-1.5 bg-white border border-slate-200 rounded-full shadow-md text-slate-600 hover:text-blue-600 hover:bg-blue-50 transition-all flex items-center justify-center opacity-90 sm:opacity-0 sm:group-hover:opacity-100"
                title="Scroll Right"
            >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
                </svg>
            </button>

            {/* Gradient Fades */}
            <div className="absolute left-0 top-0 bottom-0 w-10 bg-gradient-to-r from-slate-50 to-transparent pointer-events-none z-10" />
            <div className="absolute right-0 top-0 bottom-0 w-10 bg-gradient-to-l from-slate-50 to-transparent pointer-events-none z-10" />
        </div>
    );
};

export default TrainingCategoryScroll;