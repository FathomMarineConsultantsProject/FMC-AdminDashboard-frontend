import React, { useRef, useEffect } from 'react';
import { Phone, ExternalLink } from 'lucide-react';
import { Message } from './types';
import { MessageInput } from './MessageInput';

interface ChatWindowProps {
    roomName: string;
    messages: Message[];
    onSendMessage: (content: string) => void;
}

export const ChatWindow: React.FC<ChatWindowProps> = ({ roomName, messages, onSendMessage }) => {
    const endOfMessagesRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        endOfMessagesRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    return (
        <div className="bg-white border border-slate-200 rounded-2xl flex flex-col h-[700px] overflow-hidden shadow-sm">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-white">
                <h2 className="text-xl font-extrabold text-slate-800">{roomName}</h2>
                <div className="flex gap-2">
                    {/* <button className="p-2 border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 transition">
                        <Phone className="w-4 h-4" />
                    </button>
                    <button className="p-2 border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 transition">
                        <ExternalLink className="w-4 h-4" />
                    </button> */}
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/50">
                {messages.map((msg) => (
                    <div 
                        key={msg.id} 
                        className={`flex flex-col max-w-[80%] ${msg.isMine ? 'ml-auto items-end' : 'mr-auto items-start'}`}
                    >
                        <div className={`px-4 py-3 rounded-2xl shadow-sm border ${
                            msg.isMine 
                            ? 'bg-blue-600 text-white rounded-tr-sm border-blue-700' 
                            : 'bg-white text-slate-800 rounded-tl-sm border-slate-200'
                        }`}>
                            {!msg.isMine && (
                                <span className="text-[11px] font-bold text-blue-600 block mb-1">
                                    {msg.senderName}
                                </span>
                            )}
                            <p className="text-sm leading-relaxed">{msg.content}</p>
                        </div>
                        <span className="text-[10px] text-slate-400 mt-1 mx-1">{msg.timestamp}</span>
                    </div>
                ))}
                <div ref={endOfMessagesRef} />
            </div>

            <MessageInput onSendMessage={onSendMessage} />
        </div>
    );
};