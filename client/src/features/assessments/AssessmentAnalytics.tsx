import React, { useEffect, useState } from 'react';
import { getAssessmentsAnalytics } from './api'; 
import { AnalyticsData } from './types';       

const AssessmentAnalytics = () => {
    // --- State ---
    const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    // --- Fetch Logic ---
    useEffect(() => {
        const fetchAnalytics = async () => {
            setIsLoading(true);
            setError(null);
            try {
                const data = await getAssessmentsAnalytics();
                setAnalytics(data);
            } catch (err: unknown) {
                console.error(err);
                if (err instanceof Error) {
                    setError(err.message);
                } else {
                    setError("An error occurred while fetching analytics.");
                }
            } finally {
                setIsLoading(false);
            }
        };

        fetchAnalytics();
    }, []);

    // --- Helper Math ---
    // Calculates what percentage of attempts have been fully graded (passed + failed)
    const getCompletionRate = (totalAttempts: number, passed: number, failed: number) => {
        if (!totalAttempts || totalAttempts === 0) return '0.0';
        return (((passed + failed) / totalAttempts) * 100).toFixed(1);
    };

    // --- Render Guards ---
    if (isLoading) {
        return (
            <div className="w-full p-12 text-center">
                <div className="animate-pulse flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
                    <p className="text-slate-500 font-bold">Loading analytics data...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="w-full p-6 bg-red-50 border border-red-200 rounded-xl text-red-700 font-medium">
                ⚠️ Error loading analytics: {error}
            </div>
        );
    }

    if (!analytics) {
        return (
            <div className="w-full p-12 text-center bg-white rounded-xl border border-slate-200 text-slate-500 font-medium">
                No analytics data found.
            </div>
        );
    }

    return (
        <div className="w-full font-sans text-slate-800">
            
            <div className="mb-8">
                <h1 className="text-2xl font-bold text-slate-900">Assessment Analytics</h1>
                <p className="text-slate-500 mt-1">High-level overview of system usage and candidate performance.</p>
            </div>
            
            {/* 1. Overview Section (Cards) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
                {/* Total Assessments Card */}
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center text-xl">
                        📝
                    </div>
                    <div>
                        <p className="text-sm font-bold text-slate-400 uppercase tracking-wider">Total Assessments</p>
                        <p className="text-2xl font-black text-slate-900">{analytics.overview.total_assessments}</p>
                    </div>
                </div>

                {/* Average Score Card */}
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center text-xl">
                        🎯
                    </div>
                    <div>
                        <p className="text-sm font-bold text-slate-400 uppercase tracking-wider">Average Score</p>
                        <p className="text-2xl font-black text-slate-900">{analytics.overview.average_percentage}%</p>
                    </div>
                </div>

                {/* Overall Completion Rate Card */}
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center text-xl">
                        📈
                    </div>
                    <div>
                        <p className="text-sm font-bold text-slate-400 uppercase tracking-wider">Completion Rate</p>
                        <p className="text-2xl font-black text-slate-900">
                            {getCompletionRate(
                                analytics.overview.total_attempts, 
                                analytics.overview.passed_count, 
                                analytics.overview.failed_count
                            )}%
                        </p>
                    </div>
                </div>
            </div>


        </div>
    );
};

export default AssessmentAnalytics;