// Existing error extraction logic — unchanged.

export function errorText(error: unknown): string {
    const e = error as {
        response?: {
            data?: {
                message?: string;
            };
        };
        message?: string;
    };

    return (
        e?.response?.data?.message ??
        e?.message ??
        "Request failed."
    );
}

interface ErrorMessageProps {
    message: string | null;
}

export default function ErrorMessage({
    message
}: ErrorMessageProps) {

    if (!message) {
        return null;
    }

    return (
        <div
            role="alert"
            className="
                relative min-w-0 overflow-hidden
                rounded-xl
                border border-red-200/80
                bg-gradient-to-r
                from-red-50 via-white to-red-50/30
                shadow-[0_2px_10px_rgba(185,28,28,0.03)]
            "
        >
            {/* LEFT ERROR ACCENT */}

            <div
                className="absolute inset-y-0 left-0 w-1 bg-red-500"
                aria-hidden="true"
            />

            <div className="flex items-start gap-3.5 p-4 pl-5">

                {/* ERROR ICON */}

                <div className="
                    flex h-10 w-10 shrink-0
                    items-center justify-center
                    rounded-xl bg-red-100/80
                    text-red-600
                ">
                    <svg
                        width="22"
                        height="22"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                    >
                        <circle cx="12" cy="12" r="9" />
                        <path d="M12 8v4M12 16h.01" />
                    </svg>
                </div>

                {/* ERROR MESSAGE */}

                <div className="min-w-0 flex-1 space-y-1.5">

                    <h4 className="text-sm font-semibold text-red-900">
                        Something went wrong
                    </h4>

                    <p className="
                        whitespace-pre-wrap break-words
                        text-sm leading-relaxed text-red-700
                    ">
                        {message}
                    </p>

                </div>
            </div>
        </div>
    );
}