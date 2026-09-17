import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import type { CompanyTrainingData } from "../types/trainingDashboard.types";

interface CompletionByCompanyChartProps {
  data?: CompanyTrainingData[];
}

export default function CompletionByCompanyChart({
  data = [],
}: CompletionByCompanyChartProps) {
  const chartData = data.map((company) => ({
    company: company.companyName || "Unknown",
    completionPercentage: Number(
      company.completionPercentage ?? 0
    ),
    assigned: Number(company.assigned ?? 0),
    completed: Number(company.completed ?? 0),
  }));

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      {/* Header */}
      <div className="mb-5">
        <h3 className="text-sm font-semibold text-[#061b5e]">
          Completion by Company
        </h3>

        <p className="mt-1 text-xs text-slate-500">
          Training completion percentage across companies
        </p>
      </div>

      {/* Empty State */}
      {chartData.length === 0 ? (
        <div className="flex h-[320px] items-center justify-center">
          <p className="text-sm text-slate-400">
            No company training data available
          </p>
        </div>
      ) : (
        <div className="h-[320px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{
                top: 10,
                right: 10,
                left: 0,
                bottom: 10,
              }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
              />

              <XAxis
                dataKey="company"
                tick={{ fontSize: 11 }}
                tickLine={false}
                axisLine={false}
                interval={0}
                angle={chartData.length > 5 ? -35 : 0}
                textAnchor={
                  chartData.length > 5 ? "end" : "middle"
                }
                height={chartData.length > 5 ? 75 : 30}
              />

              <YAxis
                domain={[0, 100]}
                tick={{ fontSize: 11 }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => `${value}%`}
              />

              <Tooltip
                cursor={{ fill: "#f8fafc" }}
                formatter={(value, _name, item) => {
                  const payload = item?.payload;

                  return [
                    `${Number(value).toFixed(2)}%`,
                    `Completion · ${
                      payload?.completed ?? 0
                    } / ${
                      payload?.assigned ?? 0
                    } completed`,
                  ];
                }}
                labelFormatter={(label) => String(label)}
              />

              <Bar
                dataKey="completionPercentage"
                name="Completion"
                fill="#061b5e"
                radius={[6, 6, 0, 0]}
                maxBarSize={56}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}