interface CheckboxOption {
    label: string;
    value: string;
}

interface CheckboxGroupProps {
    label: string;
    options: CheckboxOption[];
    value: string[];
    onChange: (value: string[]) => void;
    columns?: 1 | 2 | 3;
    error?: string;
}

export default function CheckboxGroup({
    label,
    options,
    value,
    onChange,
    columns = 2,
    error,
}: CheckboxGroupProps) {
    const toggle = (item: string) => {
        onChange(
            value.includes(item)
                ? value.filter((v) => v !== item)
                : [...value, item]
        );
    };

    const gridClass = {
        1: "grid-cols-1",
        2: "grid-cols-1 sm:grid-cols-2",
        3: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
    }[columns];

    return (
        <fieldset>
            <legend className="mb-2 block text-sm font-medium text-slate-700">
                {label}
            </legend>

            <div className={`grid gap-2 ${gridClass}`}>
                {options.map((option) => (
                    <label
                        key={option.value}
                        className="flex cursor-pointer items-start gap-2 rounded-lg border border-slate-200 p-3 text-sm hover:bg-slate-50"
                    >
                        <input
                            type="checkbox"
                            className="mt-0.5 accent-emerald-600"
                            checked={value.includes(option.value)}
                            onChange={() => toggle(option.value)}
                        />

                        <span>{option.label}</span>
                    </label>
                ))}
            </div>

            {error && (
                <p className="mt-1 text-sm text-red-600">{error}</p>
            )}
        </fieldset>
    );
}