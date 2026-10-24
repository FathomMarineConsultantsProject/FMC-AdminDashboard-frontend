interface WizardNavigationProps {
    currentStep: number;
    totalSteps: number;
    submitting?: boolean;
    onPrevious: () => void;
    onNext: () => void;
    onSubmit: () => void;
}

export default function WizardNavigation({
    currentStep,
    totalSteps,
    submitting = false,
    onPrevious,
    onNext,
    onSubmit,
}: WizardNavigationProps) {
    const isLastStep = currentStep === totalSteps - 1;

    return (
        <div className="mt-8 flex items-center justify-between gap-3 border-t border-slate-200 pt-5">
            <button
                type="button"
                onClick={onPrevious}
                disabled={currentStep === 0 || submitting}
                className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
                Previous
            </button>

            {isLastStep ? (
                <button
                    type="button"
                    onClick={onSubmit}
                    disabled={submitting}
                    className="rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
                >
                    {submitting ? "Submitting..." : "Submit incident"}
                </button>
            ) : (
                <button
                    type="button"
                    onClick={onNext}
                    disabled={submitting}
                    className="rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
                >
                    Next
                </button>
            )}
        </div>
    );
}