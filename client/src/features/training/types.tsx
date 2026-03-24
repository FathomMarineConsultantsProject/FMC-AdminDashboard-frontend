

export interface SingleTrainingData {
    title: string;
    description: string;
    department: string;
    courseTitle?: string;
    platform: string;
}

export interface CourseData {
    title: string;
    description: string;
    department: string;
    predefinedCourse?: string;
}

export interface CourseModule {
    id: string;
    title: string;
    description: string;
    contentType: string;
    file: File | null;
}

export interface CreateMeetingPayload {
    title: string;
    description?: string;
    department: string;
    course_title?: string;
    scheduled_at: string;     
    duration_minutes: number; 
    priority: string;
    meeting_type: string;     
    platform: string;         
    send_invitations: boolean; 
    attendees: string[];
    company_id?: string;
}

export interface MeetingFilterParams{
    type?: 'all' | 'upcoming' | 'past';
    page?: number;
    limit?: number;
}

export interface MeetingHistoryResponse {
    user_id: string | number;
    type: string;
    page: number;
    limit: number;
    total: number;
    items: any[];
}