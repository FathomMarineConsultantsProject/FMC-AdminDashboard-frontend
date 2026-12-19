import { useAnalytics } from "../hooks/useAnalytics";
import { endpoints } from "../services/analyticsApi";

import {
    obj,
    rows,
    type PageProps,
} from "../types/analytics.types";

import {
    DataState,
    ExecutiveKPIs,
    MonthlyBarChart,
    CrewReadiness,
    TrainingGaps,

    type ExecutiveMetric,
    type BarSeries,
} from "../components/AnalyticsUI";

// ============================================================
// EXECUTIVE ANALYTICS CONFIGURATION
// ============================================================

const metrics: ExecutiveMetric[] = [
    {
        key: "total_companies",
        title: "Companies",
        icon: "company",
        tone: "coral",
    },
    {
        key: "total_vessels",
        title: "Ships",
        icon: "ship",
        tone: "aqua",
    },
    {
        key: "crew_count",
        title: "Seafarers",
        icon: "crew",
        tone: "coral",
        tint: "gold",
    },
    // {
    //     key: "enrolled_learners",
    //     title: "Crew with enrolments",
    //     icon: "learning",
    //     tone: "aqua",
    //     tint: "peach",
    // },
    {
        key: "training_completion_rate",
        title: "Training completion rate",
        icon: "completion",
        rate: true,
        tone: "coral",
    },
    {
        key: "assessment_pass_rate",
        title: "Assessment pass rate",
        icon: "assessment",
        rate: true,
        tone: "aqua",
    },
];

const learningSeries: BarSeries[] = [
    {
        key: "training_completions",
        label: "Training completions",
        color: "#D66B59",
        lightColor: "#FF9A8B",
    },
    {
        key: "evaluated_assessments",
        label: "Evaluated assessments",
        color: "#238CA8",
        lightColor: "#A1E8FF",
    },
];

const assessmentSeries: BarSeries[] = [
    {
        key: "assessment_pass_rate",
        label: "Pass rate",
        color: "#238CA8",
        lightColor: "#A1E8FF",
    },
];

const chartGrid =
    "grid min-w-0 grid-cols-1 items-stretch gap-3.5 " +
    "[@container_fmi-executive_(min-width:721px)]:grid-cols-2";

// ============================================================
// EXECUTIVE ANALYTICS PAGE
// ============================================================

export default function ExecutiveAnalytics({
    filters,
}: PageProps) {

    const state = useAnalytics(endpoints.executive, filters);

    return (
        <section className="min-w-0 text-[#142b41] tabular-nums [container-type:inline-size] [container-name:fmi-executive]">

            {/* Page Heading */}
            <header className="mb-5">
                <h2 className="mb-[5px] text-[25px] font-[680] leading-tight tracking-[-0.035em]">
                    Executive overview
                </h2>

                <p className="text-[13px] leading-normal text-[#627489]">
                    Organizational scale, learning performance
                    and crew readiness.
                </p>
            </header>

            <DataState state={state}>
                {(data) => {

                    const kpis = obj(data.kpis);
                    const readiness = obj(data.seafarerReadiness);
                    const monthlyTrends = rows(data.monthlyTrends);
                    const comparison = obj(data.calendarMonthComparison);

                    return (
                        <div className="grid gap-[18px]">

                            {/* ==============================
                                1. EXECUTIVE KPI CARDS
                            ============================== */}

                            <ExecutiveKPIs
                                data={kpis}
                                metrics={metrics}
                            />

                            {/* ==============================
                                2. MONTHLY PERFORMANCE
                            ============================== */}

                            <div className={chartGrid}>

                                <MonthlyBarChart
                                    title="Monthly learning activity"
                                    data={monthlyTrends}
                                    series={learningSeries}
                                />

                                <MonthlyBarChart
                                    title="Assessment pass rate"
                                    data={monthlyTrends}
                                    series={assessmentSeries}
                                    percent
                                />

                            </div>

                            {/* ==============================
                                3. READINESS & TRAINING GAPS
                            ============================== */}

                            <div className="grid min-w-0 grid-cols-1 items-stretch gap-3.5 [@container_fmi-executive_(min-width:721px)]:grid-cols-[minmax(0,1.08fr)_minmax(0,1fr)]">

                                <CrewReadiness
                                    data={readiness}
                                />

                                <TrainingGaps
                                    data={rows(readiness.gap_ranking)}
                                />

                            </div>

                            

                        </div>
                    );
                }}
            </DataState>

        </section>
    );
}