import {
    blockRegistry,
    type BlockChoice
} from "./blockRegistry";

interface BlockSelectorProps {
    onAdd: (c: BlockChoice) => void;
}


// =====================================================
// PRESENTATIONAL ICONS
// =====================================================

function ContentIcon({
    type,
    variant
}: {
    type: string;
    variant: string;
}) {

    const iconPaths: Record<string, string> = {

        text:
            "M4 6h16M4 10h16M4 14h12M4 18h8",

        image:
            "M3 3h18v18H3zM3 17l6-6 4 4 4-5 4 5M8 8h.01",

        list:
            "M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01",

        flashcard:
            "M4 6h16v12H4zM8 10h8M8 14h5",

        accordion:
            "M3 4h18v5H3zM3 15h18v5H3zM16 6.5h2M16 17.5h2M5 12h14",

        timeline:
            "M6 3v18M6 6h4M6 12h4M6 18h4M13 6h7M13 12h5M13 18h7",

        knowledge_check:
            "M9 11l2 2 4-4M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
    };

    const path =
        iconPaths[variant] ??
        iconPaths[type] ??
        "M12 5v14M5 12h14";

    return (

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
            <path d={path} />
        </svg>
    );
}


// =====================================================
// CONTENT SELECTOR
// =====================================================

export default function BlockSelector({
    onAdd
}: BlockSelectorProps) {

    return (

        <aside className="
            min-w-0
            overflow-hidden
            rounded-xl
            border border-slate-200/80
            bg-white/85
            shadow-[0_2px_10px_rgba(15,23,42,0.025)]
        ">

            {/* PANEL HEADER */}

            <div className="
                border-b border-slate-200/70
                bg-gradient-to-r
                from-emerald-50/70
                to-sky-50/50
                px-4 py-4
            ">

                <div className="flex items-center gap-2">

                    <div className="
                        flex h-8 w-8
                        shrink-0
                        items-center justify-center
                        rounded-lg
                        border border-teal-100
                        bg-teal-50
                        text-teal-700
                    ">

                        <svg
                            width="19"
                            height="19"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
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
                            <path d="M12 8v8M8 12h8" />
                        </svg>

                    </div>

                    <h3 className="text-sm font-semibold text-slate-800">
                        Add Content
                    </h3>

                </div>

                <p className="mt-2 text-xs leading-relaxed text-slate-500">
                    Choose a content type to add to the
                    selected lesson.
                </p>

            </div>


            {/* =====================================
                EXISTING CONTENT TYPE REGISTRY
            ===================================== */}

            <div className="
                grid grid-cols-1
                gap-2
                p-3
                sm:grid-cols-2
                xl:grid-cols-1
            ">

                {blockRegistry.map(c => (

                    <button
                        key={c.variant}
                        type="button"
                        onClick={() => onAdd(c)}
                        title={`Add ${c.label}`}
                        className="
                            group
                            flex w-full min-w-0
                            items-center gap-2.5
                            rounded-lg
                            border border-slate-200/80
                            bg-white
                            px-3 py-3
                            text-left
                            transition-all duration-200
                            hover:border-teal-300
                            hover:bg-teal-50/50
                            hover:shadow-sm
                            active:scale-[0.98]
                            focus-visible:outline-none
                            focus-visible:ring-2
                            focus-visible:ring-teal-500
                            disabled:cursor-not-allowed
                            disabled:opacity-50
                        "
                    >

                        {/* CONTENT TYPE ICON */}

                        <span className="
                            flex h-8 w-8
                            shrink-0
                            items-center justify-center
                            rounded-lg
                            bg-gradient-to-br
                            from-emerald-50
                            to-teal-100/70
                            text-teal-700
                            transition-colors
                            group-hover:bg-teal-100
                        ">

                            <ContentIcon
                                type={c.type}
                                variant={c.variant}
                            />

                        </span>


                        {/* CONTENT TYPE LABEL */}

                        <span className="
                            min-w-0 flex-1
                            break-words
                            text-xs font-medium
                            leading-5
                            text-slate-700
                            group-hover:text-teal-800
                        ">

                            {c.label}

                        </span>


                        {/* ADD ICON */}

                        <svg
                            width="15"
                            height="15"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            className="
                                shrink-0
                                text-slate-400
                                transition-colors
                                group-hover:text-teal-700
                            "
                            aria-hidden="true"
                        >
                            <path d="M12 5v14M5 12h14" />
                        </svg>

                    </button>

                ))}

            </div>


            {/* PANEL FOOTER */}

            <div className="
                border-t border-slate-100
                bg-slate-50/50
                px-4 py-3
            ">

                <p className="text-xs leading-relaxed text-slate-500">
                    Content blocks can be reordered and
                    edited after they are added.
                </p>

            </div>

        </aside>
    );
}