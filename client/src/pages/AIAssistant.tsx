import React, { useState } from 'react';
import { Anchor } from 'lucide-react';
import { ChatInterface } from '../features/aiAssistant/chatInterface';
import { ChatMessage } from '../features/aiAssistant/chatInterface';
import { PromptLibrary } from '../features/aiAssistant/PromptLibrary';
import api from '@/config/axios'; 

const AIAssistant: React.FC = () => {
    const [activeTab, setActiveTab] = useState<'chat' | 'library'>('chat');
    const [input, setInput] = useState('');
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [isLoading, setIsLoading] = useState(false);

    const handleSend = async () => {
        if (!input.trim() || isLoading) return;

        const userText = input.trim();
        setInput('');

        // 1. Add User's message to the UI instantly
        setMessages(prev => [...prev, { id: Date.now().toString(), text: userText, sender: 'user' }]);
        setIsLoading(true);

        try {
            // 2. Hit the real Backend API you built earlier
            const response = await api.post('/ai/chat', { message: userText });

            // 3. Add AI's response to the UI
            setMessages(prev => [...prev, {
                id: (Date.now() + 1).toString(),
                text: response.data.reply,
                sender: 'ai'
            }]);
        } catch (error) {
            // 4. Handle errors gracefully
            setMessages(prev => [...prev, {
                id: (Date.now() + 1).toString(),
                text: "Communication error with AI servers. Please try again later.",
                sender: 'ai'
            }]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSelectPrompt = (prompt: string) => {
        setInput(prompt);
    };

    return (
        <div className="min-h-screen bg-slate-50/50 p-6">
            <div className="max-w-[1600px] mx-auto space-y-6">

                {/* Page Header */}
                <div>
                    <div className="flex items-center gap-3 mb-1">
                        <Anchor className="w-8 h-8 text-blue-700" />
                        <h1 className="text-3xl font-extrabold text-slate-900">FMCNeptune AI Assistant</h1>
                        <span className="bg-blue-600 text-white text-xs font-bold px-3 py-1 rounded-full">
                            Powered by Fathom Marine Consultants
                        </span>
                    </div>
                    <p className="text-sm text-slate-500 ml-11">
                        Multi-AI maritime intelligence platform with comprehensive training resources
                    </p>
                </div>

                {/* Tab Switcher */}
                <div className="flex bg-white rounded-xl p-1 border border-slate-200 shadow-sm w-full max-w-4xl">
                    <button
                        onClick={() => setActiveTab('chat')}
                        className={`flex-1 py-2.5 text-sm font-bold rounded-lg transition-all ${activeTab === 'chat'
                                ? 'bg-white text-slate-900 shadow-sm border border-slate-100'
                                : 'text-slate-500 hover:text-slate-700'
                            }`}
                    >
                        AI Chat Interface
                    </button>
                    <button
                        onClick={() => setActiveTab('library')}
                        className={`flex-1 py-2.5 text-sm font-bold rounded-lg transition-all ${activeTab === 'library'
                                ? 'bg-white text-slate-900 shadow-sm border border-slate-100'
                                : 'text-slate-500 hover:text-slate-700'
                            }`}
                    >
                        Training Prompts Library
                    </button>
                </div>

                {/* Main Content Layout */}
                <div className="flex gap-6">

                    {/* Chat Window */}
                    <ChatInterface
                        input={input}
                        onInputChange={setInput}
                        onSend={handleSend}
                        messages={messages}
                        isLoading={isLoading}
                    />

                    {/* Prompts Library Sidebar */}
                    <PromptLibrary onSelectPrompt={handleSelectPrompt} />

                </div>
            </div>
        </div>
    );
};

export default AIAssistant;