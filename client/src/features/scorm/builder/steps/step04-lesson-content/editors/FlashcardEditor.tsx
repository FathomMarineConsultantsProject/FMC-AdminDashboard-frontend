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
    leading-relaxed
    transition-all duration-200
    hover:border-slate-300
    focus:border-teal-500
    focus:ring-4 focus:ring-teal-500/10
    disabled:cursor-not-allowed
    disabled:opacity-60
`;


export default function FlashcardEditor({
    block,
    onChange
}: Props) {

    const items = Array.isArray(block.content.cards)
        ? block.content.cards as Record<string, unknown>[]
        : [];


    // Existing content update logic.

    function change(items: Record<string, unknown>[]) {

        onChange({
            ...block,
            content: {
                ...block.content,
                cards: items
            }
        });
    }


    return (

        <div className="min-w-0 space-y-4">

            {/* EDITOR DESCRIPTION */}

            <p className="text-xs leading-relaxed text-slate-500">
                Create interactive flashcards with a question
                or concept on the front and its explanation
                on the back.
            </p>


            {/* FLASHCARD ENTRIES */}

            {items.map((item, i) => (

                <div
                    key={i}
                    className="
                        overflow-hidden
                        rounded-xl
                        border border-slate-200/80
                        bg-white
                    "
                >

                    {/* FLASHCARD HEADER */}

                    <div className="
                        flex items-center
                        justify-between gap-3
                        border-b border-slate-200/60
                        bg-gradient-to-r
                        from-emerald-50/70
                        via-white
                        to-sky-50/60
                        px-4 py-3
                    ">

                        <div className="flex items-center gap-2.5">

                            <span className="
                                flex h-8 w-8
                                shrink-0
                                items-center justify-center
                                rounded-lg
                                bg-teal-100/70
                                text-xs font-semibold
                                text-teal-700
                            ">
                                {String(i + 1).padStart(2, "0")}
                            </span>

                            <span className="text-sm font-semibold text-slate-700">
                                Flashcard {i + 1}
                            </span>

                        </div>


                        {/* REMOVE FLASHCARD */}

                        <button
                            type="button"
                            onClick={() =>
                                change(
                                    items.filter((_, j) => j !== i)
                                )
                            }
                            className="
                                inline-flex items-center gap-1.5
                                rounded-md
                                border border-red-100
                                bg-white
                                px-2.5 py-1.5
                                text-xs font-medium text-red-600
                                transition-colors
                                hover:bg-red-50
                                hover:border-red-200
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


                    {/* FLASHCARD CONTENT */}

                    <div className="
                        grid min-w-0
                        grid-cols-1
                        gap-4 p-4
                        2xl:grid-cols-2
                    ">

                        {/* FRONT SIDE */}

                        <label className="
                            block min-w-0 space-y-3
                            rounded-lg
                            border border-teal-100/80
                            bg-emerald-50/40
                            p-3
                        ">

                            <div className="flex items-center gap-2">

                                <span className="
                                    rounded-md
                                    bg-teal-100/80
                                    px-2 py-1
                                    text-xs font-semibold
                                    text-teal-700
                                ">
                                    Front
                                </span>

                                <span className="text-xs text-slate-500">
                                    Question / Concept
                                </span>

                            </div>

                            <textarea
                                rows={4}
                                className={inputClass}
                                placeholder="Enter the front-side content..."
                                value={String(item.front ?? "")}
                                onChange={e =>
                                    change(
                                        items.map((x, j) =>
                                            i === j
                                                ? {
                                                    ...x,
                                                    front: e.target.value
                                                }
                                                : x
                                        )
                                    )
                                }
                            />

                        </label>


                        {/* BACK SIDE */}

                        <label className="
                            block min-w-0 space-y-3
                            rounded-lg
                            border border-sky-100/80
                            bg-sky-50/40
                            p-3
                        ">

                            <div className="flex items-center gap-2">

                                <span className="
                                    rounded-md
                                    bg-sky-100/80
                                    px-2 py-1
                                    text-xs font-semibold
                                    text-sky-700
                                ">
                                    Back
                                </span>

                                <span className="text-xs text-slate-500">
                                    Answer / Explanation
                                </span>

                            </div>

                            <textarea
                                rows={4}
                                className={inputClass}
                                placeholder="Enter the back-side content..."
                                value={String(item.back ?? "")}
                                onChange={e =>
                                    change(
                                        items.map((x, j) =>
                                            i === j
                                                ? {
                                                    ...x,
                                                    back: e.target.value
                                                }
                                                : x
                                        )
                                    )
                                }
                            />

                        </label>

                    </div>

                </div>

            ))}


            {/* ADD FLASHCARD */}

            <button
                type="button"
                onClick={() =>
                    change([
                        ...items,
                        {
                            front: "",
                            back: ""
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

                Add Flashcard

            </button>

        </div>
    );
}