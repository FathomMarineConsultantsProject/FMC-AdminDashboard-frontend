import type { BlockForm } from "./block.types";

import Text from "./editors/TextBlockEditor";
import Image from "./editors/ImageBlockEditor";
import List from "./editors/ListBlockEditor";
import Flashcard from "./editors/FlashcardEditor";
import Accordion from "./editors/AccordionEditor";
import Timeline from "./editors/TimelineEditor";
import Quiz from "./editors/QuizEditor";

import { blockRegistry } from "./blockRegistry";

interface BlockEditorProps {
    block: BlockForm;
    onChange: (b: BlockForm) => void;
}

export default function BlockEditor(
    props: BlockEditorProps
) {

    const { block: b } = props;


    // =================================================
    // EXISTING LEGACY BLOCK VALIDATION
    // =================================================

    if (
        !blockRegistry.some(
            x =>
                x.type === b.block_type &&
                x.variant === b.block_variant
        )
    ) {

        return (

            <div
                role="status"
                className="
                    flex items-start gap-3
                    rounded-lg
                    border border-amber-200/80
                    bg-amber-50/60
                    px-4 py-4
                "
            >

                {/* WARNING ICON */}

                <div className="
                    flex h-9 w-9
                    shrink-0
                    items-center justify-center
                    rounded-lg
                    bg-amber-100/80
                    text-amber-700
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

                        <path d="M10.3 3.9 2.6 17a2 2 0 0 0 1.7 3h15.4a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />

                        <path d="M12 9v4M12 17h.01" />

                    </svg>

                </div>


                {/* LEGACY BLOCK MESSAGE */}

                <div className="min-w-0 space-y-1">

                    <h4 className="
                        text-sm font-semibold
                        text-amber-900
                    ">

                        Legacy content block

                    </h4>

                    <p className="
                        text-xs leading-relaxed
                        text-amber-800
                    ">

                        Legacy block retained. Remove it to
                        replace it with a supported type.

                    </p>

                </div>

            </div>
        );
    }


    // =================================================
    // EXISTING EDITOR SELECTION LOGIC — UNCHANGED
    // =================================================

    const Editor =

        b.block_type === "text"

            ? Text

            : b.block_type === "image"

                ? Image

                : b.block_type === "list"

                    ? List

                    : b.block_type === "knowledge_check"

                        ? Quiz

                        : b.block_variant === "flashcard"

                            ? Flashcard

                            : b.block_variant === "accordion"

                                ? Accordion

                                : Timeline;


    // =================================================
    // CONTENT EDITOR CONTAINER
    // =================================================

    return (

        <div className="min-w-0 space-y-4">

            <Editor {...props} />

        </div>
    );
}