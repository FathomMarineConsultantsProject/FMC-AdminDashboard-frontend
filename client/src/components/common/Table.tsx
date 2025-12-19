import React from 'react'
export interface Column<T> {
    header: string;
    accessor: keyof T;
}

interface TableProps<T> {
    columns: Column<T>[];
    data: T[];
}

const Table =<T,> ({columns, data}:TableProps<T>) => {
    return (
        <div className='bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden'>
            <div className='overflow-x-auto'>
                <table className='w-full min-w-[1000px]'>
                    {/**Header */}
                    <thead className='bg-slate-50 border-b border-slate-200'>
                        <tr>
                            {columns.map((col,index)=>(
                                <th
                                    key={index}
                                    className='px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider'
                                >
                                    {col.header}
                                </th>
                            ))}
                            
                        </tr>
                    </thead>
                    {/**Body */}
                    <tbody className='divide-y divide-slate-100'>
                        {data.map((row,index)=>(
                        <tr key={index} className='hover:bg-slate-50 transition-colors'>
                            {columns.map((col,colIndex)=>(
                                <td key={colIndex} className='px-6 py-4 text-sm text-slate-600'>
                                    {row[col.accessor] as React.ReactNode}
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