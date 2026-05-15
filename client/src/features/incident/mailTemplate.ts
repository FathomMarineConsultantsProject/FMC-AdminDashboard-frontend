import { IncidentList } from './types';

export const generateTrainingMailto = (inc: IncidentList): string => {
    // Define the recipient
    const sendTo = "contact@fathommarineconsultants.com"; 
    
    //  Define the Subject
    const subject = `Training Program Request: ${inc.title}`;
    
    //  Build the Template Body
    const body = `Hello Training Team,

We would like to request the creation of a new learning module/training program based on a recent incident. 

Here are the details from the incident report:
--------------------------------------------------
Title: ${inc.title}
Type: ${inc.incidentType}
Severity: ${inc.severity}
Location: ${inc.location}
Date Reported: ${new Date(inc.reportedAt).toLocaleDateString('en-US')}

Incident Description:
${inc.description}
--------------------------------------------------

Could you please advise on the next steps to get this converted into a training module for the crew?

Best regards,
[Your Name / Title]`;

    // Return the fully encoded link
    return `mailto:${sendTo}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
};