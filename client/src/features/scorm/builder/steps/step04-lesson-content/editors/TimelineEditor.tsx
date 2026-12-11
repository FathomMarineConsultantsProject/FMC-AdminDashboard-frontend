import type { BlockForm } from "../block.types";

type Props = {
    block: BlockForm;
    onChange: (b: BlockForm) => void;
};


// =====================================================
// SHARED INPUT STYLE
// =====================================================

const inputClass = `
    block w-full
    rounded-lg
    border border-slate-200
    bg-white
    px-3.5 py-3
    text-sm text-slate-800
    placeholder:text-slate-400
    outline-none
    resize-y
    transition-all duration-200
    hover:border-slate-300
    focus:border-teal-500
    focus:ring-4 focus:ring-teal-500/10
    disabled:cursor-not-allowed
    disabled:opacity-60
`;


export default function TimelineEditor({
    block,
    onChange
}: Props) {

    const items = Array.isArray(block.content.items)
        ? block.content.items as Record<string, unknown>[]
        : [];


    // Existing content update logic.

    function change(items: Record<string, unknown>[]) {

        onChange({
            ...block,
            content: {
                ...block.content,
                items: items
            }
        });
    }


    return (

        <div className="min-w-0 space-y-4">

            {/* EDITOR DESCRIPTION */}

            <p className="text-xs leading-relaxed text-slate-500">
                Present a sequence of events, procedures
                or important steps in chronological order.
            </p>


            {/* TIMELINE ENTRIES */}

            <div className="min-w-0 space-y-4">

                {items.map((item, i) => (

                    <div
                        key={i}
                        className="relative flex min-w-0 gap-3"
                    >

                        {/* =================================
                            TIMELINE NODE
                        ================================= */}

                        <div className="
                            relative
                            flex w-8 shrink-0
                            flex-col items-center
                        ">

                            {/* CONNECTING LINE */}

                            {i !== items.length - 1 && (

                                <div
                                    className="
                                        absolute
                                        bottom-[-16px]
                                        top-8
                                        w-px
                                        bg-gradient-to-b
                                        from-teal-300
                                        to-teal-100
                                    "
                                    aria-hidden="true"
                                />

                            )}


                            {/* NUMBERED NODE */}

                            <div className="
                                relative z-10
                                flex h-8 w-8
                                items-center justify-center
                                rounded-full
                                border border-teal-200
                                bg-gradient-to-br
                                from-emerald-100
                                to-teal-50
                                text-xs font-semibold
                                text-teal-700
                            ">

                                {String(i + 1).padStart(2, "0")}

                            </div>

                        </div>


                        {/* =================================
                            TIMELINE ENTRY CARD
                        ================================= */}

                        <div className="
                            min-w-0 flex-1
                            overflow-hidden
                            rounded-xl
                            border border-slate-200/80
                            bg-white
                        ">

                            {/* ENTRY HEADER */}

                            <div className="
                                flex flex-wrap
                                items-center
                                justify-between gap-2
                                border-b border-slate-200/60
                                bg-gradient-to-r
                                from-emerald-50/70
                                via-white
                                to-sky-50/50
                                px-3.5 py-3
                            ">

                                <h4 className="text-sm font-semibold text-slate-700">
                                    Entry {i + 1}
                                </h4>


                                {/* REMOVE ENTRY */}

                                <button
                                    type="button"
                                    onClick={() =>
                                        change(
                                            items.filter(
                                                (_, j) => j !== i
                                            )
                                        )
                                    }
                                    className="
                                        inline-flex
                                        items-center gap-1.5
                                        rounded-md
                                        border border-red-100
                                        bg-white
                                        px-2.5 py-1.5
                                        text-xs font-medium
                                        text-red-600
                                        transition-colors
                                        hover:border-red-200
                                        hover:bg-red-50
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
                                        <path d="M3 6h18M8 6V4h8v2" />
                                        <path d="M19 6l-1 14H6L5 6" />
                                        <path d="M10 10v6M14 10v6" />
                                    </svg>

                                    Remove

                                </button>

                            </div>


                            {/* ENTRY FIELDS */}

                            <div className="space-y-4 p-4">

                                {/* EVENT / STEP */}

                                <label className="block space-y-2">

                                    <span className="text-sm font-medium text-slate-700">
                                        Event / Step
                                    </span>

                                    <textarea
                                        rows={2}
                                        className={inputClass}
                                        placeholder="Enter the event or step title..."
                                        value={String(item.title ?? "")}
                                        onChange={e =>
                                            change(
                                                items.map((x, j) =>
                                                    i === j
                                                        ? {
                                                            ...x,
                                                            title: e.target.value
                                                        }
                                                        : x
                                                )
                                            )
                                        }
                                    />

                                </label>


                                {/* DESCRIPTION */}

                                <label className="block space-y-2">

                                    <span className="text-sm font-medium text-slate-700">
                                        Description
                                    </span>

                                    <textarea
                                        rows={3}
                                        className={`
                                            ${inputClass}
                                            leading-relaxed
                                        `}
                                        placeholder="Describe this event or step..."
                                        value={String(
                                            item.text ??
                                            item.description ??
                                            item.content ??
                                            ""
                                        )}
                                        onChange={e =>
                                            change(
                                                items.map((x, j) =>
                                                    i === j
                                                        ? {
                                                            ...x,
                                                            text: e.target.value,
                                                            description: e.target.value,
                                                            content: e.target.value
                                                        }
                                                        : x
                                                )
                                            )
                                        }
                                    />

                                </label>

                            </div>

                        </div>

                    </div>

                ))}

            </div>


            {/* =========================================
                ADD TIMELINE ENTRY
            ========================================= */}

            <button
                type="button"
                onClick={() =>
                    change([
                        ...items,
                        {
                            title: "",
                            text: ""
                        }
                    ])
                }
                className="
                    flex w-full
                    items-center justify-center gap-2
                    rounded-lg
                    border border-dashed border-teal-200
                    bg-gradient-to-r
                    from-emerald-50/70
                    via-white
                    to-sky-50/60
                    px-4 py-3
                    text-sm font-medium text-teal-700
                    transition-all duration-200
                    hover:border-teal-400
                    hover:bg-teal-50
                    focus-visible:outline-none
                    focus-visible:ring-2
                    focus-visible:ring-teal-500
                    disabled:cursor-not-allowed
                    disabled:opacity-50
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
                    aria-hidden="true"
                >
                    <path d="M12 5v14M5 12h14" />
                </svg>

                Add Entry

            </button>

        </div>
    );
}