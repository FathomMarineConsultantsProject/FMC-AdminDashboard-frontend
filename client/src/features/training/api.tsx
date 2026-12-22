import api from "../../config/axios";
import axios from "axios";
import type {
    CourseCommentRecord,
    CreateCommentPayload
} from './helper/CourseComments';

import type {
    CourseReviewRecord,
    CourseRatingSummary,
    SaveCourseReviewPayload
} from './helper/CourseRating';
import { CreateMeetingPayload, SingleTrainingData, CourseData, CourseModule, MeetingFilterParams, MeetingHistoryResponse, CoursePayload, FetchCoursesResponse } from "./types";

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
        console.log("google status is ", response);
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

// --- ZOOM INTEGRATION ---
export const checkZoomStatus = async () => {
    try {
        const response = await api.get('/integrations/zoom/status');
        return response.data;
    } catch (error) {
        console.error("Zoom status error:", error);
        throw error;
    }
}

export const getZoomConnectUrl = async () => {
    try {
        const response = await api.get('/integrations/zoom/connect?mode=json');
        return response.data;
    } catch (error) {
        console.error("Zoom connect error:", error);
        throw error;
    }
}

// --- MS TEAMS INTEGRATION ---
export const checkTeamsStatus = async () => {
    try {
        const response = await api.get('/integrations/teams/status');
        console.log("Teams status check ", response);
        return response.data;
    } catch (error) {
        console.error("Teams status error:", error);
        throw error;
    }
}

export const getTeamsConnectUrl = async () => {
    try {
        const response = await api.get('/integrations/teams/connect?mode=json');
        console.log("Teams connect URL ", response);
        return response.data;
    } catch (error) {
        console.error("Teams connect error:", error);
        throw error;
    }
}

//get meetings for the user based on its id and with pagination
export const fetchUserMeetingsHistory = async ( userId: string | number, params?: MeetingFilterParams): Promise<MeetingHistoryResponse> => {
    try {
        const queryParams = {
            type: params?.type || 'all',
            page: params?.page || 1,
            limit: params?.limit || 20
        };

        const response = await api.get(`/meetings/user/${userId}`,{
            params: queryParams
        });
        
        return response.data;
    } catch (error:unknown) {
        if(axios.isAxiosError(error))
        {
            console.error("Fetch meeting history error", error.response?.data);
        }
        else
        {
            console.error("An unexpected error occured", error);
        }
        throw error;
    }
}

//fetch a single meeting by id
export const fetchMeetingById = async(meetingId: string | number)=>{
    try {
        const response = await api.get(`/meetings/${meetingId}`);
        return response.data;
    } catch (error: unknown) {
        if(axios.isAxiosError(error))
        {
            console.error("Fetch SingleMeetingError", error.response?.data);
        }
        throw error;
    }
}

// 1. Create the text record
export const createTrainingOutline = async (payload: CoursePayload) => {
    try {
        const response = await api.post('/api/courses', payload);
        return response.data;
    } catch (error) {
        console.error("Error creating training outline:", error);
        throw error;
    }
};

// 2. Fetch description by ID (for Step 2 verification)
export const fetchTrainingById = async (id: string | number) => {
    const response = await api.get(`/training/single/${id}`);
    return response.data;
};

// 3. Upload the file to that ID
export const uploadContentFile = async (contentId: string | number, file: File) => {
    try {
        const formData = new FormData();
        formData.append('file', file);
        const response = await api.post(`/api/curses/contents/${contentId}/file`, formData,{
            headers:{
                'Content-Type':'multipart/form-data'
            }
        });
        return response.data;
    } catch (error) {
        console.error(`Error uploading file for content ID ${contentId}:`, error);
    }
    
};



