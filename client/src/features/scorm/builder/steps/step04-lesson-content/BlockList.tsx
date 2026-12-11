import type { BlockForm } from "./block.types";

import BlockEditor from "./BlockEditor";

import { blockRegistry } from "./blockRegistry";

import { newKey } from "../../shared/types/wizard.types";

interface BlockListProps {
    blocks: BlockForm[];
    onChange: (b: BlockForm[]) => void;
}


// =====================================================
// SHARED ACTION BUTTON STYLES
// =====================================================

const iconButtonClass = `
    inline-flex h-8 w-8
    shrink-0
    items-center justify-center
    rounded-md
    border border-slate-200
    bg-white
    text-slate-600
    transition-all duration-200
    hover:border-teal-200
    hover:bg-teal-50
    hover:text-teal-700
    focus-visible:outline-none
    focus-visible:ring-2
    focus-visible:ring-teal-500
    disabled:cursor-not-allowed
    disabled:opacity-35
`;

const actionButtonClass = `
    inline-flex h-8
    items-center justify-center
    gap-1.5
    rounded-md
    border border-slate-200
    bg-white
    px-2.5
    text-xs font-medium
    text-slate-600
    transition-colors duration-200
    hover:border-teal-200
    hover:bg-teal-50
    hover:text-teal-700
    focus-visible:outline-none
    focus-visible:ring-2
    focus-visible:ring-teal-500
    disabled:cursor-not-allowed
    disabled:opacity-40
`;


// =====================================================
// BLOCK LIST
// =====================================================

