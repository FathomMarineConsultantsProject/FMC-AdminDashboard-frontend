
import  { useState } from 'react';
import SingleTrainingStep1 from '../helper/SingleTrainingStep1';
import SingleTrainingStep2 from '../helper/SingleTrainingStep2';

const SingleTrainingForm = () => {
    const [step, setStep] = useState<1 | 2>(1);
    
    // Updated to hold BOTH courseId and contentId
    const [trainingInfo, setTrainingInfo] = useState<{ courseId: string, contentId: string, title: string,description: string, contentType: string } | null>(null);

    const handleStep1Success = (courseId: string, contentId: string, title: string, description: string, contentType: string) => {
        setTrainingInfo({ courseId, contentId, title, description, contentType });
        setStep(2);
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4 bg-slate-50 p-4 rounded-xl border border-slate-100">
                <div className={`font-bold ${step === 1 ? 'text-blue-600' : 'text-green-600'}`}>
                    <span className="mr-2">{step === 1 ? '1' : '✓'}</span> Details
                </div>
                <div className="flex-1 h-0.5 bg-slate-200" />
                <div className={`font-bold ${step === 2 ? 'text-blue-600' : 'text-slate-400'}`}>
                    <span className="mr-2">2</span> Upload Media
                </div>
            </div>

            {step === 1 && <SingleTrainingStep1 onSuccess={handleStep1Success} />}
            
            {step === 2 && trainingInfo && (
                <SingleTrainingStep2 
                    courseId={trainingInfo.courseId} 
                    contentId={trainingInfo.contentId} 
                    title={trainingInfo.title}
                    description={trainingInfo.description} 
                    contentType={trainingInfo.contentType} 
                />
            )}
        </div>
    );
};

export default SingleTrainingForm;