//Upload files for a specific module
export const uploadCourseMedia = async (courseId: string | number, contentId: string | number, files: File[]) => {
    const formData = new FormData();
    // Append multiple files
    files.forEach(file => formData.append('files', file));

    // Matches your Postman screenshot exactly
    const response = await api.post(`/api/courses/${courseId}/contents/${contentId}/media`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
};

export const replaceCourseMedia = async (
    courseId: string | number,
    contentId: string | number,
    mediaFileId: string | number,
    file: File
) => {
    const formData = new FormData();

    formData.append('file', file);

    const response = await api.put(
        `/api/courses/${courseId}/contents/${contentId}/media/${mediaFileId}`,
        formData,
        {
            headers: { 'Content-Type': 'multipart/form-data' }
        }
    );

    return response.data;
};
//  Save URL / YouTube Links
export const saveContentUrl = async (courseId: string | number, contentId: string | number, url: string) => {
    const response = await api.put(`/api/courses/${courseId}/contents/${contentId}/url`, { url }, {
        headers: { 'Content-Type': 'application/json' }
    });
    return response.data;
};

//Fetching all courses
export const fetchAllCourses = async(): Promise<FetchCoursesResponse> => {
    try {
        const response = await api.get('/api/courses');
        return response.data;
    } catch (error) {
        console.error("Error fetching all courses:", error);
        throw error;
    }
}

// --- NEW APIs FOR EDITING ---

export const fetchCourseById = async (courseId: string | number) => {
    try {
        const response = await api.get(`/api/courses/${courseId}`);
        console.log("Course data: ", response);
        return response.data;
    } catch (error) {
        console.error("Error fetching course:", error);
        throw error;
    }
};

export interface CourseAssessmentLink {
    assessment: { assessment_id: string; title: string; is_published: boolean } | null;
    can_generate: boolean;
    can_manage: boolean;
    can_take: boolean;
    completed: boolean;
    locked_reason: string | null;
}

export const fetchCourseAssessment = async (courseId: string): Promise<CourseAssessmentLink> => {
    const response = await api.get(`/api/courses/${courseId}/assessment`);
    return response.data;
};

export const generateCourseAssessment = async (courseId: string, settings: {
    assessment_type: 'mcq_single' | 'mcq_multiple' | 'subjective';
    question_count: number;
    difficulty_level: 'easy' | 'medium' | 'hard';
}) => {
    const response = await api.post(`/api/courses/${courseId}/generate-assessment`, settings);
    return response.data as { questions: import('../assessments/types').GeneratedAssessmentQuestion[] };
};

export const updateCourseOutline = async (courseId: string | number, payload: CoursePayload) => {
    try {
        
        const response = await api.put(`/api/courses/${courseId}`, payload);
        return response.data;
    } catch (error) {
        console.error("Error updating course:", error);
        throw error;
    }
};

// Delete a specific content slot (and its media)
export const deleteCourseContent = async (courseId: string, contentId: string) => {
    const token = localStorage.getItem('token');
    const response = await fetch(`https://fmc-lms-backend.vercel.app/api/courses/${courseId}/contents/${contentId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!response.ok) throw new Error("Failed to delete content slot");
    return response.json();
};

// Delete ONLY the physical media file attached to a slot
export const deleteCourseMedia = async (courseId: string, contentId: string, mediaId: string) => {
    const token = localStorage.getItem('token');
    const response = await fetch(`https://fmc-lms-backend.vercel.app/api/courses/${courseId}/contents/${contentId}/media/${mediaId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!response.ok) throw new Error("Failed to delete media file");
    return response.json();
};

// Delete the entire course/training
export const deleteCourse = async (courseId: string) => {
    const token = localStorage.getItem('token');
    const response = await fetch(`https://fmc-lms-backend.vercel.app/api/courses/${courseId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!response.ok) throw new Error("Failed to delete the course");
    return response.json();
};

//Fetch the individual media file using presigned url
export const fetchMediaSignedUrl = async(mediaFileId: string)=>{
    
    try {
        const response = await api.get(`https://fmc-lms-backend.vercel.app/api/courses/media/${mediaFileId}/url`);
        if(!response)
        {
            return null;
        }
        return response.data;
    } catch (error) {
        console.error("Error fetching the signed URL: ",error);
        throw error;
    }
}

// POST -  Mark course as completed
export const markCourseCompletionStatus = async(courseId: string)=>{
    try {
        const response = await api.post(`/api/courses/${courseId}/complete`);
        return response.data;
    } catch (error) {
        console.error("Error making the course complete ", error);
        throw error;
    }
}

//GET - Check if course is complete
export const getCourseCompletionStatus = async(courseId: string)=>{
    try {
        const response = await api.get(`/api/courses/${courseId}/completion-status`);
        return response.data;
    } catch (error) {
        console.error("Error marking course complete: ", error);
        throw error;
    }
}


export const updateRanks = async (courseId: string | number, selectedRanks: string[]) => {
    try {
        const response = await api.put(`/api/courses/${courseId}`, {
        
            ranks: selectedRanks      
        });

        return response.data;
    } catch (error) {
        console.error("Error updating ranks:", error);
        throw error;
    }
    
};

// Assign a course to multiple ships
export const assignCourseToShips = async (courseId: string | number, shipIds: number[]) => {
    const token = localStorage.getItem('token');
    const response = await fetch(`https://fmc-lms-backend.vercel.app/api/courses/${courseId}/assign-to-ships`, {
        method: 'POST',
        headers: { 
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ shipIds })
    });
    
    if (!response.ok) {
        // Optionally parse the response to get the exact backend error message
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || "Failed to assign course to ships");
    }
    
    return response.json();
};