export default function BlockList({
    blocks,
    onChange
}: BlockListProps) {

    return (

        <div className="min-w-0 space-y-4">

            {blocks.map((b, i) => {

                const blockLabel =
                    blockRegistry.find(
                        x =>
                            x.type === b.block_type &&
                            x.variant === b.block_variant
                    )?.label ?? b.block_variant;

                return (

                    <article
                        key={b.key}
                        className="
                            min-w-0
                            overflow-hidden
                            rounded-xl
                            border border-slate-200/80
                            bg-white
                            shadow-[0_2px_8px_rgba(15,23,42,0.025)]
                            transition-shadow duration-200
                            hover:shadow-[0_3px_12px_rgba(15,23,42,0.05)]
                        "
                    >

                        {/* =================================
                            BLOCK HEADER
                        ================================= */}

                        <div className="
                            flex flex-wrap
                            items-center
                            justify-between
                            gap-3
                            border-b border-slate-200/70
                            bg-gradient-to-r
                            from-emerald-50/80
                            via-white/70
                            to-sky-50/60
                            px-3.5 py-3.5
                        ">

                            {/* BLOCK NUMBER AND TYPE */}

                            <div className="
                                flex min-w-0
                                flex-1
                                items-center gap-2.5
                            ">

                                <span className="
                                    flex h-8 w-8
                                    shrink-0
                                    items-center justify-center
                                    rounded-lg
                                    border border-teal-100
                                    bg-teal-50
                                    text-xs font-semibold
                                    tabular-nums
                                    text-teal-700
                                ">

                                    {String(i + 1).padStart(2, "0")}

                                </span>

                                <div className="min-w-0">

                                    <h4 className="
                                        break-words
                                        text-sm font-semibold
                                        text-slate-800
                                    ">

                                        {blockLabel}

                                    </h4>

                                    <p className="
                                        mt-0.5
                                        text-[11px]
                                        text-slate-500
                                    ">

                                        Block {i + 1}

                                    </p>

                                </div>

                            </div>


                            {/* =================================
                                BLOCK ACTIONS
                            ================================= */}

                            <div className="flex flex-wrap items-center gap-1.5">

                                {/* MOVE BLOCK UP */}

                                <button
                                    type="button"
                                    disabled={i === 0}
                                    title="Move block up"
                                    aria-label={`Move block ${i + 1} up`}
                                    className={iconButtonClass}

                                    onClick={() => {

                                        const a = [...blocks];

                                        [a[i - 1], a[i]] = [
                                            a[i],
                                            a[i - 1]
                                        ];

                                        onChange(a);
                                    }}
                                >

                                    <svg
                                        width="15"
                                        height="15"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="1.8"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        aria-hidden="true"
                                    >
                                        <path d="M12 19V5" />
                                        <path d="m5 12 7-7 7 7" />
                                    </svg>

                                </button>


                                {/* MOVE BLOCK DOWN */}

                                <button
                                    type="button"
                                    disabled={i === blocks.length - 1}
                                    title="Move block down"
                                    aria-label={`Move block ${i + 1} down`}
                                    className={iconButtonClass}

                                    onClick={() => {

                                        const a = [...blocks];

                                        [a[i + 1], a[i]] = [
                                            a[i],
                                            a[i + 1]
                                        ];

                                        onChange(a);
                                    }}
                                >

                                    <svg
                                        width="15"
                                        height="15"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="1.8"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        aria-hidden="true"
                                    >
                                        <path d="M12 5v14" />
                                        <path d="m19 12-7 7-7-7" />
                                    </svg>

                                </button>


                                {/* DUPLICATE BLOCK */}

                                <button
                                    type="button"
                                    title="Duplicate block"
                                    className={actionButtonClass}

                                    onClick={() =>
                                        onChange([

                                            ...blocks.slice(0, i + 1),

                                            {
                                                ...b,

                                                id: undefined,

                                                key: newKey(),

                                                content: structuredClone(
                                                    b.content
                                                ),

                                                assets: structuredClone(
                                                    b.assets
                                                )
                                            },

                                            ...blocks.slice(i + 1)
                                        ])
                                    }
                                >

                                    <svg
                                        width="14"
                                        height="14"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="1.7"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        aria-hidden="true"
                                    >
                                        <rect
                                            x="8"
                                            y="8"
                                            width="12"
                                            height="12"
                                            rx="2"
                                        />

                                        <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" />
                                    </svg>

                                    Duplicate

                                </button>


                                {/* REMOVE BLOCK */}

                                <button
                                    type="button"
                                    title="Remove block"

                                    onClick={() =>
                                        onChange(
                                            blocks.filter(
                                                x => x.key !== b.key
                                            )
                                        )
                                    }

                                    className="
                                        inline-flex h-8
                                        items-center justify-center
                                        gap-1.5
                                        rounded-md
                                        border border-red-100
                                        bg-white
                                        px-2.5
                                        text-xs font-medium
                                        text-red-600
                                        transition-colors duration-200
                                        hover:border-red-200
                                        hover:bg-red-50
                                        hover:text-red-700
                                        focus-visible:outline-none
                                        focus-visible:ring-2
                                        focus-visible:ring-red-400
                                        disabled:cursor-not-allowed
                                        disabled:opacity-40
                                    "
                                >

                                    <svg
                                        width="14"
                                        height="14"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="1.7"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        aria-hidden="true"
                                    >
                                        <path d="M3 6h18" />
                                        <path d="M8 6V4h8v2" />
                                        <path d="M19 6l-1 14H6L5 6" />
                                        <path d="M10 10v6M14 10v6" />
                                    </svg>

                                    Remove

                                </button>

                            </div>

                        </div>


                        {/* =================================
                            BLOCK EDITOR

                            Existing image removal and
                            block update logic preserved.
                        ================================= */}

                        <div className="min-w-0 p-4">

                            <BlockEditor

                                block={b}

                                onChange={v =>
                                    onChange(

                                        v.image &&
                                        !v.image.assetId &&
                                        !v.image.file &&
                                        (b.image?.assetId || b.image?.file)

                                            ? blocks.filter(
                                                x => x.key !== v.key
                                            )

                                            : blocks.map(
                                                x =>
                                                    x.key === v.key
                                                        ? v
                                                        : x
                                            )
                                    )
                                }

                            />

                        </div>

                    </article>
                );
            })}

        </div>
    );
}