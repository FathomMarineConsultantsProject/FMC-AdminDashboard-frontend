import { useEffect, useState } from "react";
import type { ImageValue } from "../types/wizard.types";
import { resolveAssetReference } from "../utils/resolveAssetReferences";

interface AssetViewerProps {
    value: ImageValue;
}

export default function AssetViewer({
    value
}: AssetViewerProps) {
    const [url, setUrl] = useState<string | null>(null);
    const [error, setError] = useState(false);

    // Existing asset resolution logic — unchanged.

    useEffect(() => {
        setUrl(null);
        setError(false);

        if (value.file) {
            const u = URL.createObjectURL(value.file);

            setUrl(u);

            return () => URL.revokeObjectURL(u);
        }

        if (!value.assetId) {
            return;
        }

        const c = new AbortController();

        resolveAssetReference(value.assetId, c.signal)
            .then(u => {
                if (!c.signal.aborted) {
                    setUrl(u);
                    setError(!u);
                }
            })
            .catch(() => {
                if (!c.signal.aborted) {
                    setError(true);
                }
            });

        return () => c.abort();

    }, [value.file, value.assetId]);

    // Image preview.

    if (url) {
        return (
            <div className="
                min-w-0 overflow-hidden
                rounded-xl border border-slate-200/80
                bg-white/85
                shadow-[0_2px_10px_rgba(15,23,42,0.025)]
            ">

                {/* PREVIEW HEADER */}

                <div className="
                    flex flex-wrap items-center
                    justify-between gap-3
                    border-b border-slate-200/70
                    bg-gradient-to-r
                    from-emerald-50/70 via-white to-sky-50/60
                    px-4 py-3
                ">
                    <div className="flex items-center gap-2.5">

                        <div className="
                            flex h-8 w-8 shrink-0
                            items-center justify-center
                            rounded-lg bg-teal-100/60
                            text-teal-700
                        ">
                            <svg
                                width="18"
                                height="18"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.7"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                aria-hidden="true"
                            >
                                <rect
                                    x="3"
                                    y="3"
                                    width="18"
                                    height="18"
                                    rx="3"
                                />
                                <circle cx="8.5" cy="8.5" r="1.5" />
                                <path d="m21 15-5-5L5 21" />
                            </svg>
                        </div>

                        <span className="text-sm font-semibold text-slate-700">
                            Image Preview
                        </span>
                    </div>

                    <span className="
                        inline-flex items-center gap-1.5
                        text-xs font-medium text-teal-700
                    ">
                        <span
                            className="h-1.5 w-1.5 rounded-full bg-emerald-500"
                            aria-hidden="true"
                        />

                        Preview available
                    </span>
                </div>

                {/* CENTERED IMAGE */}

                <div className="
                    flex min-w-0 items-center justify-center
                    bg-gradient-to-br
                    from-emerald-50/50 via-slate-50/50 to-sky-50/60
                    p-4 sm:p-5
                ">
                    <img
                        src={url}
                        alt="Selected image"
                        className="
                            block h-auto w-auto
                            max-h-[320px] max-w-full
                            rounded-lg object-contain
                            shadow-[0_4px_16px_rgba(15,23,42,0.08)]
                        "
                        onError={() => {
                            setUrl(null);
                            setError(true);
                        }}
                    />
                </div>

            </div>
        );
    }

    // Image error state.

    if (error) {
        return (
            <div
                role="alert"
                className="
                    flex min-w-0 items-start gap-3
                    rounded-xl border border-amber-200/80
                    bg-amber-50/60 p-4
                "
            >
                <div className="
                    flex h-10 w-10 shrink-0
                    items-center justify-center
                    rounded-lg bg-amber-100
                    text-amber-700
                ">
                    <svg
                        width="22"
                        height="22"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                    >
                        <path d="M10.3 3.9 2.6 17a2 2 0 0 0 1.7 3h15.4a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
                        <path d="M12 9v4M12 17h.01" />
                    </svg>
                </div>

                <div className="min-w-0 space-y-1">
                    <p className="text-sm font-semibold text-amber-900">
                        Image unavailable
                    </p>

                    <p className="text-xs leading-relaxed text-amber-700">
                        The image could not be displayed.
                        You can replace it.
                    </p>
                </div>
            </div>
        );
    }

    // No image selected.

    return null;
}