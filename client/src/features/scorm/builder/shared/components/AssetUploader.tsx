import { useState } from "react";
import { validateAssetFile } from "../api/assetApi";
import type { ImageValue } from "../types/wizard.types";
import AssetViewer from "./AssetViewer";

interface AssetUploaderProps {
    value: ImageValue;
    onChange: (v: ImageValue) => void;
}

export default function AssetUploader({
    value,
    onChange
}: AssetUploaderProps) {
    const [error, setError] = useState("");

    const hasImage = Boolean(value.assetId || value.file);

    return (
        <div className="min-w-0 space-y-4">

            {/* IMAGE PREVIEW */}

            <AssetViewer value={value} />

            {/* IMAGE UPLOAD AREA */}

            <div
                className={`
                    min-w-0 rounded-xl border transition-all duration-200
                    ${hasImage ? "border-solid" : "border-2 border-dashed"}
                    ${error
                        ? "border-red-200 bg-red-50/30"
                        : "border-teal-200 bg-gradient-to-br from-emerald-50/50 via-white to-sky-50/60"
                    }
                `}
            >
                <div
                    className={`
                        flex min-w-0 gap-4
                        ${hasImage
                            ? "flex-col items-start p-4 sm:flex-row sm:items-center sm:justify-between"
                            : "flex-col items-center justify-center px-6 py-10 text-center"
                        }
                    `}
                >

                    {/* UPLOAD ICON AND DESCRIPTION */}

                    <div
                        className={`
                            flex min-w-0 gap-4
                            ${hasImage
                                ? "items-center"
                                : "flex-col items-center"
                            }
                        `}
                    >
                        <div
                            className={`
                                flex shrink-0 items-center justify-center
                                rounded-xl border border-teal-100
                                bg-gradient-to-br from-emerald-100 to-teal-50
                                text-teal-700
                                ${hasImage ? "h-11 w-11" : "h-16 w-16"}
                            `}
                        >
                            <svg
                                width={hasImage ? 22 : 30}
                                height={hasImage ? 22 : 30}
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.7"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                aria-hidden="true"
                            >
                                <path d="M12 16V4" />
                                <path d="m7 9 5-5 5 5" />
                                <path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" />
                            </svg>
                        </div>

                        <div className="min-w-0 space-y-1">
                            <h3 className="text-sm font-semibold text-slate-800">
                                {hasImage
                                    ? "Replace Image"
                                    : "Upload an Image"}
                            </h3>

                            <p className="text-xs leading-relaxed text-slate-500">
                                {hasImage
                                    ? "Choose a new image from your device."
                                    : "Select an image from your device to get started."}
                            </p>

                            <p className="text-xs text-slate-400">
                                JPG, PNG, WebP and GIF
                            </p>
                        </div>
                    </div>

                    {/* IMAGE ACTIONS */}

                    <div
                        className={`
                            flex flex-wrap items-center gap-2.5
                            ${hasImage ? "shrink-0" : "justify-center"}
                        `}
                    >

                        {/* FILE INPUT */}

                        <label
                            className="
                                inline-flex min-h-[42px]
                                cursor-pointer items-center justify-center gap-2
                                rounded-lg
                                bg-gradient-to-r
                                from-emerald-500 via-teal-600 to-teal-700
                                px-4 py-2.5
                                text-sm font-semibold text-white
                                shadow-sm
                                transition-all duration-200
                                hover:from-emerald-600 hover:to-teal-800
                                focus-within:ring-4
                                focus-within:ring-teal-500/20
                                has-[:disabled]:cursor-not-allowed
                                has-[:disabled]:opacity-50
                            "
                        >
                            <svg
                                width="17"
                                height="17"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.8"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                aria-hidden="true"
                            >
                                <path d="M12 16V4M7 9l5-5 5 5" />
                                <path d="M4 16v4h16v-4" />
                            </svg>

                            {hasImage ? "Replace" : "Choose Image"}

                            <input
                                className="sr-only"
                                type="file"
                                accept="image/jpeg,image/png,image/webp,image/gif"
                                onChange={e => {
                                    const f = e.target.files?.[0];

                                    if (f) {
                                        try {
                                            validateAssetFile(f, "image");

                                            onChange({
                                                ...value,
                                                file: f
                                            });

                                            setError("");
                                        } catch (err) {
                                            setError(
                                                (err as Error).message
                                            );
                                        }
                                    }

                                    e.currentTarget.value = "";
                                }}
                            />
                        </label>

                        {/* REMOVE IMAGE */}

                        {hasImage && (
                            <button
                                type="button"
                                onClick={() =>
                                    onChange({ assetId: null })
                                }
                                className="
                                    inline-flex min-h-[42px]
                                    items-center justify-center gap-2
                                    rounded-lg border border-red-200
                                    bg-white px-4 py-2.5
                                    text-sm font-medium text-red-600
                                    transition-colors duration-200
                                    hover:border-red-300 hover:bg-red-50
                                    focus-visible:outline-none
                                    focus-visible:ring-2
                                    focus-visible:ring-red-400
                                    disabled:cursor-not-allowed
                                    disabled:opacity-50
                                "
                            >
                                <svg
                                    width="16"
                                    height="16"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.7"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    aria-hidden="true"
                                >
                                    <path d="M3 6h18M8 6V4h8v2" />
                                    <path d="M19 6l-1 14H6L5 6" />
                                    <path d="M10 10v6M14 10v6" />
                                </svg>

                                Remove
                            </button>
                        )}

                    </div>
                </div>
            </div>

            {/* SELECTED FILE INFORMATION */}

            {value.file && (
                <div className="
                    flex min-w-0 items-center gap-3
                    rounded-lg border border-slate-200/80
                    bg-white/80 px-4 py-3
                ">
                    <div className="
                        flex h-10 w-10 shrink-0
                        items-center justify-center
                        rounded-lg bg-teal-50 text-teal-700
                    ">
                        <svg
                            width="21"
                            height="21"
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

                    <div className="min-w-0 flex-1">
                        <p
                            className="truncate text-sm font-medium text-slate-800"
                            title={value.file.name}
                        >
                            {value.file.name}
                        </p>

                        <p className="mt-0.5 text-xs text-slate-500">
                            {value.file.size >= 1024 * 1024
                                ? `${(
                                    value.file.size /
                                    (1024 * 1024)
                                ).toFixed(2)} MB`
                                : `${(
                                    value.file.size / 1024
                                ).toFixed(1)} KB`}
                        </p>
                    </div>

                    <span className="
                        inline-flex shrink-0 items-center gap-1.5
                        rounded-full bg-emerald-50
                        px-3 py-1
                        text-xs font-medium text-emerald-700
                    ">
                        <svg
                            width="14"
                            height="14"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                        >
                            <path d="m5 12 4 4L19 6" />
                        </svg>

                        Selected
                    </span>
                </div>
            )}

            {/* FILE VALIDATION ERROR */}

            {error && (
                <div
                    role="alert"
                    className="
                        flex items-start gap-3
                        rounded-lg border border-red-200
                        bg-red-50/80 px-4 py-3
                    "
                >
                    <svg
                        width="19"
                        height="19"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="mt-0.5 shrink-0 text-red-600"
                        aria-hidden="true"
                    >
                        <circle cx="12" cy="12" r="9" />
                        <path d="M12 8v4M12 16h.01" />
                    </svg>

                    <div className="min-w-0 space-y-1">
                        <p className="text-sm font-semibold text-red-800">
                            Image upload error
                        </p>

                        <p className="break-words text-sm leading-relaxed text-red-700">
                            {error}
                        </p>
                    </div>
                </div>
            )}

        </div>
    );
}