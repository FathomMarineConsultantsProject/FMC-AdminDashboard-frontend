import type { ChangeEvent, ReactNode } from "react";

type Option = {
    label: string;
    value: string;
};

interface FormFieldProps {
    label: string;
    name: string;
    value?: string | number | null;
    onChange: (name: string, value: string) => void;
    type?:
    | "text"
    | "number"
    | "date"
    | "datetime-local"
    | "time"
    | "email"
    | "select"
    | "textarea";
    options?: Option[];
    required?: boolean;
    error?: string;
    placeholder?: string;
    rows?: number;
    hint?: string;
    disabled?: boolean;
    children?: ReactNode;
}

const baseClass =
    "w-full rounded-lg border bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 disabled:bg-slate-100";

export default function FormField({
    label,
    name,
    value = "",
    onChange,
    type = "text",
    options = [],
    required = false,
    error,
    placeholder,
    rows = 4,
    hint,
    disabled = false,
    children,
}: FormFieldProps) {
    const common = {
        id: name,
        name,
        value: String(value ?? ""),
        disabled,
        required,
        className: `${baseClass} ${error ? "border-red-500" : "border-slate-300"
            }`,
        onChange: (
            event: ChangeEvent<
                HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
            >
        ) => onChange(name, event.target.value),
    };

    return (
        <div className="min-w-0">
            <label
                htmlFor={name}
                className="mb-1.5 block text-sm font-medium text-slate-700"
            >
                {label}
                {required && <span className="ml-1 text-red-600">*</span>}
            </label>

            {type === "textarea" ? (
                <textarea
                    {...common}
                    rows={rows}
                    placeholder={placeholder}
                />
            ) : type === "select" ? (
                <select {...common}>
                    <option value="">
                        {placeholder ?? `Select ${label.toLowerCase()}`}
                    </option>

                    {options.map((option) => (
                        <option key={option.value} value={option.value}>
                            {option.label}
                        </option>
                    ))}
                </select>
            ) : (
                <input {...common} type={type} placeholder={placeholder} />
            )}

            {children}

            {hint && (
                <p className="mt-1 text-xs text-slate-500">{hint}</p>
            )}

            {error && (
                <p className="mt-1 text-sm text-red-600">{error}</p>
            )}
        </div>
    );
}