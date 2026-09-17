import {
    Cell,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip,
} from "recharts";

import type {
    DashboardSummary,
} from "../types/trainingDashboard.types";

interface OverallTrainingCompletionChartProps {
    summary: DashboardSummary;
}

export default function OverallTrainingCompletionChart({
    summary,
}: OverallTrainingCompletionChartProps) {
    const assigned = Math.max(
        Number(summary.totalAssigned ?? 0),
        0
    );

    const completed = Math.min(
        Math.max(Number(summary.completed ?? 0), 0),
        assigned
    );

    const inProgress = Math.min(
        Math.max(Number(summary.inProgress ?? 0), 0),
        Math.max(assigned - completed, 0)
    );

    const notStarted = Math.min(
        Math.max(Number(summary.notStarted ?? 0), 0),
        Math.max(assigned - completed - inProgress, 0)
    );

    const pending = Math.min(
        Math.max(Number(summary.pending ?? 0), 0),
        Math.max(
            assigned -
                completed -
                inProgress -
                notStarted,
            0
        )
    );

    const remaining =
        Math.max(
            assigned -
                completed -
                inProgress -
                notStarted -
                pending,
            0
        );

    const completionPercentage =
        assigned > 0
            ? (completed / assigned) * 100
            : 0;

    const data = [
        {
            name: "Completed",
            value: completed,
            fill: "#22c55e",
        },
        {
            name: "In Progress",
            value: inProgress,
            fill: "#3b82f6",
        },
        {
            name: "Not Started",
            value: notStarted,
            fill: "#f59e0b",
        },
        {
            name: "Pending",
            value: pending + remaining,
            fill: "#94a3b8",
        },
    ];

    const hasData = assigned > 0;

    return (
        <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            {/* Header */}
            <div className="mb-2">
                <h3 className="text-sm font-semibold text-[#061b5e]">
                    Overall Training Completion
                </h3>

                <p className="mt-1 text-xs text-slate-500">
                    Percentage of assigned training activities completed
                </p>
            </div>

            {/* Chart */}
            <div className="relative h-[250px] w-full">
                <ResponsiveContainer
                    width="100%"
                    height="100%"
                >
                    <PieChart>
                        <Pie
                            data={
                                hasData
                                    ? data
                                    : [
                                          {
                                              name: "No Data",
                                              value: 1,
                                              fill: "#e2e8f0",
                                          },
                                      ]
                            }
                            dataKey="value"
                            nameKey="name"
                            cx="50%"
                            cy="50%"
                            innerRadius={65}
                            outerRadius={95}
                            startAngle={90}
                            endAngle={-270}
                            paddingAngle={2}
                            stroke="none"
                        >
                            {(hasData ? data : [
                                {
                                    name: "No Data",
                                    value: 1,
                                    fill: "#e2e8f0",
                                },
                            ]).map((item) => (
                                <Cell
                                    key={item.name}
                                    fill={item.fill}
                                />
                            ))}
                        </Pie>

                        <Tooltip
                            formatter={(value, name) => [
                                Number(value).toLocaleString(),
                                String(name),
                            ]}
                        />
                    </PieChart>
                </ResponsiveContainer>

                {/* Center */}
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-3xl font-bold text-[#061b5e]">
                        {completionPercentage.toFixed(0)}%
                    </span>

                    <span className="mt-1 text-[11px] text-slate-500">
                        Completed
                    </span>
                </div>
            </div>

            {/* Legend */}
            <div className="mt-1 grid grid-cols-2 gap-x-5 gap-y-2">
                {data.map((item) => {
                    const percentage =
                        assigned > 0
                            ? (item.value / assigned) * 100
                            : 0;

                    return (
                        <div
                            key={item.name}
                            className="flex items-center justify-between"
                        >
                            <div className="flex items-center gap-2">
                                <span
                                    className="h-2.5 w-2.5 rounded-full"
                                    style={{
                                        backgroundColor:
                                            item.fill,
                                    }}
                                />

                                <span className="text-[11px] text-slate-600">
                                    {item.name}
                                </span>
                            </div>

                            <div className="flex items-center gap-1.5">
                                <span className="text-[11px] font-medium text-slate-700">
                                    {item.value.toLocaleString()}
                                </span>

                                <span className="text-[10px] text-slate-400">
                                    ({percentage.toFixed(0)}%)
                                </span>
                            </div>
                        </div>
                    );
                })}
            </div>
        </section>
    );
}