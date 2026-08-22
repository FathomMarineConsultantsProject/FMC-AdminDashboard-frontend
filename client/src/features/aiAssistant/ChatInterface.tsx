import React, { useRef, useEffect } from 'react';
import { Anchor, Mic, Volume2, Send } from 'lucide-react';
import ReactMarkdown from 'react-markdown'; 

export interface ChatMessage {
    id: string;
    text: string;
    sender: 'user' | 'ai';
}

interface ChatInterfaceProps {
    input: string;
    onInputChange: (val: string) => void;
    onSend: () => void;
    messages: ChatMessage[];
    isLoading: boolean;
}

export const ChatInterface: React.FC<ChatInterfaceProps> = ({
    input,
    onInputChange,
    onSend,
    messages,
    isLoading
}) => {
    const messagesEndRef = useRef<HTMLDivElement>(null);

    // Auto-scroll to bottom when new messages arrive
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isLoading]);

    return (
        <div className="flex-1 bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col overflow-hidden min-h-[600px] h-[700px]">

            {/* Header */}
            <div className="px-6 py-4 flex justify-between items-center border-b border-slate-100 bg-white">
                <div className="flex items-start gap-3">
                    <Anchor className="w-5 h-5 text-blue-600 mt-1" />
                    <div>
                        <h2 className="font-bold text-slate-800 text-lg leading-none mb-1">
                            FMCNeptune AI
                        </h2>
                        <p className="text-xs text-slate-500">
                            Powered by Fathom Marine Consultants - Maritime Training Excellence
                        </p>
                    </div>
                </div>
                <div className="flex gap-2">
                    <button className="p-2 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50">
                        <Mic className="w-4 h-4" />
                    </button>
                    <button className="p-2 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50">
                        <Volume2 className="w-4 h-4" />
                    </button>
                </div>
            </div>

            {/* Main Chat Area */}
            <div className="flex-1 bg-[#F4F9FF] p-6 flex flex-col overflow-y-auto">

                {/* Welcome Screen (Only show if no messages) */}
                {messages.length === 0 && (
                    <div className="flex-1 flex flex-col items-center justify-center text-center">
                        <Anchor className="w-12 h-12 text-blue-600 mb-4" />
                        <h3 className="text-xl font-bold text-slate-800 mb-2">Welcome to FMCNeptune</h3>
                        <p className="text-sm text-slate-600 mb-1">
                            Your AI-powered maritime training assistant by Fathom Marine Consultants
                        </p>
                        <p className="text-xs text-slate-500">
                            Select a prompt from the library or type your question below
                        </p>
                    </div>
                )}

                {/* Chat Bubbles */}
                <div className="space-y-6">
                    {messages.map((msg) => (
                        <div key={msg.id} className={`flex gap-3 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>

                            {/* AI Avatar */}
                            {msg.sender === 'ai' && (
                                <div className="w-8 h-8 rounded-full bg-blue-100 border border-blue-200 flex items-center justify-center shrink-0 mt-1">
                                    <Anchor className="w-4 h-4 text-blue-600" />
                                </div>
                            )}

                            {/* Message Bubble */}
                            <div className={`text-sm px-5 py-3.5 rounded-2xl max-w-[80%] shadow-sm ${msg.sender === 'user'
                                    ? 'bg-blue-600 text-white rounded-tr-sm'
                                    : 'bg-white border border-slate-200 text-slate-700 rounded-tl-sm'
                                }`}>
                                {msg.sender === 'ai' ? (
                                    <ReactMarkdown
                                        components={{
                                            p: ({ node, ...props }) => <p className="mb-2 last:mb-0 leading-relaxed" {...props} />,
                                            ul: ({ node, ...props }) => <ul className="list-disc pl-4 mb-2 space-y-1" {...props} />,
                                            ol: ({ node, ...props }) => <ol className="list-decimal pl-4 mb-2 space-y-1" {...props} />,
                                            strong: ({ node, ...props }) => <strong className="font-bold text-slate-900" {...props} />
                                        }}
                                    >
                                        {msg.text}
                                    </ReactMarkdown>
                                ) : (
                                    <p>{msg.text}</p>
                                )}
                            </div>
                        </div>
                    ))}

                    {/* Loading Indicator */}
                    {isLoading && (
                        <div className="flex gap-3 justify-start">
                            <div className="w-8 h-8 rounded-full bg-blue-100 border border-blue-200 flex items-center justify-center shrink-0 mt-1">
                                <Anchor className="w-4 h-4 text-blue-600 animate-pulse" />
                            </div>
                            <div className="text-sm px-5 py-4 bg-white border border-slate-200 rounded-2xl rounded-tl-sm shadow-sm flex gap-1.5 items-center h-[52px]">
                                <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"></span>
                                <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></span>
                                <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></span>
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>
            </div>

            {/* Input Area */}
            <div className="p-4 bg-white border-t border-slate-100">
                <div className="relative flex items-end gap-3 bg-white border border-slate-200 rounded-xl p-2 focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-blue-500 transition-all">
                    <textarea
                        value={input}
                        onChange={(e) => onInputChange(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                onSend();
                            }
                        }}
                        className="flex-1 p-2 text-sm resize-none focus:outline-none min-h-[50px] max-h-[150px]"
                        placeholder="Ask FMCNeptune your maritime question..."
                        disabled={isLoading}
                    />
                    <button
                        onClick={onSend}
                        disabled={!input.trim() || isLoading}
                        className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white p-3 rounded-lg mb-1 transition-colors shrink-0 shadow-sm"
                    >
                        <Send className="w-5 h-5" />
                    </button>
                </div>

                <div className="flex justify-between items-center mt-3 px-2">
                    <span className="text-[10px] text-slate-400 font-medium">
                        Powered by Gemini AI
                    </span>
                    <span className="text-[10px] text-blue-600 font-medium">
                        FMCNeptune by Fathom Marine Consultants
                    </span>
                </div>
            </div>
        </div>
    );
};