export const generateCourseDescription = async (title: string) => {
    try {
        const response = await api.post('/ai/generate-description', { title });
        return response.data;
    } catch (error: any) {
        console.error("Error generating course description:", error);
        throw new Error(error.response?.data?.error || "Failed to generate course description. Please try again.");
    }
};

export const generateCurriculumTOC = async (title: string, description?: string) => {
    try {
        const response = await api.post('/ai/generate-toc', { title, description });
        return response.data;
    } catch (error: any) {
        console.error("Error generating TOC:", error);
        throw new Error(error.response?.data?.error || "Failed to generate curriculum. Please try again.");
    }
};


//======================================================

// ============================================================
// COURSE ENGAGEMENT - RESPONSE TYPES
// ============================================================

export interface CourseEngagementResponse {
    success: boolean;
    message: string;
}

export interface CourseCommentResponse
    extends CourseEngagementResponse {

    comment: CourseCommentRecord;
}

export interface CourseCommentsResponse
    extends CourseEngagementResponse {

    total_comments: number;
    comments: CourseCommentRecord[];
}

export interface CourseCommentRepliesResponse
    extends CourseEngagementResponse {

    total_replies: number;
    replies: CourseCommentRecord[];
}

export interface DeleteCourseCommentResponse
    extends CourseEngagementResponse {

    deleted_count: number;
}

export interface CourseReviewResponse
    extends CourseEngagementResponse {

    review: CourseReviewRecord;
}

export interface MyCourseReviewResponse
    extends CourseEngagementResponse {

    review: CourseReviewRecord | null;
    can_review: boolean;
}

export interface CourseReviewsResponse
    extends CourseEngagementResponse {

    total_reviews: number;
    reviews: CourseReviewRecord[];
}

export interface CourseRatingSummaryResponse
    extends CourseEngagementResponse {

    data: CourseRatingSummary;
}

export interface CourseReviewFilters {

    rating?: 1 | 2 | 3 | 4 | 5;

    sort?: 'latest' | 'oldest' | 'highest' | 'lowest';
}


// ============================================================
// COURSE COMMENTS APIs
// ============================================================


// ============================================================
// 1. CREATE COURSE COMMENT OR REPLY
// POST /api/courses/:courseId/comments
// ============================================================

export const createCourseComment = async (
    courseId: string | number,
    payload: CreateCommentPayload
): Promise<CourseCommentResponse> => {

    try {

        const response = await api.post<CourseCommentResponse>(
            `/api/courses/${courseId}/comments`,
            payload
        );

        return response.data;

    } catch (error) {

        console.error(
            "Error creating course comment:",
            error
        );

        throw error;
    }
};


// ============================================================
// 2. FETCH ALL COURSE COMMENTS
// GET /api/courses/:courseId/comments
// ============================================================

export const fetchCourseComments = async (
    courseId: string | number
): Promise<CourseCommentsResponse> => {

    try {

        const response = await api.get<CourseCommentsResponse>(
            `/api/courses/${courseId}/comments`
        );

        return response.data;

    } catch (error) {

        console.error(
            "Error fetching course comments:",
            error
        );

        throw error;
    }
};


// ============================================================
// 3. FETCH ALL COMMENT REPLIES
// GET /api/courses/:courseId/comments/:commentId/replies
// ============================================================

export const fetchCourseCommentReplies = async (
    courseId: string | number,
    commentId: string | number
): Promise<CourseCommentRepliesResponse> => {

    try {

        const response = await api.get<CourseCommentRepliesResponse>(
            `/api/courses/${courseId}/comments/${commentId}/replies`
        );

        return response.data;

    } catch (error) {

        console.error(
            "Error fetching course comment replies:",
            error
        );

        throw error;
    }
};


// ============================================================
// 4. UPDATE COURSE COMMENT OR REPLY
// PATCH /api/courses/:courseId/comments/:commentId
// ============================================================

