import React from 'react';
import type { QuestionRegenerateControls } from '../types';

// 1. Export the interface
export interface SubjectiveQuestion {
    id: string;
    text: string;
}

// 2. Define the props
interface Props {
    questions: SubjectiveQuestion[];
    setQuestions: React.Dispatch<React.SetStateAction<SubjectiveQuestion[]>>;
    regenerate?: QuestionRegenerateControls;
}

const Subjective: React.FC<Props> = ({ questions, setQuestions, regenerate }) => {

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
        <div className="w-full max-w-3xl mx-auto space-y-4 font-sans text-gray-800">
            
            <div className="px-1 text-sm font-medium text-gray-500 uppercase tracking-wider mb-2">
                Questionnaire (Subjective / Written)
            </div>
            
            {questions.map((q, index) => (
                <div key={q.id} className="bg-white rounded-lg shadow-sm border border-gray-200 relative group flex flex-col p-6 sm:p-8">
                    
                    {/* Active Left Border Indicator (Google Forms style) */}
                    <div className="absolute top-0 left-0 bottom-0 w-1.5 bg-blue-500 rounded-l-lg opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    
                    {/* Question Text Input */}
                    <div className="mb-6">
                        <input 
                            type="text" 
                            placeholder={`Question ${index + 1}`} 
                            value={q.text} 
                            onChange={(e) => updateQuestionText(q.id, e.target.value)}
                            className="w-full bg-gray-50/70 text-gray-900 text-base sm:text-lg border-b border-gray-400 focus:border-b-2 focus:border-blue-600 focus:outline-none transition-all rounded-t-md px-4 py-3 font-medium"
                        />
                    </div>

                    
                    <div className="mt-2 w-full max-w-2xl">
                        <div className="w-full border-b border-dotted border-gray-400 pb-2 text-gray-400 text-sm italic">
                            Students will see a large text box here to type out their detailed response.
                        </div>
                    </div>

                    {/* Footer / Delete Question Button */}
                    {regenerate?.error(q.id) && <p role="alert" className="mt-3 text-sm text-red-600">{regenerate.error(q.id)}</p>}
                    <div className="mt-8 pt-4 border-t border-gray-200 flex justify-end gap-3 items-center">
                        {regenerate?.available(q.id) && <button type="button" onClick={() => regenerate.run(q.id)} disabled={regenerate.loading(q.id)} className="text-sm font-medium text-blue-700 disabled:opacity-50">{regenerate.loading(q.id) ? 'Regenerating...' : 'Regenerate'}</button>}
                        <button 
                            onClick={() => removeQuestion(q.id)} 
                            disabled={questions.length === 1} 
                            className="text-gray-500 hover:bg-gray-100 p-2 rounded-full disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
                            title="Delete Question"
                        >
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                        </button>
                    </div>
                </div>
            ))}

            {/* Floating-style Add Question Button */}
            <div className="flex justify-center pt-4">
                <button 
                    onClick={addQuestion} 
                    className="flex items-center justify-center p-3 bg-white border border-gray-200 text-gray-600 rounded-full shadow-sm hover:bg-gray-50 hover:text-blue-600 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
                    title="Add Question"
                >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                </button>
            </div>
        </div>
    );
};

export default Subjective;
