import React, { useState, useMemo } from 'react';

import { DEPARTMENT_COLUMNS } from './types';
import type { MatrixRow } from './types';

// ============================================================
// PROPS
// ============================================================

interface MatrixTableProps {
    data: MatrixRow[];
}

// ============================================================
// SCORE COLORS
// ============================================================

const getScoreBoxClasses = (
    score: number,
    assigned: number
): string => {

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

// ============================================================
// CALCULATE COMPETENCY
// ============================================================

const calculateCompetency = (
    completed: number,
    assigned: number
): number => {

    if (!assigned || assigned <= 0) {
        return 0;
    }

    return Math.round(
        (completed / assigned) * 100
    );

};

// ============================================================
// GET DEPARTMENT STATISTICS
// ============================================================

const getDepartmentStats = (
    row: MatrixRow,
    prefix: string
) => {

    const completed = Number(

        row[
            `${prefix}_total_completed` as keyof MatrixRow
        ] ?? 0

    );

    const assigned = Number(

        row[
            `${prefix}_total_assigned` as keyof MatrixRow
        ] ?? 0

    );

    const percentage = calculateCompetency(
        completed,
        assigned
    );

    return {
        completed,
        assigned,
        percentage
    };

};

// ============================================================
// CSV ESCAPE HELPER
// ============================================================

const escapeCSV = (
    value: string | number | null | undefined
): string => {

    let text = value == null
        ? ''
        : String(value);

    // Prevent spreadsheet formula injection.

    if (
        typeof value === 'string' &&
        /^[\s]*[=+\-@]/.test(text)
    ) {
        text = `'${text}`;
    }

    return `"${text.replace(/"/g, '""')}"`;

};

// ============================================================
// MATRIX TABLE COMPONENT
// ============================================================

const MatrixTable: React.FC<MatrixTableProps> = ({
    data
}) => {

    // ========================================================
    // 1. FILTER STATE
    // ========================================================

    const [search, setSearch] = useState('');

    const [selectedDepartment, setSelectedDepartment] =
        useState('');

    // ========================================================
    // 2. SEARCH BY NAME OR RANK
    // ========================================================

    const filteredData = useMemo(() => {

        const normalizedSearch =
            search.trim().toLowerCase();

        if (!normalizedSearch) {
            return data;
        }

        const searchWords = normalizedSearch
            .split(/\s+/)
            .filter(Boolean);

        return data.filter(row => {

            const searchableText = [

                row.name || '',

                row.rank || ''

            ]
                .join(' ')
                .toLowerCase();

            return searchWords.every(word =>
                searchableText.includes(word)
            );

        });

    }, [data, search]);

    // ========================================================
    // 3. FILTER VISIBLE DEPARTMENT COLUMNS
    // ========================================================

    const visibleColumns = useMemo(() => {

        if (!selectedDepartment) {
            return DEPARTMENT_COLUMNS;
        }

        return DEPARTMENT_COLUMNS.filter(
            column =>

                column.label.toLowerCase() ===
                selectedDepartment.toLowerCase()

        );

    }, [selectedDepartment]);

    // ========================================================
    // 4. EXPORT FILTERED MATRIX
    // ========================================================

    const handleExport = () => {

        if (filteredData.length === 0) {
            return;
        }

        // ====================================================
        // CSV HEADERS
        // ====================================================

        const headers = [

            'Seafarer Name',

            'Rank',

            ...visibleColumns.flatMap(column => [

                `${column.label} - Assigned`,

                `${column.label} - Completed`,

                `${column.label} - Competency (%)`

            ])

        ];

        // ====================================================
        // CSV ROWS
        // ====================================================

        const rows = filteredData.map(row => [

            row.name,

            row.rank,

            ...visibleColumns.flatMap(column => {

                const {
                    assigned,
                    completed,
                    percentage
                } = getDepartmentStats(
                    row,
                    column.prefix
                );

                return [

                    assigned,

                    completed,

                    percentage

                ];

            })

        ]);

        const csvContent = [

            headers,

            ...rows

        ]
            .map(row =>
                row.map(escapeCSV).join(',')
            )
            .join('\r\n');

        // ====================================================
        // DOWNLOAD CSV
        // ====================================================

        const blob = new Blob(

            ['\uFEFF', csvContent],

            {
                type: 'text/csv;charset=utf-8;'
            }

        );

        const url = URL.createObjectURL(blob);

        const link = document.createElement('a');

        const date = new Date()
            .toISOString()
            .split('T')[0];

        const departmentName = selectedDepartment

            ? selectedDepartment
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/^-|-$/g, '')

            : 'all-departments';

        link.href = url;

        link.download =
            `competency-matrix-${departmentName}-${date}.csv`;

        document.body.appendChild(link);

        link.click();

        link.remove();

        window.setTimeout(
            () => URL.revokeObjectURL(url),
            1000
        );

    };

    // ========================================================
    // 5. MAIN UI
    // ========================================================

    return (

        <div className="space-y-4">

            {/* ================================================
                SEARCH, DEPARTMENT AND EXPORT TOOLBAR
            ================================================ */}

            <div className="
                bg-white
                border
                border-slate-200
                rounded-lg
                p-4
            ">

                <div className="
                    grid
                    grid-cols-1
                    md:grid-cols-[1.15fr_1fr_auto]
                    items-end
                    gap-3
                ">

                    {/* ========================================
                        SEARCH
                    ======================================== */}

                    <div className="min-w-0">

                        <label

                            htmlFor="competency-matrix-search"

                            className="
                                block
                                mb-1.5
                                text-[14px]
                                font-medium
                                text-slate-700
                            "

                        >

                            Search

                        </label>

                        <input

                            id="competency-matrix-search"

                            type="search"

                            value={search}

                            onChange={event =>
                                setSearch(event.target.value)
                            }

                            placeholder="Name or rank"

                            className="
                                w-full
                                h-11
                                px-3
                                border
                                border-slate-300
                                rounded-md
                                bg-[#F4F2EA]
                                text-[14px]
                                text-slate-800
                                placeholder:text-slate-500
                                outline-none
                                focus:border-[#2D6B63]
                                focus:ring-1
                                focus:ring-[#2D6B63]
                            "

                        />

                    </div>

                    {/* ========================================
                        DEPARTMENT FILTER
                    ======================================== */}

                    <div className="min-w-0">

                        <label

                            htmlFor="competency-matrix-department"

                            className="
                                block
                                mb-1.5
                                text-[14px]
                                font-medium
                                text-slate-700
                            "

                        >

                            Department

                        </label>

                        <select

                            id="competency-matrix-department"

                            value={selectedDepartment}

                            onChange={event =>

                                setSelectedDepartment(
                                    event.target.value
                                )

                            }

                            className="
                                w-full
                                h-11
                                px-3
                                border
                                border-slate-300
                                rounded-md
                                bg-[#F4F2EA]
                                text-[14px]
                                text-slate-800
                                cursor-pointer
                                outline-none
                                focus:border-[#2D6B63]
                                focus:ring-1
                                focus:ring-[#2D6B63]
                            "

                        >

                            <option value="">

                                All departments

                            </option>

                            {DEPARTMENT_COLUMNS.map(column => (

                                <option

                                    key={column.prefix}

                                    value={column.label}

                                >

                                    {column.label}

                                </option>

                            ))}

                        </select>

                    </div>

                    {/* ========================================
                        EXPORT BUTTON
                    ======================================== */}

                    <button

                        type="button"

                        onClick={handleExport}

                        disabled={filteredData.length === 0}

                        className="
                            h-11
                            px-5
                            border
                            border-slate-300
                            rounded-md
                            bg-white
                            text-[14px]
                            font-medium
                            text-slate-800
                            hover:bg-[#F4FAFC]
                            transition-colors
                            cursor-pointer
                            disabled:opacity-50
                            disabled:cursor-not-allowed
                        "

                    >

                        Export

                    </button>

                </div>

            </div>

            {/* ================================================
                COMPETENCY MATRIX TABLE
            ================================================ */}

            <div className="
                overflow-x-auto
                border
                border-slate-200
                rounded-xl
                bg-white
            ">

                <table className="
                    w-full
                    text-left
                    border-collapse
                    min-w-max
                ">

                    {/* ========================================
                        TABLE HEADER
                    ======================================== */}

                    <thead>

                        <tr className="border-b border-slate-200 bg-white">

                            <th className="
                                sticky
                                left-0
                                bg-white
                                z-20
                                border-r
                                border-slate-100
                                px-4
                                py-3.5
                                text-[11px]
                                font-medium
                                text-slate-400
                                uppercase
                                tracking-wider
                                w-[210px]
                                min-w-[210px]
                                max-w-[210px]
                            ">

                                SEAFARER \ COMPETENCY

                            </th>

                            {/* Department headers */}

                            {visibleColumns.map(column => (

                                <th

                                    key={column.prefix}

                                    title={column.label}

                                    className="
                                        px-3
                                        py-3
                                        text-center
                                        min-w-[116px]
                                        max-w-[132px]
                                    "

                                >

                                    <div className="inline-flex flex-col items-center max-w-full">

                                        <span className="
                                            text-[12.5px]
                                            font-medium
                                            text-slate-800
                                            truncate
                                            max-w-[112px]
                                        ">

                                            {column.label}

                                        </span>

                                        <span className="
                                            mt-1.5
                                            h-[2px]
                                            w-4
                                            rounded-full
                                            bg-slate-200
                                        " />

                                    </div>

                                </th>

                            ))}

                        </tr>

                    </thead>

                    {/* ========================================
                        TABLE BODY
                    ======================================== */}

                    <tbody className="
                        divide-y
                        divide-slate-100
                        bg-white
                    ">

                        {filteredData.map(row => {

                            const initial =

                                (row.name || '?')
                                    .trim()
                                    .charAt(0)
                                    .toUpperCase()

                                || 'S';

                            return (

                                <tr

                                    key={row.user_id}

                                    className="
                                        hover:bg-slate-50/60
                                        transition-colors
                                    "

                                >

                                    {/* ========================
                                        SEAFARER INFORMATION
                                    ======================== */}

                                    <td className="
                                        sticky
                                        left-0
                                        bg-white
                                        z-20
                                        border-r
                                        border-slate-100
                                        px-4
                                        py-3
                                        align-middle
                                        w-[210px]
                                        min-w-[210px]
                                        max-w-[210px]
                                    ">

                                        <div className="
                                            flex
                                            items-center
                                            gap-2.5
                                            w-full
                                            overflow-hidden
                                        ">

                                            {/* Avatar */}

                                            <span className="
                                                w-7
                                                h-7
                                                rounded-full
                                                bg-slate-100
                                                text-slate-600
                                                text-xs
                                                font-medium
                                                flex
                                                items-center
                                                justify-center
                                                shrink-0
                                            ">

                                                {initial}

                                            </span>

                                            {/* Name and rank */}

                                            <div className="min-w-0 flex-1 leading-tight">

                                                <div

                                                    className="
                                                        text-sm
                                                        font-semibold
                                                        text-gray-900
                                                        truncate
                                                    "

                                                    title={row.name}

                                                >

                                                    {row.name}

                                                </div>

                                                <div

                                                    className="
                                                        text-xs
                                                        text-gray-500
                                                        mt-0.5
                                                        truncate
                                                    "

                                                    title={row.rank}

                                                >

                                                    {row.rank}

                                                </div>

                                            </div>

                                        </div>

                                    </td>

                                    {/* ========================
                                        COMPETENCY SCORES
                                    ======================== */}

                                    {visibleColumns.map(column => {

                                        const {

                                            completed,

                                            assigned,

                                            percentage

                                        } = getDepartmentStats(

                                            row,

                                            column.prefix

                                        );

                                        return (

                                            <td

                                                key={column.prefix}

                                                className="
                                                    min-w-[116px]
                                                    max-w-[132px]
                                                    text-center
                                                    px-3
                                                    py-2.5
                                                    align-middle
                                                "

                                            >

                                                <div className="
                                                    flex
                                                    flex-col
                                                    items-center
                                                    justify-center
                                                ">

                                                    {/* Score badge */}

                                                    <span

                                                        className={`
                                                            inline-flex
                                                            items-center
                                                            justify-center
                                                            w-[72px]
                                                            py-1.5
                                                            rounded-md
                                                            text-xs
                                                            font-semibold
                                                            tabular-nums
                                                            leading-none

                                                            ${getScoreBoxClasses(
                                                                percentage,
                                                                assigned
                                                            )}
                                                        `}

                                                    >

                                                        {percentage}

                                                    </span>

                                                    {/* Completed / Assigned */}

                                                    <div className="
                                                        text-[11px]
                                                        text-slate-400
                                                        mt-1.5
                                                        tabular-nums
                                                        tracking-wide
                                                    ">

                                                        {completed} / {assigned}

                                                    </div>

                                                </div>

                                            </td>

                                        );

                                    })}

                                </tr>

                            );

                        })}

                        {/* ====================================
                            NO RESULTS
                        ==================================== */}

                        {filteredData.length === 0 && (

                            <tr>

                                <td

                                    colSpan={
                                        visibleColumns.length + 1
                                    }

                                    className="
                                        px-6
                                        py-16
                                        text-center
                                        text-[14px]
                                        text-slate-500
                                    "

                                >

                                    {search.trim()

                                        ? 'No seafarers found matching your search.'

                                        : 'No competency matrix records available.'}

                                </td>

                            </tr>

                        )}

                    </tbody>

                </table>

            </div>

        </div>

    );

};

export default MatrixTable;