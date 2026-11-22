import React from 'react';
import SeafarerColumn from './SeafarerColumn';
import { MatrixRow, DEPARTMENT_COLUMNS } from './types';

interface MatrixTableProps {
    data: MatrixRow[];
    selectedDepartment?: string;
}

const getScoreBoxClasses = (score: number, assigned: number): string => {
    if (!assigned || assigned <= 0) {
        return 'bg-[#e5e7eb] text-[#4b5563]';
    }
    if (score >= 80) {
        return 'bg-[#16803c] text-white';
    }
    if (score >= 50) {
        return 'bg-[#f59e0b] text-white';
    }
    return 'bg-[#ef4444] text-white';
};

const MatrixTable: React.FC<MatrixTableProps> = ({ data, selectedDepartment }) => {
    // Helper function to calculate competency percentage safely
    const calculateCompetency = (completed: number, assigned: number) => {
        if (!assigned || assigned === 0) return 0; // Avoid division by zero
        return Math.round((completed / assigned) * 100);
    };

    // Filter which columns to show based on the dropdown
    const visibleColumns = selectedDepartment
        ? DEPARTMENT_COLUMNS.filter(col => col.label.toLowerCase() === selectedDepartment.toLowerCase())
        : DEPARTMENT_COLUMNS;

    return (
        <div className="overflow-x-auto border border-slate-200 rounded-xl bg-white">
            <table className="w-full text-left border-collapse min-w-max">
                <thead>
                    <tr className="border-b border-slate-200 bg-white">
                        <th className="sticky left-0 bg-white z-20 border-r border-slate-100 px-4 py-3.5 text-[11px] font-medium text-slate-400 uppercase tracking-wider w-[210px] min-w-[210px] max-w-[210px]">
                            SEAFARER \ COMPETENCY
                        </th>

                        {/* Map over our defined departments to create headers */}
                        {visibleColumns.map((col) => (
                            <th
                                key={col.prefix}
                                title={col.label}
                                className="px-3 py-3 text-center min-w-[116px] max-w-[132px]"
                            >
                                <div className="inline-flex flex-col items-center max-w-full">
                                    <span className="text-[12.5px] font-medium text-slate-800 truncate max-w-[112px]">
                                        {col.label}
                                    </span>
                                    <span className="mt-1.5 h-[2px] w-4 rounded-full bg-slate-200" />
                                </div>
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                    {data.map((row) => {
                        const initial = (row.name || '?').trim().charAt(0).toUpperCase() || 'S';

                        return (
                            <tr key={row.user_id} className="hover:bg-slate-50/60 transition-colors">
                                <td className="sticky left-0 bg-white z-20 border-r border-slate-100 px-4 py-3 align-middle w-[210px] min-w-[210px] max-w-[210px]">
                                    <div className="flex items-center gap-2.5 w-full overflow-hidden">
                                        <span className="w-7 h-7 rounded-full bg-slate-100 text-slate-600 text-xs font-medium flex items-center justify-center shrink-0">
                                            {initial}
                                        </span>
                                        <div className="min-w-0 flex-1 leading-tight [&>td]:p-0 [&>td]:border-0 [&>td]:bg-transparent [&>div]:w-full [&>div]:min-w-0">
                                            <SeafarerColumn
                                                name={row.name}
                                                rank={row.rank}
                                            />
                                        </div>
                                    </div>
                                </td>

                                {/* Map over the columns and calculate the score using the DB fields dynamically */}
                                {visibleColumns.map((col) => {
                                    const completed = Number(row[`${col.prefix}_total_completed` as keyof MatrixRow] ?? 0);
                                    const assigned = Number(row[`${col.prefix}_total_assigned` as keyof MatrixRow] ?? 0);

                                    const percentage = calculateCompetency(completed, assigned);

                                    return (
                                        <td
                                            key={col.prefix}
                                            className="min-w-[116px] max-w-[132px] text-center px-3 py-2.5 align-middle"
                                        >
                                            <div className="flex flex-col items-center justify-center">
                                                <span
                                                    className={`inline-flex items-center justify-center w-[72px] py-1.5 rounded-md text-xs font-semibold tabular-nums leading-none ${getScoreBoxClasses(percentage, assigned)}`}
                                                >
                                                    {percentage}
                                                </span>
                                                <div className="text-[11px] text-slate-400 mt-1.5 tabular-nums tracking-wide">
                                                    {completed} / {assigned}
                                                </div>
                                            </div>
                                        </td>
                                    );
                                })}
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
};

export default MatrixTable;