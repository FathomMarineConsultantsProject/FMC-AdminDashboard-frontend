import type { BlockForm } from "../block.types";

import AssetUploader from "../../../shared/components/AssetUploader";

type Props = {
    block: BlockForm;
    onChange: (b: BlockForm) => void;
};

export default function ImageBlockEditor({
    block,
    onChange
}: Props) {

    return (

        <div className="min-w-0 space-y-4">

            {/* EDITOR DESCRIPTION */}

            <p className="text-xs leading-relaxed text-slate-500">
                Add a relevant image to support the learning
                content and improve visual understanding.
            </p>


            {/* EXISTING ASSET UPLOADER */}

            <div className="min-w-0">

                <AssetUploader

                    value={
                        block.image ?? {
                            assetId: null
                        }
                    }

                    onChange={image =>
                        onChange({
                            ...block,
                            image
                        })
                    }

                />

            </div>


            {/* IMAGE GUIDELINE */}

            <div className="
                flex items-start gap-2.5
                rounded-lg
                border border-teal-100/80
                bg-teal-50/40
                px-3.5 py-3
            ">

                <svg
                    width="17"
                    height="17"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="mt-0.5 shrink-0 text-teal-700"
                    aria-hidden="true"
                >
                    <circle cx="12" cy="12" r="10" />
                    <path d="M12 11v5M12 8h.01" />
                </svg>

                <p className="text-xs leading-relaxed text-teal-800">
                    Use clear, relevant images that complement
                    the lesson content.
                </p>

            </div>

        </div>
    );
}