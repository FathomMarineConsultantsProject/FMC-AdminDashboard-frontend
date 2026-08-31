

const ActiveSession = () => {
    return (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 h-[600px] flex flex-col items-center justify-center p-6 text-center">
            <div className="mb-4 text-slate-300">
                <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 14v-3a8 8 0 0 1 16 0v3"></path>
                    <path d="M4 14a2 2 0 0 1 2-2h1a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-3z"></path>
                    <path d="M15 14a2 2 0 0 1 2-2h1a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3z"></path>
                </svg>
            </div>
            <h2 className="text-xl font-bold text-slate-600 mb-2">No Active VR Session</h2>
            <p className="text-slate-500 text-sm">Start a scenario from the VR Scenarios tab to begin training</p>
        </div>
    );
};

export default ActiveSession;