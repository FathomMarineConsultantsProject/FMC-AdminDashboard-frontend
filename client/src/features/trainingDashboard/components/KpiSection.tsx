import type { DashboardSummary } from "../types/trainingDashboard.types";

interface KpiSectionProps {
    summary: DashboardSummary;
}

export default function KpiSection({
    summary,
}: KpiSectionProps) {
    const cards = [
        {
            title: "Completion Rate",
            value: `${summary.completionPercentage ?? 0}%`,
            subtitle: "Overall training completion",
            icon: "🎓",
            iconClass: "bg-blue-50 text-blue-600",
        },
        {
            title: "Active Learners",
            value: (summary.activeLearners ?? 0).toLocaleString(),
            subtitle: "Active seafarers",
            icon: "👥",
            iconClass: "bg-blue-50 text-blue-600",
        },
        {
            title: "Training Assigned",
            value: (summary.totalAssigned ?? 0).toLocaleString(),
            subtitle: "Total assigned activities",
            icon: "📚",
            iconClass: "bg-purple-50 text-purple-600",
        },
        {
            title: "Training Completed",
            value: (summary.completed ?? 0).toLocaleString(),
            subtitle: "Successfully completed",
            icon: "✓",
            iconClass: "bg-green-50 text-green-600",
        },
    ];

    return (
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {cards.map((card) => (
                <div
                    key={card.title}
                    className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                    <div className="flex items-center gap-4">
                        {/* Icon */}
                        <div
                            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-xl ${card.iconClass}`}
                        >
                            {card.icon}
                        </div>

                        {/* Content */}
                        <div className="min-w-0">
                            <p className="text-xs font-medium text-slate-500">
                                {card.title}
                            </p>

                            <p className="mt-1 text-2xl font-bold text-[#061b5e]">
                                {card.value}
                            </p>

                            <p className="mt-1 text-[11px] text-slate-400">
                                {card.subtitle}
                            </p>
                        </div>
                    </div>
                </div>
            ))}
        </section>
    );
}