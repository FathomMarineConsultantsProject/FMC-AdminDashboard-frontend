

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

export interface MeetingFilterParams {
    type?: 'all' | 'upcoming' | 'past';
    page?: number;
    limit?: number;
}

// 1. Define what a single meeting looks like based on your backend database
export interface MeetingItem {
    id: string | number;
    title: string;
    description?: string;
    start_time?: string;
    platform?: string;
    join_url?: string;
    status?: string;
}

// 2. Update your History Response to use the new type
export interface MeetingHistoryResponse {
    user_id: string | number;
    type: string;
    page: number;
    limit: number;
    total: number;
    items: MeetingItem[];
}

export interface ModuleOutline {
    title: string;
    description: string;
    contentType: 'video_file' | 'ppt' | 'image' | 'document' | 'youtube'
}

export interface CreateModule extends ModuleOutline {
    id: string;
}

// Matches what we send to the backend in Step 1
export interface CoursePayload {
    title: string;
    description: string;
    department: string;
    predefined_course_title: string | null;
    content_mode: string;
    contents: {
        id?: string;
        content_title: string;
        content_description: string;
        content_type: string;
        sort_order: number;
        youtube_url?: string;
    }[];
}

// Matches the JSON response the backend sends back

export interface CourseContentMedia {
    course_content_id?: string;
    media_file_id: string;
    original_file_name?: string;
    stored_file_name?: string;
    file_type?: string;
    mime_type?: string;
    file_size_bytes?: number;
    storage_provider?: string;
    upload_status?: string;
    bucket_name?: string;
    object_key?: string;
    file_url?: string;
    region?: string;
}

export interface CreatedContent {
    id: string;
    course_id: string;
    content_title: string;
    content_description: string | null;
    content_type: string;
    youtube_url?: string | null;
    sort_order?: number;
    media?: CourseContentMedia[];
}


// This represents a single course/training card on the homepage
export interface CourseSummary {
    id: string;
    title: string;
    description: string;
    department: string;
    predefined_course_title: string | null;
    status: string;
    content_mode: 'course' | 'single_training';
    created_by: string;
    updated_by: string;
    created_at: string;
    updated_at: string;
    contents_count: number;
    ranks?: string[];
    ship_types?: string[];
}

// This represents the full JSON response from the backend
export interface FetchCoursesResponse {
    message: string;
    courses: CourseSummary[];
}

export interface RawBackendContent {
    id: string;
    content_type: string;
    content_title: string;
    content_description?: string | null;
    youtube_url?: string | null;
    media_id?: string;
    media?: Array<{
        id: string;
        media_file_id?: string;
        file_url?: string;
        file_path?: string;
    }>;
}
