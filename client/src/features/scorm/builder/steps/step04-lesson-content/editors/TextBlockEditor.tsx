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
    transition-all duration-200
    hover:border-slate-300
    focus:border-teal-500
    focus:ring-4 focus:ring-teal-500/10
    disabled:cursor-not-allowed
    disabled:opacity-60
`;


export default function TextBlockEditor({
    block,
    onChange
}: Props) {

    const c = block.content;


    // Existing content update logic.

    function set(key: string, v: string) {

        onChange({
            ...block,
            content: {
                ...c,
                [key]: v
            }
        });
    }


    return (

        <div className="min-w-0 space-y-5">

            {/* =========================================
                HEADING FIELD
            ========================================= */}

            {block.block_variant !== "paragraph" && (

                <label className="block space-y-2">

                    <div className="flex items-center gap-2">

                        <svg
                            width="17"
                            height="17"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.7"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="text-teal-700"
                            aria-hidden="true"
                        >
                            <path d="M5 5v14M19 5v14M5 12h14" />
                        </svg>

                        <span className="text-sm font-medium text-slate-700">
                            Heading
                        </span>

                    </div>

                    <input
                        type="text"
                        className={`
                            ${inputClass}
                            font-medium
                        `}
                        placeholder="Enter a heading..."
                        value={String(
                            c.heading ?? c.text ?? ""
                        )}
                        onChange={e =>
                            set(
                                "heading",
                                e.target.value
                            )
                        }
                    />

                    <span className="block text-xs text-slate-500">
                        Use a concise heading to introduce
                        the learning content.
                    </span>

                </label>

            )}


            {/* =========================================
                PARAGRAPH FIELD
            ========================================= */}

            {block.block_variant !== "heading" && (

                <label className="block space-y-2">

                    <div className="flex items-center gap-2">

                        <svg
                            width="17"
                            height="17"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.7"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="text-teal-700"
                            aria-hidden="true"
                        >
                            <path d="M4 6h16M4 10h16M4 14h16M4 18h10" />
                        </svg>

                        <span className="text-sm font-medium text-slate-700">
                            Paragraph
                        </span>

                    </div>

                    <textarea
                        rows={4}
                        className={`
                            ${inputClass}
                            min-h-[130px]
                            resize-y
                            leading-relaxed
                        `}
                        placeholder="Enter the learning content..."
                        value={String(
                            c.paragraph ?? c.text ?? ""
                        )}
                        onChange={e =>
                            set(
                                "paragraph",
                                e.target.value
                            )
                        }
                    />

                    <span className="block text-xs leading-relaxed text-slate-500">
                        Write clear and structured learning
                        content for this lesson.
                    </span>

                </label>

            )}

        </div>
    );
}