import React, { useState, useEffect } from 'react';
import { Search, MessageSquare, PlusCircle } from 'lucide-react';
import { Conversation } from './types';
import { searchChatUsers, ChatUserSearchResult } from './api';

interface ChatSidebarProps {
    conversations: Conversation[];
    activeId: string;
    onSelect: (id: string) => void;
    onStartNewChat: (userId: number) => void; // <-- New prop added!
}

export const ChatSidebar: React.FC<ChatSidebarProps> = ({ conversations, activeId, onSelect, onStartNewChat }) => {
    const [searchQuery, setSearchQuery] = useState("");
    const [apiUsers, setApiUsers] = useState<ChatUserSearchResult[]>([]);
    const [isSearchingAPI, setIsSearchingAPI] = useState(false);

    // Filter local active conversations
    const filteredConversations = conversations.filter(c => 
        c.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    // Debounced API Search for Global Company Directory
    useEffect(() => {
        if (searchQuery.trim().length < 2) {
            setApiUsers([]);
            return;
        }

        // Wait 500ms after the user stops typing to hit the API (saves bandwidth!)
        const delay = setTimeout(async () => {
            setIsSearchingAPI(true);
            const results = await searchChatUsers(searchQuery);
            setApiUsers(results);
            setIsSearchingAPI(false);
        }, 500);

        return () => clearTimeout(delay);
    }, [searchQuery]);

    return (
        <div className="bg-white border border-slate-200 rounded-2xl flex flex-col h-[700px] overflow-hidden shadow-sm">
            <div className="p-4 border-b border-slate-100 bg-slate-50 space-y-4">
                <div className="flex items-center gap-2 text-slate-800">
                    <MessageSquare className="w-5 h-5" />
                    <h2 className="text-lg font-bold">Active Rooms</h2>
                </div>
                <div className="relative">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input 
                        type="text" 
                        placeholder="Search users or rooms..." 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-2 space-y-1">
                
                {/* 1. Show existing active chats */}
                {filteredConversations.map((conv) => (
                    <button
                        key={conv.id}
                        onClick={() => {
                            onSelect(conv.id);
                            setSearchQuery(""); // Clear search when selected
                        }}
                        className={`w-full text-left p-3 rounded-xl transition-colors ${
                            activeId === conv.id 
                            ? 'bg-blue-50 border border-blue-100' 
                            : 'hover:bg-slate-50 border border-transparent'
                        }`}
                    >
                        <div className="flex justify-between items-start mb-1">
                            <span className={`font-bold text-sm ${conv.unreadCount ? 'text-blue-700' : 'text-slate-800'}`}>
                                {conv.name}
                            </span>
                            <span className="text-[11px] text-slate-400 whitespace-nowrap ml-2">{conv.timeAgo}</span>
                        </div>
                        <div className="flex justify-between items-end">
                            <p className={`text-xs truncate pr-2 ${conv.unreadCount ? 'text-slate-800 font-semibold' : 'text-slate-500'}`}>
                                {conv.lastMessage}
                            </p>
                            {!!conv.unreadCount && conv.unreadCount > 0 && (
                                <span className="text-[10px] font-bold bg-red-500 text-white px-2 py-0.5 rounded-full whitespace-nowrap">
                                    {conv.unreadCount} New
                                </span>
                            )}
                        </div>
                    </button>
                ))}

                {/* 2. Show API Directory Results when searching */}
                {searchQuery.length >= 2 && (
                    <div className="mt-4 pt-4 border-t border-slate-100">
                        <span className="text-[10px] font-bold text-slate-400 px-3 uppercase tracking-wider">
                            Company Directory
                        </span>
                        
                        {isSearchingAPI && <div className="px-3 py-2 text-xs text-slate-500 italic">Searching database...</div>}
                        
                        {!isSearchingAPI && apiUsers.length === 0 && (
                            <div className="px-3 py-2 text-xs text-slate-500">No new users found.</div>
                        )}

                        {apiUsers.map(user => (
                            <button 
                                key={`api-${user.user_id}`}
                                onClick={() => {
                                    onStartNewChat(user.user_id);
                                    setSearchQuery(""); // Clear search
                                }}
                                className="w-full text-left p-3 mt-1 rounded-xl transition-colors hover:bg-blue-50 border border-transparent hover:border-blue-100 group flex items-center justify-between"
                            >
                                <div>
                                    <span className="font-bold text-slate-800 text-sm block">{user.full_name}</span>
                                    <span className="text-xs text-slate-500">{user.rank || 'Crew Member'}</span>
                                </div>
                                <PlusCircle className="w-4 h-4 text-blue-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                            </button>
                        ))}
                    </div>
                )}

            </div>
        </div>
    );
};