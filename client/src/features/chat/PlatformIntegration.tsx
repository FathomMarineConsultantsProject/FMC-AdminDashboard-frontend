import React from 'react';
import {
    MessageSquare,
    Users,
    MessageCircle,
    Send,
    Mail,
    Phone,
    CheckCircle2
} from 'lucide-react';

interface IntegrationCard {
    id: string;
    name: string;
    status: 'Connected' | 'Active';
    description: string;
    metric: string;
    features: string[];
    icon: React.ReactNode;
    iconBg: string;
    iconColor: string;
}

const INTEGRATIONS: IntegrationCard[] = [
    {
        id: 'whatsapp',
        name: 'WhatsApp Business',
        status: 'Connected',
        description: 'Connect ship teams via WhatsApp for instant messaging',
        metric: '234 active',
        features: ['Group Chats', 'File Sharing', 'Voice Messages', 'Emergency Alerts'],
        icon: <MessageSquare className="w-5 h-5" />,
        iconBg: 'bg-emerald-100',
        iconColor: 'text-emerald-600'
    },
    {
        id: 'teams',
        name: 'Microsoft Teams',
        status: 'Connected',
        description: 'Enterprise collaboration and video conferencing',
        metric: '189 active',
        features: ['Video Meetings', 'Team Channels', 'File Collaboration', 'Calendar Integration'],
        icon: <Users className="w-5 h-5" />,
        iconBg: 'bg-purple-100',
        iconColor: 'text-purple-600'
    },
    {
        id: 'slack',
        name: 'Slack',
        status: 'Connected',
        description: 'Modern team communication workspace',
        metric: '145 active',
        features: ['Channels', 'Direct Messages', 'App Integrations', 'File Sharing'],
        icon: <MessageCircle className="w-5 h-5" />,
        iconBg: 'bg-pink-100',
        iconColor: 'text-pink-600'
    },
    {
        id: 'telegram',
        name: 'Telegram',
        status: 'Connected',
        description: 'Secure messaging with broadcast channels',
        metric: '156 subscribers',
        features: ['Company Updates', 'Weather Alerts', 'Emergency Broadcasts', 'Training Reminders'],
        icon: <Send className="w-5 h-5" />,
        iconBg: 'bg-cyan-100',
        iconColor: 'text-cyan-600'
    },
    {
        id: 'gmail',
        name: 'Google Email (Gmail)',
        status: 'Active',
        description: 'Professional email communication via Gmail',
        metric: 'All crew',
        features: ['Email Notifications', 'Training Reports', 'Document Sharing', 'Calendar Invites'],
        icon: <Mail className="w-5 h-5" />,
        iconBg: 'bg-red-100',
        iconColor: 'text-red-600'
    },
    {
        id: 'outlook',
        name: 'Microsoft Outlook',
        status: 'Active',
        description: 'Enterprise email and calendar system',
        metric: 'All crew',
        features: ['Email Management', 'Meeting Scheduling', 'Task Lists', 'Contacts Sync'],
        icon: <Mail className="w-5 h-5" />,
        iconBg: 'bg-blue-100',
        iconColor: 'text-blue-600'
    },
    {
        id: 'yahoo',
        name: 'Yahoo Mail',
        status: 'Active',
        description: 'Standard webmail integration for crew alerts',
        metric: 'All crew',
        features: ['Broadcast Emails', 'System Notifications', 'Automated Logs', 'Digest Reports'],
        icon: <Mail className="w-5 h-5" />,
        iconBg: 'bg-indigo-100',
        iconColor: 'text-indigo-600'
    },
    {
        id: 'icloud',
        name: 'Apple Email (iCloud Mail)',
        status: 'Active',
        description: 'Apple ecosystem email notifications',
        metric: 'All crew',
        features: ['Push Notifications', 'Security Alerts', 'System Updates', 'Digest Emails'],
        icon: <Mail className="w-5 h-5" />,
        iconBg: 'bg-slate-200',
        iconColor: 'text-slate-700'
    },
    {
        id: 'botim',
        name: 'Botim',
        status: 'Connected',
        description: 'VOIP and messaging for remote ship communication',
        metric: '98 active',
        features: ['Voice Calls', 'Video Calls', 'Group Messaging', 'Low-Bandwidth Support'],
        icon: <Phone className="w-5 h-5" />,
        iconBg: 'bg-amber-100',
        iconColor: 'text-amber-600'
    }
];

export const PlatformIntegration: React.FC = () => {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {INTEGRATIONS.map((item) => (
                <div
                    key={item.id}
                    className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between"
                >
                    <div>
                        {/* Header / Icon / Status */}
                        <div className="flex items-start justify-between gap-3 mb-3">
                            <div className="flex items-center gap-3">
                                <div className={`p-2.5 rounded-xl ${item.iconBg} ${item.iconColor} shrink-0`}>
                                    {item.icon}
                                </div>
                                <div>
                                    <h3 className="font-bold text-slate-800 text-base leading-tight">
                                        {item.name}
                                    </h3>
                                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full mt-1 border border-slate-200">
                                        <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                                        {item.status}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Description */}
                        <p className="text-xs text-slate-500 mb-4 min-h-[32px]">
                            {item.description}
                        </p>

                        {/* Metric */}
                        <div className="text-xs font-bold text-slate-900 mb-3">
                            {item.metric}
                        </div>

                        {/* Features */}
                        <div className="mb-6">
                            <span className="text-xs font-bold text-slate-800 block mb-2">
                                Features:
                            </span>
                            <ul className="space-y-1.5">
                                {item.features.map((feature, idx) => (
                                    <li key={idx} className="text-xs text-slate-500 flex items-center gap-2">
                                        <span className="w-1 h-1 rounded-full bg-slate-400 shrink-0" />
                                        {feature}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                        <button
                            onClick={() => alert(`Configuring ${item.name}...`)}
                            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs py-2.5 px-4 rounded-xl transition-colors shadow-sm text-center"
                        >
                            Configure
                        </button>
                        <button
                            onClick={() => alert(`Testing connection to ${item.name}...`)}
                            className="border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs py-2.5 px-4 rounded-xl transition-colors text-center"
                        >
                            Test
                        </button>
                    </div>
                </div>
            ))}
        </div>
    );
};