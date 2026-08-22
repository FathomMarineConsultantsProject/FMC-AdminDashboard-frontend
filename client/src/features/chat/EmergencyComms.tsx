import React from 'react';

export const EmergencyComms: React.FC = () => {
    const handleBroadcast = (type: string) => {
        
        if (window.confirm(`Are you sure you want to broadcast a global ${type}?`)) {
            alert(`${type} broadcast sent successfully.`);
        }
    };

    return (
        <div className="bg-white border border-red-200 rounded-2xl p-6 shadow-sm max-w-4xl">

            
            <div className="mb-6">
                <h2 className="text-2xl font-semibold text-red-600 mb-1">
                    Emergency Communication
                </h2>
                <p className="text-sm text-slate-500">
                    Immediate broadcast to all vessels and shore personnel
                </p>
            </div>

            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                
                <button
                    onClick={() => handleBroadcast('Emergency Alert')}
                    className="flex items-center justify-center gap-2 bg-[#DA291C] hover:bg-red-700 text-white font-bold py-6 px-4 rounded-xl transition-colors shadow-sm"
                >
                    <span className="text-xl">🚨</span>
                    Emergency Alert
                </button>

                
                <button
                    onClick={() => handleBroadcast('Safety Notice')}
                    className="flex items-center justify-center gap-2 bg-white border border-orange-300 hover:bg-orange-50 text-slate-800 font-bold py-6 px-4 rounded-xl transition-colors shadow-sm"
                >
                    <span className="text-xl">⚠️</span>
                    Safety Notice
                </button>

                
                <button
                    onClick={() => handleBroadcast('Weather Warning')}
                    className="flex items-center justify-center gap-2 bg-white border border-blue-200 hover:bg-blue-50 text-slate-800 font-bold py-6 px-4 rounded-xl transition-colors shadow-sm"
                >
                    <span className="text-xl">🌊</span>
                    Weather Warning
                </button>

                
                <button
                    onClick={() => handleBroadcast('All Clear')}
                    className="flex items-center justify-center gap-2 bg-white border border-green-300 hover:bg-green-50 text-slate-800 font-bold py-6 px-4 rounded-xl transition-colors shadow-sm"
                >
                    <span className="text-xl">✅</span>
                    All Clear
                </button>

            </div>
        </div>
    );
};