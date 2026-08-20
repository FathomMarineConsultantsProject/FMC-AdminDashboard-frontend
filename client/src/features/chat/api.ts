
import api from "@/config/axios"; 

export interface ChatUserSearchResult {
    user_id: number;
    full_name: string;
    rank: string;
}
export interface BackendConversation {
    id: string;
    type: 'direct' | 'group' | 'ship';
    name: string | null;
    updated_at: string;
    last_read_at: string;
    unread_count: number;
    other_user_name?: string; 
}

export interface BackendMessage {
    id: string;
    conversation_id: string;
    sender_id: number;
    content: string;
    message_type: string;
    created_at: string;
    sender_name: string;
}


//  Fetch Inbox (All Conversations)
export const fetchMyConversations = async (): Promise<BackendConversation[]> => {
    try {
        const response = await api.get('/chat/conversations');
        return response.data;
    } catch (error) {
        console.error("Error fetching conversations:", error);
        throw error;
    }
};

//  Fetch Message History for a specific room
export const fetchMessages = async (conversationId: string): Promise<BackendMessage[]> => {
    try {
        const response = await api.get(`/chat/messages/${conversationId}`);
        return response.data;
    } catch (error) {
        console.error("Error fetching messages:", error);
        throw error;
    }
};

//  Send a New Message
export const sendMessage = async (conversationId: string, content: string): Promise<BackendMessage> => {
    try {
        const response = await api.post('/chat/message', {
            conversation_id: conversationId,
            content: content,
            message_type: 'text' 
        });
        return response.data;
    } catch (error) {
        console.error("Error sending message:", error);
        throw error;
    }
};

// Start a 1-on-1 Direct Chat with a user
export const startDirectChat = async (targetUserId: number) => {
    try {
        const response = await api.post('/chat/direct', {
            target_user_id: targetUserId
        });
        // Returns { conversation_id: "uuid", is_new: boolean }
        return response.data; 
    } catch (error: any) {
        const errorMessage = error.response?.data?.error || "Failed to create chat";
        throw new Error(errorMessage);
    }
};


// Search for New Users to Message
export const searchChatUsers = async (query: string): Promise<ChatUserSearchResult[]> => {
    try {
        const response = await api.get(`/chat/users/search?q=${encodeURIComponent(query)}`);
        return response.data;
    } catch (error) {
        console.error("Error searching users:", error);
        return [];
    }
};