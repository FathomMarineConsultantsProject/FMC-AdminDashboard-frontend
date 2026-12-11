import type { BlockForm } from "../block.types";

type Props = {
    block: BlockForm;
    onChange: (b: BlockForm) => void;
};

export default function ListBlockEditor({
    block,
    onChange
}: Props) {

    const items = Array.isArray(block.content.items)
        ? block.content.items
        : [];


    // Presentational count only.

    const itemCount = items.filter(
        item => String(item).trim().length > 0
    ).length;


    return (

        <div className="min-w-0 space-y-4">

            {/* FIELD HEADER */}

            <div className="
                flex flex-wrap
                items-center justify-between
                gap-3
            ">

                <div className="flex items-center gap-2.5">

                    <div className="
                        flex h-9 w-9
                        shrink-0
                        items-center justify-center
                        rounded-lg
                        border border-teal-100
                        bg-teal-50
                        text-teal-700
                    ">

                        <svg
                            width="20"
                            height="20"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.7"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                        >
                            <path d="M9 6h11M9 12h11M9 18h11" />
                            <path d="M4 6h.01M4 12h.01M4 18h.01" />
                        </svg>

                    </div>

                    <div>

                        <h4 className="text-sm font-semibold text-slate-700">
                            List Content
                        </h4>

                        <p className="mt-0.5 text-xs text-slate-500">
                            Enter one item per line.
                        </p>

                    </div>

                </div>


                {/* ITEM COUNT */}

                <span className="
                    rounded-full
                    bg-teal-50
                    px-3 py-1.5
                    text-xs font-medium
                    tabular-nums
                    text-teal-700
                ">

                    {itemCount}
                    {" "}
                    {itemCount === 1 ? "item" : "items"}

                </span>

            </div>


            {/* EXISTING LIST INPUT */}

            <label className="block space-y-2">

                <span className="sr-only">
                    One item per line
                </span>

                <textarea
                    rows={4}
                    className="
                        block w-full
                        min-h-[130px]
                        rounded-lg
                        border border-slate-200
                        bg-white
                        px-3.5 py-3
                        text-sm
                        leading-7
                        text-slate-800
                        placeholder:text-slate-400
                        outline-none
                        resize-y
                        transition-all duration-200
                        hover:border-slate-300
                        focus:border-teal-500
                        focus:ring-4
                        focus:ring-teal-500/10
                        disabled:cursor-not-allowed
                        disabled:opacity-60
                    "
                    placeholder={
                        "Enter the first list item\n" +
                        "Enter the second list item\n" +
                        "Enter the third list item"
                    }
                    value={items.join("\n")}
                    onChange={e =>
                        onChange({
                            ...block,
                            content: {
                                ...block.content,
                                items: e.target.value.split("\n")
                            }
                        })
                    }
                />

            </label>


            {/* INFORMATION */}

            <p className="text-xs leading-relaxed text-slate-500">
                Each new line represents a separate list item.
            </p>

        </div>
    );
}