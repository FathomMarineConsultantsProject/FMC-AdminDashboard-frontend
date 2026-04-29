import React from 'react';

// 1. Export the interface
export interface SubjectiveQuestion {
    id: string;
    text: string;
}

// 2. Define the props
interface Props {
    questions: SubjectiveQuestion[];
    setQuestions: React.Dispatch<React.SetStateAction<SubjectiveQuestion[]>>;
}

const Subjective: React.FC<Props> = ({ questions, setQuestions }) => {

    // --- State Handlers ---
    const addQuestion = () => {
        setQuestions([
            ...questions, 
            { id: crypto.randomUUID(), text: '' }
        ]);
    };

    const removeQuestion = (id: string) => {
        if (questions.length === 1) return;
        setQuestions(questions.filter(q => q.id !== id));
    };

    const updateQuestionText = (id: string, text: string) => {
        setQuestions(questions.map(q => q.id === id ? { ...q, text } : q));
    };

    return (
        <div className="w-full max-w-4xl space-y-6">
            <div className="mb-2 text-blue-600 font-bold uppercase tracking-wider text-sm">
                Questionnaire (Subjective / Written)
            </div>
            
            {questions.map((q, index) => (
                <div key={q.id} className="bg-white rounded-xl shadow-sm border border-slate-200 p-8 relative group">
                    
                    {/* Question Text Input */}
                    <div className="mb-4">
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                            Question {index + 1}
                        </label>
                        <input 
                            type="text" placeholder="e.g., Explain the protocol for restricted visibility." 
                            value={q.text} onChange={(e) => updateQuestionText(q.id, e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors text-lg font-medium"
                        />
                    </div>

                    {/* A visual cue showing the instructor what the student will see */}
                    <div className="p-4 bg-slate-50 border border-dashed border-slate-300 rounded-lg text-slate-400 italic text-sm">
                        Students will see a large text box here to type out their detailed response.
                    </div>

                    <div className="mt-8 pt-4 border-t border-slate-100 flex justify-end">
                        <button onClick={() => removeQuestion(q.id)} disabled={questions.length === 1} className="text-slate-400 hover:text-red-500 disabled:opacity-30 transition-colors">
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                        </button>
                    </div>
                </div>
            ))}

            <button onClick={addQuestion} className="flex items-center gap-2 bg-white border border-slate-300 text-slate-700 px-6 py-3 rounded-full font-bold shadow-sm hover:bg-slate-50 hover:text-blue-600 transition-all">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                Add Question
            </button>
        </div>
    );
};

export default Subjective;