import { useState, useEffect } from 'react';
import Pusher from 'pusher-js';
import { ChatSidebar } from '@/features/chat/ChatSidebar';
import { ChatWindow } from '@/features/chat/ChatWindow';
import { Conversation, Message } from '@/features/chat/types';
import { fetchMyConversations, fetchMessages, sendMessage, startDirectChat } from '@/features/chat/api';

const TeamChat = () => {
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [messages, setMessages] = useState<Message[]>([]);
    const [activeRoomId, setActiveRoomId] = useState<string>('');
    const [isLoading, setIsLoading] = useState(true);

    // We rely on the username stored in localStorage to detect if a message is "ours"
    const myUserName = localStorage.getItem('username') || '';

    //  Initial Load: Fetch Inbox
    useEffect(() => {
        const loadConversations = async () => {
            try {
                const data = await fetchMyConversations();

                // Map Backend JSON to Frontend UI Interface
                const mappedConvs: Conversation[] = data.map(c => ({
                    id: c.id,
                    name: c.type === 'direct' ? (c.other_user_name || 'Unknown User') : (c.name || 'Group Chat'),
                    lastMessage: c.unread_count > 0 ? "New messages..." : "No recent activity",
                    timeAgo: new Date(c.updated_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                    unreadCount: c.unread_count,
                }));

                setConversations(mappedConvs);
                if (mappedConvs.length > 0) {
                    setActiveRoomId(mappedConvs[0].id); // Auto-select first chat
                }
            } catch (error) {
                console.error("Failed to load inbox", error);
            } finally {
                setIsLoading(false);
            }
        };
        loadConversations();
    }, []);

    //  Room Changed: Load Message History & Setup Pusher
    useEffect(() => {
        if (!activeRoomId) return;

        let channel: any = null;

        const loadRoomData = async () => {
            try {
                // Fetch PostgreSQL History
                const data = await fetchMessages(activeRoomId);
                const mappedMessages: Message[] = data.map(m => ({
                    id: m.id,
                    senderName: m.sender_name || 'Unknown',
                    content: m.content,
                    timestamp: new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                    isMine: m.sender_name === myUserName // If senderName matches our login, it's ours!
                }));
                setMessages(mappedMessages);

                // Clear unread badge in sidebar since we just opened it
                setConversations(prev => prev.map(c =>
                    c.id === activeRoomId ? { ...c, unreadCount: 0, lastMessage: 'No recent activity' } : c
                ));

                // Initialize WebSockets for Live Chat
                Pusher.logToConsole = false; // Set to true to debug WebSocket connection
                const pusher = new Pusher('fb32d6d37fec98034595', {
                    cluster: 'ap2'
                });

                // Subscribe specifically to the room we clicked on
                channel = pusher.subscribe(`conversation-${activeRoomId}`);

                channel.bind('new-message', (newBackendMsg: any) => {
                    const incomingMsg: Message = {
                        id: newBackendMsg.id,
                        senderName: newBackendMsg.sender_name || 'Unknown',
                        content: newBackendMsg.content,
                        timestamp: new Date(newBackendMsg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                        isMine: newBackendMsg.sender_name === myUserName
                    };

                    // Instantly append new message to the UI
                    setMessages(prev => {
                        // Prevent duplicates just in case
                        if (prev.some(m => m.id === incomingMsg.id)) return prev;
                        return [...prev, incomingMsg];
                    });
                });

            } catch (error) {
                console.error("Failed to load messages", error);
            }
        };

        loadRoomData();


        // Cleanup WebSockets when we switch rooms or leave the page
        return () => {
            if (channel) {
                channel.unbind_all();
                channel.unsubscribe();
            }
        };
    }, [activeRoomId, myUserName]);


    //  Send Message Handler
    const handleSendMessage = async (content: string) => {
        if (!activeRoomId) return;
        try {
            const sentMsg = await sendMessage(activeRoomId, content);

            // Add immediately to UI (Optimistic update)
            setMessages(prev => {
                if (prev.some(m => m.id === sentMsg.id)) return prev;
                return [...prev, {
                    id: sentMsg.id,
                    senderName: 'You',
                    content: sentMsg.content,
                    timestamp: new Date(sentMsg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                    isMine: true
                }];
            });
        } catch (error) {
            console.error("Failed to send message", error);
        }
    };

    //  Handle Starting a New Chat from the Directory Search
    const handleStartNewChat = async (targetUserId: number) => {
        try {
            // Hit the backend to find or create the chat room
            const response = await startDirectChat(targetUserId);

            // Re-fetch the inbox so the new conversation appears in the list!
            const rawConvs = await fetchMyConversations();
            setConversations(rawConvs.map(c => ({
                id: c.id,
                name: c.type === 'direct' ? (c.other_user_name || 'Unknown User') : (c.name || 'Group Chat'),
                lastMessage: c.unread_count > 0 ? "New messages..." : "No recent activity",
                timeAgo: new Date(c.updated_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                unreadCount: c.unread_count,
            })));

            // Switch the active view to our new chat room
            setActiveRoomId(response.conversation_id);

        } catch (error: any) {
            alert(error.message);
        }
    };


    const activeRoom = conversations.find(c => c.id === activeRoomId);

    if (isLoading) {
        return <div className="flex h-screen items-center justify-center">Loading Communications...</div>;
    }

    return (
        <div className="min-h-screen bg-slate-50/50 pt-6">
            <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6">

                <div>
                    <h1 className="text-2xl font-extrabold text-slate-900">Team Communication</h1>
                    <p className="text-sm text-slate-500 mt-1">Multi-platform maritime communication system</p>
                </div>

                <div className="flex bg-white rounded-lg p-1 border border-slate-200 shadow-sm w-full">
                    <button className="flex-1 py-2 text-sm font-bold bg-white text-slate-900 rounded-md shadow-sm border border-slate-100">Live Chat</button>
                    <button className="flex-1 py-2 text-sm font-medium text-slate-500 hover:text-slate-700">Platform Integration</button>
                    <button className="flex-1 py-2 text-sm font-medium text-slate-500 hover:text-slate-700">Emergency Comms</button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-1">
                        <ChatSidebar
                            conversations={conversations}
                            activeId={activeRoomId}
                            onSelect={setActiveRoomId}
                            onStartNewChat={handleStartNewChat} 
                        />
                    </div>

                    <div className="lg:col-span-2">
                        {activeRoom ? (
                            <ChatWindow
                                roomName={activeRoom.name}
                                messages={messages}
                                onSendMessage={handleSendMessage}
                            />
                        ) : (
                            <div className="bg-white border border-slate-200 rounded-2xl flex items-center justify-center h-[700px] shadow-sm text-slate-500">
                                Select a conversation to start messaging
                            </div>
                        )}
                    </div>
                </div>

            </div>
        </div>
    );
};

export default TeamChat;