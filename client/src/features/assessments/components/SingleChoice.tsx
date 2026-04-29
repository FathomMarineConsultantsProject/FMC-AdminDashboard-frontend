import React from 'react';

// 1. Export the interface so the Parent can use it too!
export interface SingleChoiceQuestion {
    id: string;
    text: string;
    options: string[];
    correctOptionIndex: number | null;
}

// 2. Define the props coming from the Parent (CreateAssessment.tsx)
interface Props {
    questions: SingleChoiceQuestion[];
    setQuestions: React.Dispatch<React.SetStateAction<SingleChoiceQuestion[]>>;
}

const SingleChoice: React.FC<Props> = ({ questions, setQuestions }) => {

    // --- State Handlers ---
    const addQuestion = () => {
        setQuestions([
            ...questions, 
            { id: crypto.randomUUID(), text: '', options: ['Option 1', 'Option 2'], correctOptionIndex: null }
        ]);
    };

    const removeQuestion = (id: string) => {
        if (questions.length === 1) return;
        setQuestions(questions.filter(q => q.id !== id));
    };

    const updateQuestionText = (id: string, text: string) => {
        setQuestions(questions.map(q => q.id === id ? { ...q, text } : q));
    };

    const addOption = (questionId: string) => {
        setQuestions(questions.map(q => {
            if (q.id === questionId) {
                return { ...q, options: [...q.options, `Option ${q.options.length + 1}`] };
            }
            return q;
        }));
    };

    const updateOption = (questionId: string, optionIndex: number, newValue: string) => {
        setQuestions(questions.map(q => {
            if (q.id === questionId) {
                const newOptions = [...q.options];
                newOptions[optionIndex] = newValue;
                return { ...q, options: newOptions };
            }
            return q;
        }));
    };

    const removeOption = (questionId: string, optionIndex: number) => {
        setQuestions(questions.map(q => {
            if (q.id === questionId) {
                const newOptions = q.options.filter((_, idx) => idx !== optionIndex);
                
                // If they deleted the correct answer, reset the selection. 
                // Otherwise, shift the index down if needed.
                let newCorrect = q.correctOptionIndex;
                if (newCorrect === optionIndex) newCorrect = null;
                else if (newCorrect !== null && newCorrect > optionIndex) newCorrect -= 1;
                
                return { ...q, options: newOptions, correctOptionIndex: newCorrect };
            }
            return q;
        }));
    };

    return (
        <div className="w-full max-w-4xl space-y-6">
            <div className="mb-2 text-blue-600 font-bold uppercase tracking-wider text-sm">
                Questionnaire (Single Choice)
            </div>
            
            {questions.map((q, index) => (
                <div key={q.id} className="bg-white rounded-xl shadow-sm border border-slate-200 p-8 relative group">
                    
                    {/* Question Text Input */}
                    <div className="mb-6">
                        <input 
                            type="text" 
                            placeholder={`Question ${index + 1}`} 
                            value={q.text} 
                            onChange={(e) => updateQuestionText(q.id, e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors text-lg font-medium"
                        />
                    </div>

                    {/* Options List */}
                    <div className="space-y-3 pl-2">
                        <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
                            Select the correct answer
                        </div>

                        {q.options.map((opt, optIndex) => {
                            const isCorrect = q.correctOptionIndex === optIndex;
                            return (
                                <div key={optIndex} className={`flex items-center gap-3 p-2 rounded-lg transition-colors ${isCorrect ? 'bg-emerald-50' : 'hover:bg-slate-50'}`}>
                                    
                                    {/* The Radio Button for Single Choice */}
                                    <input 
                                        type="radio" 
                                        name={`correct-answer-${q.id}`} 
                                        checked={isCorrect}
                                        onChange={() => setQuestions(questions.map(question => question.id === q.id ? { ...question, correctOptionIndex: optIndex } : question))}
                                        className="w-5 h-5 text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                                    />
                                    
                                    {/* The Option Text Input */}
                                    <input 
                                        type="text" 
                                        value={opt} 
                                        onChange={(e) => updateOption(q.id, optIndex, e.target.value)}
                                        className="flex-1 bg-transparent border-b border-transparent hover:border-slate-300 focus:border-blue-600 focus:outline-none py-1 transition-colors text-slate-700"
                                    />
                                    
                                    {/* Delete Option Button (Only show if there are more than 2 options) */}
                                    {q.options.length > 2 && (
                                        <button 
                                            onClick={() => removeOption(q.id, optIndex)} 
                                            className="text-slate-400 hover:text-red-500 transition-colors p-1"
                                            title="Remove Option"
                                        >
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                            </svg>
                                        </button>
                                    )}
                                </div>
                            );
                        })}
                        
                        {/* Add Option Button */}
                        <button 
                            onClick={() => addOption(q.id)} 
                            className="text-slate-500 hover:text-blue-600 font-medium py-1 transition-colors text-sm mt-2 ml-10 flex items-center gap-1"
                        >
                            + Add another option
                        </button>
                    </div>

                    {/* Delete Question Button */}
                    <div className="mt-8 pt-4 border-t border-slate-100 flex justify-end">
                        <button 
                            onClick={() => removeQuestion(q.id)} 
                            disabled={questions.length === 1} 
                            className="text-slate-400 hover:text-red-500 disabled:opacity-30 disabled:hover:text-slate-400 transition-colors"
                            title="Delete Question"
                        >
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                        </button>
                    </div>
                </div>
            ))}

            {/* Add New Question Button */}
            <button 
                onClick={addQuestion} 
                className="flex items-center gap-2 bg-white border border-slate-300 text-slate-700 px-6 py-3 rounded-full font-bold shadow-sm hover:bg-slate-50 hover:text-blue-600 transition-all"
            >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Add Question
            </button>
        </div>
    );
};

export default SingleChoice;