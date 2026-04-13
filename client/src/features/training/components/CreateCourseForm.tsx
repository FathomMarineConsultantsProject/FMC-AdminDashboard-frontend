
import { useState } from 'react';
import CreateCourseStep1 from '../helper/CreateCourseStep1';
import CreateCourseStep2 from '../helper/CreateCourseStep2';
import { CreatedContent } from '../types';

const CreateCourseForm = () => {
    // 1. Wizard State
    const [step, setStep] = useState<1 | 2>(1);
    
    // 2. Holds the array of database records (slots) created in Step 1
    const [createdContents, setCreatedContents] = useState<CreatedContent[]>([]);

    // 3. The Handshake: Step 1 calls this when it successfully saves to the DB
    const handleStep1Success = (contentsFromBackend: CreatedContent[]) => {
        setCreatedContents(contentsFromBackend); 
        setStep(2); 
    };

    return (
        <div className="space-y-6">
            {/* Progress Bar */}
            <div className="flex border-b border-slate-200 pb-4">
                <div className={`font-bold mr-6 flex items-center gap-2 ${step === 1 ? 'text-blue-600' : 'text-green-600'}`}>
                    <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs text-white ${step === 1 ? 'bg-blue-600' : 'bg-green-500'}`}>
                        {step === 1 ? '1' : '✓'}
                    </span>
                    Course Framework
                </div>
                <div className={`font-bold flex items-center gap-2 ${step === 2 ? 'text-blue-600' : 'text-slate-400'}`}>
                    <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs text-white ${step === 2 ? 'bg-blue-600' : 'bg-slate-300'}`}>
                        2
                    </span>
                    Upload & Attach Media
                </div>
            </div>

            {/* Step Rendering */}
            {step === 1 && <CreateCourseStep1 onSuccess={handleStep1Success} />}
            {step === 2 && <CreateCourseStep2 contents={createdContents} />}
        </div>
    );
};

export default CreateCourseForm;