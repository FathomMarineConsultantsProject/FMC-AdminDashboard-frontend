import React from 'react';
import { Flame, LifeBuoy, Waves, Navigation, Anchor, Play, Settings, Clock, Users, CloudRain, Moon, Sun } from 'lucide-react';

const VRScenarios = () => {
    const scenarios = [
        {
            title: "Bridge Fire Emergency Response",
            desc: "Immersive fire emergency simulation on the ship bridge requiring immediate action and crew coordination",
            icon: <Flame className="w-6 h-6 text-white" />,
            color: "bg-red-500",
            borderColor: "border-red-500",
            badge: "hard",
            badgeColor: "bg-orange-100 text-orange-700",
            time: "20 min",
            roles: "3 roles",
            weather: "Rough Seas",
            timeOfDay: "Night",
            weatherIcon: <Waves className="w-4 h-4" />,
            timeIcon: <Moon className="w-4 h-4" />,
            objectives: ["Identify fire source within 30 seconds", "Activate fire alarm system"]
        },
        {
            title: "Man Overboard Recovery",
            desc: "High-fidelity VR simulation of man overboard emergency with challenging weather conditions",
            icon: <LifeBuoy className="w-6 h-6 text-white" />,
            color: "bg-blue-500",
            borderColor: "border-blue-500",
            badge: "extreme",
            badgeColor: "bg-red-100 text-red-700",
            time: "25 min",
            roles: "3 roles",
            weather: "Storm",
            timeOfDay: "Dawn",
            weatherIcon: <CloudRain className="w-4 h-4" />,
            timeIcon: <Sun className="w-4 h-4" />,
            objectives: ["Execute immediate response maneuvers", "Deploy rescue equipment efficiently"]
        },
        {
            title: "Engine Room Flooding Emergency",
            desc: "Critical flooding scenario in engine room requiring immediate damage control and emergency response",
            icon: <Waves className="w-6 h-6 text-white" />,
            color: "bg-teal-400",
            borderColor: "border-teal-400",
            badge: "extreme",
            badgeColor: "bg-red-100 text-red-700",
            time: "30 min",
            roles: "3 roles",
            weather: "Heavy Seas",
            timeOfDay: "Day",
            weatherIcon: <Waves className="w-4 h-4" />,
            timeIcon: <Sun className="w-4 h-4" />,
            objectives: ["Locate and assess flooding source", "Activate emergency pumping systems"]
        },
        {
            title: "Collision Avoidance in Fog",
            desc: "Advanced radar navigation and collision avoidance in restricted visibility conditions",
            icon: <Navigation className="w-6 h-6 text-white" />,
            color: "bg-amber-400",
            borderColor: "border-amber-400",
            badge: "hard",
            badgeColor: "bg-orange-100 text-orange-700",
            time: "18 min",
            roles: "3 roles",
            weather: "Fog",
            timeOfDay: "Night",
            weatherIcon: <CloudRain className="w-4 h-4" />,
            timeIcon: <Moon className="w-4 h-4" />,
            objectives: ["Maintain safe navigation speed", "Use radar effectively for collision avoidance"]
        },
        {
            title: "Abandon Ship Drill",
            desc: "Complete abandon ship emergency drill with lifeboat deployment and crew accountability",
            icon: <Anchor className="w-6 h-6 text-white" />,
            color: "bg-purple-500",
            borderColor: "border-purple-500",
            badge: "extreme",
            badgeColor: "bg-red-100 text-red-700",
            time: "35 min",
            roles: "3 roles",
            weather: "Storm",
            timeOfDay: "Night",
            weatherIcon: <CloudRain className="w-4 h-4" />,
            timeIcon: <Moon className="w-4 h-4" />,
            objectives: ["Sound abandon ship signal correctly", "Ensure all crew mustered"]
        }
    ];

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {scenarios.map((s, idx) => (
                <div key={idx} className={`bg-white rounded-xl shadow-sm border border-slate-200 border-t-4 ${s.borderColor} p-6 flex flex-col`}>
                    <div className="flex justify-between items-start mb-4">
                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${s.color}`}>
                            {s.icon}
                        </div>
                        <span className={`px-2.5 py-1 text-xs font-bold uppercase tracking-wide rounded-full ${s.badgeColor}`}>
                            {s.badge}
                        </span>
                    </div>

                    <h3 className="text-lg font-bold text-slate-900 mb-2">{s.title}</h3>
                    <p className="text-sm text-slate-500 mb-6 flex-1">{s.desc}</p>

                    <div className="grid grid-cols-2 gap-y-4 mb-6 text-sm text-slate-600">
                        <div className="flex items-center gap-2"><Clock className="w-4 h-4" /> {s.time}</div>
                        <div className="flex items-center gap-2"><Users className="w-4 h-4" /> {s.roles}</div>
                        <div className="flex items-center gap-2">{s.weatherIcon} {s.weather}</div>
                        <div className="flex items-center gap-2">{s.timeIcon} {s.timeOfDay}</div>
                    </div>

                    <div className="mb-6">
                        <p className="text-sm font-semibold text-slate-900 mb-2">Learning Objectives:</p>
                        <ul className="text-xs text-slate-500 space-y-1.5 list-disc list-inside ml-4">
                            {s.objectives.map((obj, i) => <li key={i}>{obj}</li>)}
                            <li className="list-none text-slate-400 mt-1 italic">+1 more objectives</li>
                        </ul>
                    </div>

                    <div className="flex gap-2 mt-auto">
                        <button className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-lg text-sm font-semibold transition-colors flex items-center justify-center gap-2">
                            <Play className="w-4 h-4 fill-current" />
                            Start Session
                        </button>
                        <button className="p-2.5 border border-slate-200 rounded-lg text-slate-500 hover:bg-slate-50 transition-colors shrink-0">
                            <Settings className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default VRScenarios;