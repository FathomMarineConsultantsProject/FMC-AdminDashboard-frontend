import React from 'react';
import { Headset, Gamepad2, Monitor, Settings } from 'lucide-react';

const Equipment = () => {
    const equipmentList = [
        {
            title: "Maritime VR Headset #1",
            model: "Meta Quest Pro",
            icon: <Headset className="w-5 h-5 text-slate-600" />,
            location: "Training Center Alpha",
            specs: [
                { label: "Resolution:", value: "1800x1920 per eye" },
                { label: "Refresh Rate:", value: "90Hz" },
                { label: "Tracking:", value: "inside-out 6DOF" }
            ]
        },
        {
            title: "Maritime VR Headset #2",
            model: "HTC Vive Pro 2",
            icon: <Headset className="w-5 h-5 text-slate-600" />,
            location: "Training Center Alpha",
            specs: [
                { label: "Resolution:", value: "2448x2448 per eye" },
                { label: "Refresh Rate:", value: "120Hz" },
                { label: "Tracking:", value: "lighthouse tracking" }
            ]
        },
        {
            title: "Haptic Feedback Gloves Set #1",
            model: "HaptX Gloves DK2",
            icon: <Gamepad2 className="w-5 h-5 text-slate-600" />,
            location: "Training Center Alpha",
            specs: [
                { label: "Force Feedback:", value: "4 pounds per finger" },
                { label: "Tactile Feedback:", value: "130 points per hand" },
                { label: "Tracking:", value: "sub-millimeter" }
            ]
        },
        {
            title: "Motion Simulation Platform",
            model: "MOOG FCS-6DOF-2000E",
            icon: <Monitor className="w-5 h-5 text-slate-600" />,
            location: "Training Center Alpha",
            specs: [
                { label: "Degrees Of Freedom:", value: "6" },
                { label: "Payload:", value: "2000kg" },
                { label: "Frequency Response:", value: "0.1-50Hz" }
            ]
        }
    ];

    return (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 md:p-8">
            <div className="mb-6">
                <h2 className="text-2xl font-bold text-slate-900">Immersive Equipment Status</h2>
                <p className="text-sm text-slate-500 mt-1">Monitor and manage immersive training equipment</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {equipmentList.map((eq, idx) => (
                    <div key={idx} className="border border-slate-200 rounded-xl p-6 flex flex-col shadow-sm">
                        <div className="flex justify-between items-start mb-4">
                            <div className="flex gap-3">
                                <div className="mt-1">{eq.icon}</div>
                                <div>
                                    <h3 className="font-bold text-slate-900">{eq.title}</h3>
                                    <p className="text-sm text-slate-500">{eq.model}</p>
                                </div>
                            </div>
                            <span className="bg-blue-100 text-blue-700 text-xs font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
                                available
                            </span>
                        </div>

                        <p className="text-sm text-slate-600 mb-4">Location: <span className="font-bold text-slate-900">{eq.location}</span></p>

                        <div className="mb-6 flex-1">
                            <p className="text-sm font-semibold text-slate-900 mb-2">Specifications:</p>
                            <div className="space-y-1.5">
                                {eq.specs.map((spec, i) => (
                                    <div key={i} className="flex justify-between text-xs">
                                        <span className="text-slate-500">{spec.label}</span>
                                        <span className="font-medium text-slate-700">{spec.value}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="flex gap-2 mt-auto">
                            <button className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-lg text-sm font-semibold transition-colors">
                                Reserve
                            </button>
                            <button className="p-2.5 border border-slate-200 rounded-lg text-slate-500 hover:bg-slate-50 transition-colors shrink-0">
                                <Settings className="w-5 h-5" />
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Equipment;