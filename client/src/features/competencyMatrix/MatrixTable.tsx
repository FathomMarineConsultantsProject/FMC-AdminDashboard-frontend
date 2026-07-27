import React from 'react';
import ScoreBadge from './ScoreBadge';
import SeafarerColumn from './SeafarerColumn';
import { MatrixRow, DEPARTMENT_COLUMNS } from './types';

interface MatrixTableProps {
    data: MatrixRow[];
    selectedDepartment?: string;
}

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
        <div className="overflow-x-auto border border-gray-200 rounded-lg shadow-sm bg-white">
            <table className="w-full text-left border-collapse min-w-max">
                <thead>
                    <tr>
                        <th className="sticky left-0 bg-white z-10 border-b border-r border-gray-200 p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider min-w-[250px]">
                            Seafarer \ Department Competency
                        </th>

                        {/* Map over our defined departments to create headers */}
                        {visibleColumns.map((col) => (
                            <th key={col.prefix} className="border-b border-gray-200 p-4 text-center">
                                <div className="text-sm font-bold text-gray-900 tracking-wide">
                                    {col.label}
                                </div>
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {data.map((row) => (
                        <tr key={row.user_id} className="hover:bg-gray-50">
                            <SeafarerColumn
                                name={row.name}
                                rank={row.rank}
                                initials={row.initials}
                            />

                            {/* Map over the columns and calculate the score using the DB fields dynamically */}
                            {visibleColumns.map((col) => {
                                // Dynamically access row['deck_total_completed'] etc.
                                const completed = row[`${col.prefix}_total_completed` as keyof MatrixRow] as number;
                                const assigned = row[`${col.prefix}_total_assigned` as keyof MatrixRow] as number;

                                const percentage = calculateCompetency(completed, assigned);

                                return (
                                    <td key={col.prefix} className="border-b border-gray-200 min-w-[140px] text-center p-4">
                                        <ScoreBadge score={percentage} />
                                        {/* Optional: Show the raw fraction below the badge for clarity */}
                                        <div className="text-xs text-gray-400 mt-1">
                                            {completed} / {assigned}
                                        </div>
                                    </td>
                                );
                            })}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default MatrixTable;