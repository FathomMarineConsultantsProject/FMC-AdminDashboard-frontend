import { X, User, ClipboardCheck } from "lucide-react";

import type {
    AssessmentAttemptItem,
    SeafarerAssessmentDetails,
} from "../types/trainingDashboard.types";

interface SeafarerAssessmentDetailsModalProps {
    isOpen: boolean;
    data: SeafarerAssessmentDetails | null;
    onClose: () => void;
}

export default function SeafarerAssessmentDetailsModal({
    isOpen,
    data,
    onClose,
}: SeafarerAssessmentDetailsModalProps) {
    if (!isOpen || !data) {
        return null;
    }

    const { seafarer, summary, assessments } = data;
    const passRate = Math.min(Math.max(summary.passRate ?? 0, 0), 100);

    return (
        <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="seafarer-assessment-details-title"
        >
            <div className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
                {/* Header */}
                <div className="flex shrink-0 items-center justify-between border-b border-slate-200 px-6 py-5">
                    <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#eef2ff] text-[#061b5e]">
                            <User size={21} />
                        </div>

                        <div>
                            <h2
                                id="seafarer-assessment-details-title"
                                className="text-lg font-semibold text-slate-900"
                            >
                                Seafarer Details
                            </h2>

                            <p className="mt-0.5 text-xs text-slate-500">
                                Assessment profile and attempted evaluations
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                        aria-label="Close"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Content */}
                <div className="overflow-y-auto p-6">
                    <section className="mb-6">
                        <div className="mb-4 flex items-center gap-2">
                            <User size={17} className="text-[#061b5e]" />
                            <h3 className="text-sm font-semibold text-[#061b5e]">
                                Seafarer Information
                            </h3>
                        </div>

                        <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-slate-50 p-5 md:grid-cols-3">
                            <InfoItem label="Full Name" value={seafarer.fullName} />
                            <InfoItem label="Rank" value={seafarer.rank} />
                            <InfoItem label="Ship Name" value={seafarer.ship?.shipName} />
                        </div>
                    </section>

                    <section className="mb-6">
                        <div className="mb-4 flex items-center gap-2">
                            <ClipboardCheck size={17} className="text-[#061b5e]" />
                            <h3 className="text-sm font-semibold text-[#061b5e]">
                                Assessment Summary
                            </h3>
                        </div>

                        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                            <SummaryCard label="Attempted" value={summary.totalAttempts} />
                            <SummaryCard label="Evaluated" value={summary.evaluated} />
                            <SummaryCard label="Passed" value={summary.passed} />
                            <SummaryCard
                                label="Avg. Score"
                                value={`${summary.averagePercentage}%`}
                            />
                        </div>
                    </section>

                    <section className="mb-6 rounded-xl border border-slate-200 bg-white p-5">
                        <div className="mb-3 flex items-center justify-between">
                            <div>
                                <p className="text-sm font-semibold text-slate-800">
                                    Overall Assessment Pass Rate
                                </p>
                                <p className="mt-0.5 text-xs text-slate-500">
                                    Passed assessments out of all evaluated assessments
                                </p>
                            </div>
                            <span className="text-lg font-semibold text-[#061b5e]">
                                {summary.passRate}%
                            </span>
                        </div>

                        <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                            <div
                                className="h-full rounded-full bg-[#061b5e]"
                                style={{ width: `${passRate}%` }}
                            />
                        </div>
                    </section>

                    <section>
                        <div className="mb-4 flex items-center justify-between">
                            <div>
                                <h3 className="text-sm font-semibold text-[#061b5e]">
                                    Attempted Assessments
                                </h3>
                                <p className="mt-1 text-xs text-slate-500">
                                    Latest attempt per assessment for this seafarer
                                </p>
                            </div>

                            <span className="rounded-lg bg-slate-50 px-3 py-2 text-xs font-medium text-slate-600">
                                {assessments.length}{" "}
                                {assessments.length === 1 ? "Assessment" : "Assessments"}
                            </span>
                        </div>

                        {assessments.length === 0 ? (
                            <div className="rounded-xl border border-slate-200 px-6 py-12 text-center">
                                <p className="text-sm font-medium text-slate-600">
                                    No attempted assessments
                                </p>
                                <p className="mt-1 text-xs text-slate-400">
                                    This seafarer currently has no assessment attempts.
                                </p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto rounded-xl border border-slate-200">
                                <table className="w-full min-w-[760px]">
                                    <thead>
                                        <tr className="border-b border-slate-200 bg-slate-50">
                                            <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                                                Assessment
                                            </th>
                                            <th className="px-4 py-3 text-center text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                                                Attempt
                                            </th>
                                            <th className="px-4 py-3 text-center text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                                                Score
                                            </th>
                                            <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                                                Status
                                            </th>
                                            <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                                                Submitted
                                            </th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-slate-100">
                                        {assessments.map((item: AssessmentAttemptItem) => (
                                            <tr key={item.attemptId} className="hover:bg-slate-50">
                                                <td className="px-5 py-4">
                                                    <p className="text-sm font-medium text-slate-700">
                                                        {item.title}
                                                    </p>
                                                    <p className="mt-0.5 text-[11px] text-slate-400">
                                                        Correct: {item.correctAnswersCount} /{" "}
                                                        {item.totalQuestions}
                                                    </p>
                                                </td>

                                                <td className="px-4 py-4 text-center text-sm text-slate-600">
                                                    #{item.attemptNumber}
                                                </td>

                                                <td className="px-4 py-4 text-center text-sm font-semibold text-[#061b5e]">
                                                    {item.percentage !== null
                                                        ? `${item.percentage.toFixed(0)}%`
                                                        : "—"}
                                                </td>

                                                <td className="px-4 py-4">
                                                    <AttemptBadge
                                                        status={item.status}
                                                        isPassed={item.isPassed}
                                                    />
                                                </td>

                                                <td className="px-4 py-4 text-sm text-slate-600">
                                                    {formatDate(item.submittedAt || item.startedAt)}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </section>
                </div>

                {/* Footer */}
                <div className="flex shrink-0 items-center justify-end border-t border-slate-200 px-6 py-4">
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
}

function InfoItem({
    label,
    value,
}: {
    label: string;
    value: string | number | null | undefined;
}) {
    return (
        <div>
            <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
                {label}
            </p>
            <p className="mt-1 text-sm font-medium text-slate-700">{value || "—"}</p>
        </div>
    );
}

function SummaryCard({
    label,
    value,
}: {
    label: string;
    value: string | number;
}) {
    return (
        <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs font-medium text-slate-500">{label}</p>
            <p className="mt-2 text-xl font-semibold text-slate-900">{value}</p>
        </div>
    );
}

function AttemptBadge({
    status,
    isPassed,
}: {
    status: string;
    isPassed: boolean | null;
}) {
    if (isPassed === true) {
        return (
            <span className="inline-flex rounded-full bg-green-50 px-2.5 py-1 text-xs font-medium text-green-700">
                Passed
            </span>
        );
    }
    if (isPassed === false) {
        return (
            <span className="inline-flex rounded-full bg-red-50 px-2.5 py-1 text-xs font-medium text-red-700">
                Failed
            </span>
        );
    }
    const s = status.trim().toLowerCase();
    if (s === "in_progress") {
        return (
            <span className="inline-flex rounded-full bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700">
                In Progress
            </span>
        );
    }
    return (
        <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
            {status || "—"}
        </span>
    );
}

function formatDate(value: string | null | undefined): string {
    if (!value) return "—";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "—";
    return date.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
}