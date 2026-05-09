import { useEffect, useState } from 'react';
import { getResultByUser } from './api';
import { RawAssessmentResult } from './types';
export interface AssessmentResultItem {
  id: string;
  title: string;
  type: string;
  isPassed: boolean | null; // Note: Can be null for pending subjective tests
  percentage: number;
  completedAt: Date;
}

const AssessmentResults = () => {
  const [result, setResult] = useState<AssessmentResultItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [message, setMessage] = useState<{ text: string, type: 'success' | 'error' } | null>(null);

  useEffect(() => {
    const fetchResults = async () => {
      setIsLoading(true);
      try {
        const data = await getResultByUser();
        const formattedResults = data.map((item: RawAssessmentResult, index: number) => ({
          id: item.id || String(index),
          title: item.title,
          type: item.assessment_type,
          percentage: Number(item.percentage) || 0,
          isPassed: item.is_passed,
          completedAt: new Date(item.updated_at)
        }));
        setResult(formattedResults);
      } catch (error) {
        console.error(error);
        setMessage({ text: "Failed to load assessment data.", type: "error" });
      } finally {
        setIsLoading(false);
      }
    };
    fetchResults();
  }, []);

  // Helper to format the assessment type (e.g., 'mcq_multiple' -> 'MCQ Multiple')
  const formatType = (typeStr: string) => {
    if (!typeStr) return 'Unknown';
    return typeStr.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  return (
    <div className="w-full">
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-slate-900">Historical Results</h2>
        <p className="text-slate-500 mt-1">Review your past assessment attempts and scores.</p>
      </div>

      {/* Error Message */}
      {message && (
        <div className="mb-6 p-4 rounded-lg bg-red-100 text-red-800 font-bold border border-red-200">
          ⚠️ {message.text}
        </div>
      )}

      {/* Main Table Card */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        {isLoading ? (
          <div className="p-12 text-center text-slate-500 font-bold animate-pulse">
            Loading your results...
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              {/* Table Header */}
              <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500 font-bold">
                <tr>
                  <th className="px-6 py-4 whitespace-nowrap">Assessment Title</th>
                  <th className="px-6 py-4 whitespace-nowrap">Type</th>
                  <th className="px-6 py-4 whitespace-nowrap">Score</th>
                  <th className="px-6 py-4 whitespace-nowrap">Status</th>
                  <th className="px-6 py-4 whitespace-nowrap">Completed On</th>
                </tr>
              </thead>

              {/* Table Body */}
              <tbody className="divide-y divide-slate-100">
                {result.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-slate-500">
                      <div className="flex flex-col items-center justify-center">
                        <span className="text-3xl mb-3">📭</span>
                        <p className="font-medium text-slate-600">No results found.</p>
                        <p className="text-sm">You haven't completed any assessments yet.</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  result.map((r) => (
                    <tr key={r.id} className="hover:bg-slate-50 transition-colors group">

                      {/* Title */}
                      <td className="px-6 py-4">
                        <div className="font-bold text-slate-900">{r.title}</div>
                      </td>

                      {/* Type Badge */}
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                          {formatType(r.type)}
                        </span>
                      </td>

                      {/* Percentage */}
                      <td className="px-6 py-4">
                        <div className="font-bold text-slate-900">
                          {r.percentage.toFixed(2)}%
                        </div>
                      </td>

                      {/* Status (Pass/Fail/Pending) */}
                      <td className="px-6 py-4">
                        {r.isPassed === true && (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-600"></div>
                            Passed
                          </span>
                        )}
                        {r.isPassed === false && (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-red-100 text-red-800">
                            <div className="w-1.5 h-1.5 rounded-full bg-red-600"></div>
                            Failed
                          </span>
                        )}
                        {r.isPassed === null && (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800">
                            <div className="w-1.5 h-1.5 rounded-full bg-amber-600 animate-pulse"></div>
                            Pending Review
                          </span>
                        )}
                      </td>

                      {/* Date */}
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 font-medium">
                        {r.completedAt.toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric'
                        })}
                      </td>

                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AssessmentResults;