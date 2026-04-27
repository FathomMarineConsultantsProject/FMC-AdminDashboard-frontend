import React from 'react'
import {useNavigate} from 'react-router-dom';

const CreateAssessment = () => {
    const navigate = useNavigate();
    const [assessmentTitle, setAssessmentTitle] = useState('');
    const [assessmentDescription, setAssessmentDescription] = useState('');

    const [questions, setQuestions] = useState<Question[]>([
        {id: crypto.randomUUID(), type: 'single', text:'', options:['Option 1'], correctOptions:[]}
    ]);
    
    //Add Questions
    const addQuestion = () =>{
        setQuestions([
            ...questions,{id: crypto.randomUUID, type:'single', text:'',options:['Option 1'], correctOptions: []}
        ]);
    };

    //Remove Questions
    const removeQuestion = (id:string) =>{
        if(questions.length ===1) return;
        setQuestions(questions.filter((q)=> q.id !== id))
    }

    //Update the questions
    const updateQuestion = (id: string, field: keyof Question, value: any) =>{
        setQuestions(questions.map(q => {
            if(q.id === id)
            {
                if(field ==='type')
                {
                    return {...q, [field]: value, correctOptions:[]};
                }
                return {...q, [field]: value};
            }
            return q;
        }));
    };

    //Add Options
    const addOption = (questionId: string) =>{
        setQuestions(questions.map(q=>{
            if(q.id === questionId)
            {
                return {...q,options:[...q.options, `Option ${q.options.length+1}`]}
            }
            return q;
        }))
    }


  return (
    <div>
        <div>
            <button onClick = {()=>navigate(-1)}>
                Back to Assessments
            </button>
        </div>
        <div>
            <h2>Create New Assessment</h2>
            <p>Add single choice, multiple choice, or subjective questions.</p>

            <div>
                
            </div>
        </div>
    </div>
  )
}

export default CreateAssessment