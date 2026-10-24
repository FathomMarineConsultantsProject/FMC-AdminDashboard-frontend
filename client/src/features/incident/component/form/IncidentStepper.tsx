interface IncidentStepperProps {
    steps: string[];
    currentStep: number;
    onStepClick?: (index: number) => void;
}

export default function IncidentStepper({
    steps,
    currentStep,
    onStepClick,
}: IncidentStepperProps) {
    return (
        <nav aria-label="Incident report progress" className="mb-8">
            <ol className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                {steps.map((step, index) => {
                    const active = index === currentStep;
                    const complete = index < currentStep;

                    return (
                        <li key={step}>
                            <button
                                type="button"
                                onClick={() => onStepClick?.(index)}
                                disabled={!onStepClick || index > currentStep}
                                aria-current={active ? "step" : undefined}
                                className={`flex h-full w-full items-center gap-2 rounded-lg border p-3 text-left text-sm ${active
                                        ? "border-emerald-700 bg-emerald-50 text-emerald-900"
                                        : complete
                                            ? "border-emerald-200 bg-white text-emerald-800"
                                            : "border-slate-200 bg-white text-slate-500"
                                    }`}
                            >
                                <span
                                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${active
                                            ? "bg-emerald-700 text-white"
                                            : complete
                                                ? "bg-emerald-100 text-emerald-800"
                                                : "bg-slate-100 text-slate-600"
                                        }`}
                                >
                                    {complete ? "✓" : index + 1}
                                </span>

                                <span>{step}</span>
                            </button>
                        </li>
                    );
                })}
            </ol>
        </nav>
    );
}