export const updateCourseComment = async (
    courseId: string | number,
    commentId: string | number,
    commentText: string
): Promise<CourseCommentResponse> => {

    try {

        const response = await api.patch<CourseCommentResponse>(
            `/api/courses/${courseId}/comments/${commentId}`,
            {
                comment_text: commentText
            }
        );

        return response.data;

    } catch (error) {

        console.error(
            "Error updating course comment:",
            error
        );

        throw error;
    }
};


// ============================================================
// 5. DELETE COURSE COMMENT OR REPLY
// DELETE /api/courses/:courseId/comments/:commentId
// ============================================================

export const deleteCourseComment = async (
    courseId: string | number,
    commentId: string | number
): Promise<DeleteCourseCommentResponse> => {

    try {

        const response = await api.delete<DeleteCourseCommentResponse>(
            `/api/courses/${courseId}/comments/${commentId}`
        );

        return response.data;

    } catch (error) {

        console.error(
            "Error deleting course comment:",
            error
        );

        throw error;
    }
};



// ============================================================
// COURSE RATINGS & REVIEWS APIs
// ============================================================


// ============================================================
// 6. CREATE OR UPDATE COURSE RATING AND REVIEW
// PUT /api/courses/:courseId/reviews/me
// ============================================================

export const upsertCourseReview = async (
    courseId: string | number,
    payload: SaveCourseReviewPayload
): Promise<CourseReviewResponse> => {

    try {

        const response = await api.put<CourseReviewResponse>(
            `/api/courses/${courseId}/reviews/me`,
            payload
        );

        return response.data;

    } catch (error) {

        console.error(
            "Error saving course rating and review:",
            error
        );

        throw error;
    }
};


// ============================================================
// 7. FETCH LOGGED-IN USER'S COURSE REVIEW
// GET /api/courses/:courseId/reviews/me
// ============================================================

export const fetchMyCourseReview = async (
    courseId: string | number
): Promise<MyCourseReviewResponse> => {

    try {

        const response = await api.get<MyCourseReviewResponse>(
            `/api/courses/${courseId}/reviews/me`
        );

        return response.data;

    } catch (error) {

        console.error(
            "Error fetching user's course review:",
            error
        );

        throw error;
    }
};


// ============================================================
// 8. FETCH ALL COURSE REVIEWS
// GET /api/courses/:courseId/reviews
// ============================================================

export const fetchCourseReviews = async (
    courseId: string | number,
    filters?: CourseReviewFilters
): Promise<CourseReviewsResponse> => {

    try {

        const response = await api.get<CourseReviewsResponse>(
            `/api/courses/${courseId}/reviews`,
            {
                params: filters
            }
        );

        return response.data;

    } catch (error) {

        console.error(
            "Error fetching course reviews:",
            error
        );

        throw error;
    }
};


// ============================================================
// 9. DELETE LOGGED-IN USER'S RATING AND REVIEW
// DELETE /api/courses/:courseId/reviews/me
// ============================================================

export const deleteMyCourseReview = async (
    courseId: string | number
): Promise<CourseEngagementResponse> => {

    try {

        const response = await api.delete<CourseEngagementResponse>(
            `/api/courses/${courseId}/reviews/me`
        );

        return response.data;

    } catch (error) {

        console.error(
            "Error deleting user's course review:",
            error
        );

        throw error;
    }
};


// ============================================================
// 10. FETCH COURSE RATING SUMMARY
// GET /api/courses/:courseId/ratings/summary
// ============================================================

export const fetchCourseRatingSummary = async (
    courseId: string | number
): Promise<CourseRatingSummaryResponse> => {

    try {

        const response = await api.get<CourseRatingSummaryResponse>(
            `/api/courses/${courseId}/ratings/summary`
        );

        return response.data;

    } catch (error) {

        console.error(
            "Error fetching course rating summary:",
            error
        );

        throw error;
    }
};


// ============================================================
// 11. ADMIN REVIEW MODERATION
// DELETE /api/courses/:courseId/reviews/:reviewId
// ============================================================

export const moderateCourseReview = async (
    courseId: string | number,
    reviewId: string | number
): Promise<CourseEngagementResponse> => {

    try {

        const response = await api.delete<CourseEngagementResponse>(
            `/api/courses/${courseId}/reviews/${reviewId}`
        );

        return response.data;

    } catch (error) {

        console.error(
            "Error moderating course review:",
            error
        );

        throw error;
    }
};