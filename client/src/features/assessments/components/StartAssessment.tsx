import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { getAssessmentById } from '../api'
import { AssessmentQuestionDetail } from '../types';
const StartAssessment = () => {
    const navigate = useNavigate();
    //state
    const [isLoading, setIsLoading] = useState(false);
    const [isSubmit, setIsSubmit] = useState(false);
    const [questions, setQuestions] = useState<AssessmentQuestionDetail | []>([]);
    const [message, setMessage] = useState<{ text: string, type: 'success' | 'error' } | null>(null);
    //Fetching question and answer
    useEffect(()=>{
        const getQuestions=async()=>{
            if(!assessmentId)
            {
                return;
            }
            setIsLoading(true);
            try {
                const data = await getAssessmentById(id);
                
                setQuestions(data.questions);
                
            } catch (error) {
                console.error(error);
                setMessage({ text: "Failed to load assessment data.", type: "error" });
            }
        }
        getQuestions();
    })
  return (
    <div>
        <div>
            <h1>Start Assessment</h1>
        </div>
    </div>
  )
}

export default StartAssessment