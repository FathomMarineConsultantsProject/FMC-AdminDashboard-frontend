import { useId } from "react";

export interface TableColumn {
    key: string;
    label: string;
    placeholder?: string;
}

export type TableRow = Record<string, string>;

interface DynamicTableProps {
    title: string;
    columns: TableColumn[];
    rows: TableRow[];
    onChange: (rows: TableRow[]) => void;
    addLabel?: string;
}

export default function DynamicTable({
    title,
    columns,
    rows,
    onChange,
    addLabel = "Add row",
}: DynamicTableProps) {
    const id = useId();

    const addRow = () => {
        const empty = Object.fromEntries(
            columns.map((column) => [column.key, ""])
        ) as TableRow;

        onChange([...rows, empty]);
    };

    const updateCell = (
        index: number,
        key: string,
        value: string
    ) => {
        onChange(
            rows.map((row, rowIndex) =>
                rowIndex === index ? { ...row, [key]: value } : row
            )
        );
    };

    return (
        <div className="space-y-3">
            <div className="flex items-center justify-between gap-3">
                <h3 className="font-medium text-slate-800">{title}</h3>

                <button
                    type="button"
                    onClick={addRow}
                    className="rounded-lg border border-emerald-700 px-3 py-1.5 text-sm font-medium text-emerald-800 hover:bg-emerald-50"
                >
                    + {addLabel}
                </button>
            </div>

            <div className="overflow-x-auto rounded-lg border border-slate-200">
                <table className="w-full min-w-[600px] text-left text-sm">
                    <thead className="bg-slate-50 text-slate-600">
                        <tr>
                            {columns.map((column) => (
                                <th
                                    key={column.key}
                                    className="px-3 py-2 font-medium"
                                >
                                    {column.label}
                                </th>
                            ))}

                            <th className="w-16 px-3 py-2">Action</th>
                        </tr>
                    </thead>

                    <tbody>
                        {rows.length === 0 ? (
                            <tr>
                                <td
                                    colSpan={columns.length + 1}
                                    className="px-3 py-5 text-center text-slate-500"
                                >
                                    No rows added.
                                </td>
                            </tr>
                        ) : (
                            rows.map((row, index) => (
                                <tr
                                    key={`${id}-${index}`}
                                    className="border-t border-slate-100"
                                >
                                    {columns.map((column) => (
                                        <td key={column.key} className="px-2 py-2">
                                            <input
                                                value={row[column.key] ?? ""}
                                                onChange={(event) =>
                                                    updateCell(
                                                        index,
                                                        column.key,
                                                        event.target.value
                                                    )
                                                }
                                                placeholder={
                                                    column.placeholder ?? column.label
                                                }
                                                className="w-full rounded-md border border-slate-300 px-2 py-2 outline-none focus:border-emerald-600"
                                            />
                                        </td>
                                    ))}

                                    <td className="px-2 py-2">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                onChange(
                                                    rows.filter((_, i) => i !== index)
                                                )
                                            }
                                            className="rounded px-2 py-1 text-red-600 hover:bg-red-50"
                                        >
                                            Remove
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}