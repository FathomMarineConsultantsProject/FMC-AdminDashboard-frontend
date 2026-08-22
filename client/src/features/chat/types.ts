export interface Conversation {
    id: string;
    name: string;
    lastMessage: string;
    timeAgo: string;
    membersCount?: number;
    isActive?: boolean;
    unreadCount: number;
}

export interface Message {
    id: string;
    senderName: string;
    content: string;
    timestamp: string;
    isMine: boolean;
}