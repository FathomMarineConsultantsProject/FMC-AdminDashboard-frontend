import React from 'react'

export interface Column<T> {
    header: string;
    accessor: keyof T;
    // The render function allows us to pass custom JSX (like a dropdown) for a specific cell
    render?: (row: T) => React.ReactNode;
}

interface TableProps<T> {
    columns: Column<T>[];
    data: T[];
}

const Table = <T,>({ columns, data }: TableProps<T>) => {
    return (
        <div className='bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden'>
            <div className='overflow-x-auto'>
                <table className='w-full min-w-[1000px]'>
                    {/** Header Section: Only displays column titles */}
                    <thead className='bg-slate-50 border-b border-slate-200'>
                        <tr>
                            {columns.map((column, index) => (
                                <th
                                    key={index}
                                    className='px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider'
                                >
                                    {column.header}
                                </th>
                            ))}
                        </tr>
                    </thead>

                    {/** Body Section: Iterates through each data row */}
                    <tbody className='divide-y divide-slate-100'>
                        {data.map((row, rowIndex) => (
                            <tr key={rowIndex} className='hover:bg-slate-50 transition-colors'>
                                {columns.map((col, colIndex) => (
                                    <td key={colIndex} className='px-6 py-4 text-sm text-slate-600'>
                                        {col.render 
                                            ? col.render(row) 
                                            : (row[col.accessor] as React.ReactNode)
                                        }
                                    </td>
                                ))}
                            </tr>
                        ))}      
                    </tbody>
                </table>
            </div>
        </div>
    )
}

export default Table