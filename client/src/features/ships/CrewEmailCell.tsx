import {useState} from 'react'
import { sendCrewCredentials } from './api';

const CrewEmailCell = ({userId}:{userId:string}) => {
    const [isEditing, setIsEditing] = useState(false);
    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit =async()=>{
        if(!email || !email.includes('@'))
        {
            alert("Please enter a valid email");
            return;
        }
        try {
            setLoading(true);
            await sendCrewCredentials(userId, email);
            alert("Credentials sent successfully");
            setIsEditing(false);
            setEmail("");
        } catch (error) {
            console.error(error);
            alert("Failed to send credentials");
        } finally{
            setLoading(false);
        }
    };
    if(isEditing){
        return (
        <div>
            <input 
                type='email'
                value={email}
                onChange={(e)=>setEmail(e.target.value)}
                placeholder='Enter email'
                className='w-40 px-2 py-1 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500'
                autoFocus
            />
            <button
                onClick={handleSubmit}
                disabled={loading}
                className='p-1 bg-green-100 text-green-700 rounded hover:bg-green-200 transition-colors'
                title='Send'
            >
                {loading ? (
                        <span className=" w-4 h-4 block rounded-full border-2 border-green-600 border-t-transparent animate-spin"></span>
                    ) : (
                        // Checkmark Icon
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                    )}
            </button>
            <button 
                    onClick={() => { setIsEditing(false); setEmail(""); }}
                    className="p-1 bg-red-100 text-red-700 rounded hover:bg-red-200 transition-colors"
                    title="Cancel"
                >
                    {/* X Icon */}
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
        </div>
    )
    }
    return (
        <button 
            onClick={() => setIsEditing(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-50 text-blue-500 hover:bg-blue-100 text-xs font-bold uppercase tracking-wide transition-all border border-indigo-200"
        >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
            Send Creds
        </button>
    );
}

export default CrewEmailCell