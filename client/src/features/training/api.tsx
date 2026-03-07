import api from "../../config/axios";
import axios from "axios";
import { CreateMeetingPayload, SingleTrainingData, CourseData, CourseModule } from "./types";


//create Meeting
export const createMeeting = async(payload:CreateMeetingPayload) =>{
    try {
        const response = await api.post('/meetings', payload, {
            headers: {
                'Content-Type': 'application/json'
            }
        });
        return response.data;
    } catch (error:unknown) {
        if (axios.isAxiosError(error)) {
            console.error("Detailed Backend Error:", error.response?.data);
        } else {
            console.error("An unexpected error occurred:", error);
        }
        
        throw error;
    }
}

//Create single Training
export const uploadSingleTraining = async(data: SingleTrainingData, file: File | null) =>{
    try {
        const formData = new FormData();

        formData.append('title', data.title);
        formData.append('description', data.description);
        formData.append('department' , data.department);
        if(data.courseTitle)
        {
            formData.append('courseTitle' , data.courseTitle);
        }
        formData.append('platform', data.platform);

        if(file)
        {
            formData.append('file', file);
        }
        const response = await api.post('/training/single',formData);
        return response.data;
    } catch (error) {
        console.error("Error uploading single training:", error);
        throw error;
    }
}

//Create courses
export const createCourse = async(courseData: CourseData, modules: CourseModule[])=>{
    try {
        const formData = new FormData();

        formData.append('title', courseData.title);
        formData.append('description', courseData.description);
        formData.append('department', courseData.department);
        if (courseData.predefinedCourse) formData.append('predefinedCourse', courseData.predefinedCourse);

        modules.forEach((module, index)=>{
            formData.append(`modules[${index}][id]`, module.id);
            formData.append(`modules[${index}][title]`, module.title);
            formData.append(`modules[${index}][description]`, module.description);
            formData.append(`modules[${index}][contentType]`, module.contentType);

            // Append the specific file for this module if it exists
            if (module.file) {
                formData.append(`modules[${index}][file]`, module.file);
            }
        });
        const response = await api.post('/training/courses', formData);
        return response.data;
    } catch (error) {
        console.error("Error creating course:", error);
        throw error;
    }
}

//Check if current user has google account
export const checkGoogleStatus = async()=>{
    try {
        const response = await api.get('/integrations/google/status');
        return response.data;
    }catch (error:unknown) {
        if (axios.isAxiosError(error)) {
            console.error("Detailed Backend Error:", error.response?.data);
        } else {
            console.error("An unexpected error occurred:", error);
        }
        
        throw error;
    }
}

export const getGoogleConnectUrl = async() => {
    try {
        const response = await api.get('/integrations/google/connect?mode=json');
        return response.data;
    }catch (error:unknown) {
        if (axios.isAxiosError(error)) {
            console.error("Detailed Backend Error:", error.response?.data);
        } else {
            console.error("An unexpected error occurred:", error);
        }
        
        throw error;
    }
}