import { useState, useEffect } from 'react';
import Pusher from 'pusher-js';
import { ChatSidebar } from '@/features/chat/ChatSidebar';
import { ChatWindow } from '@/features/chat/ChatWindow';
import { Conversation, Message } from '@/features/chat/types';
import { fetchMyConversations, fetchMessages, sendMessage, startDirectChat } from '@/features/chat/api';
import { PlatformIntegration } from '@/features/chat/PlatformIntegration';
import { EmergencyComms } from '@/features/chat/EmergencyComms';
const TeamChat = () => {
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [messages, setMessages] = useState<Message[]>([]);
    const [activeRoomId, setActiveRoomId] = useState<string>('');
    const [isLoading, setIsLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'live' | 'integration' | 'emergency'>('live');

    // We rely on the username stored in localStorage to detect if a message is "ours"
    const myUserName = localStorage.getItem('username') || '';

    const companyId = localStorage.getItem('company_id');

    const showSubscriptionMessage =
        companyId === '0f1f99ce-3b0e-4d22-b5a2-b9f72dba023e';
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
                    setActiveRoomId(mappedConvs[0].id);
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
                    isMine: m.sender_name === myUserName
                }));
                setMessages(mappedMessages);

                // Clear unread badge in sidebar since we just opened it
                setConversations(prev => prev.map(c =>
                    c.id === activeRoomId ? { ...c, unreadCount: 0, lastMessage: 'No recent activity' } : c
                ));

                // Initialize WebSockets for Live Chat
                Pusher.logToConsole = false;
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
                {showSubscriptionMessage && (
                    <div className="bg-amber-50 border border-amber-200 rounded-lg px-4 py-3 mb-6">
                        <p className="text-sm font-semibold text-amber-900">
                            Subscription Expiring
                        </p>

                        <p className="text-sm text-amber-700 mt-1">
                            Your subscription will expire on <strong>9th October</strong>.
                        </p>
                    </div>
                )}
                <div className="flex bg-white rounded-lg p-1 border border-slate-200 shadow-sm w-full">
                    <button
                        onClick={() => setActiveTab('live')}
                        className={`flex-1 py-2 text-sm font-bold rounded-md transition-all ${activeTab === 'live'
                            ? 'bg-white text-slate-900 shadow-sm border border-slate-100'
                            : 'text-slate-500 hover:text-slate-700'
                            }`}
                    >
                        Live Chat
                    </button>
                    <button
                        onClick={() => setActiveTab('integration')}
                        className={`flex-1 py-2 text-sm font-bold rounded-md transition-all ${activeTab === 'integration'
                            ? 'bg-white text-slate-900 shadow-sm border border-slate-100'
                            : 'text-slate-500 hover:text-slate-700'
                            }`}
                    >
                        Platform Integration
                    </button>
                    <button
                        onClick={() => setActiveTab('emergency')}
                        className={`flex-1 py-2 text-sm font-bold rounded-md transition-all ${activeTab === 'emergency'
                            ? 'bg-white text-slate-900 shadow-sm border border-slate-100'
                            : 'text-slate-500 hover:text-slate-700'
                            }`}
                    >
                        Emergency Comms
                    </button>
                </div>

                {activeTab === 'live' && (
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
                )}

                {activeTab === 'integration' && (
                    <PlatformIntegration />
                )}

                {activeTab === 'emergency' && (
                    <EmergencyComms />
                )}

            </div>
        </div>
    );
};

export default TeamChat;