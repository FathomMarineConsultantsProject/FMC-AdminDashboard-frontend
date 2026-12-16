import { useState, useEffect, useRef } from 'react';

const LanguageSelector = () => {

    const [isOpen, setIsOpen] = useState(false);

    const containerRef = useRef<HTMLDivElement>(null);

    const buttonRef = useRef<HTMLButtonElement>(null);


    // ========================================================
    // CLOSE DROPDOWN ON OUTSIDE CLICK OR ESCAPE
    // ========================================================

    useEffect(() => {

        if (!isOpen) return;

        const handleOutsideClick = (event: MouseEvent) => {

            if (
                containerRef.current &&
                !containerRef.current.contains(event.target as Node)
            ) {
                setIsOpen(false);
            }
        };

        const handleEscape = (event: KeyboardEvent) => {

            if (event.key === 'Escape') {

                setIsOpen(false);

                buttonRef.current?.focus();
            }
        };

        document.addEventListener('mousedown', handleOutsideClick);

        document.addEventListener('keydown', handleEscape);

        return () => {

            document.removeEventListener(
                'mousedown',
                handleOutsideClick
            );

            document.removeEventListener(
                'keydown',
                handleEscape
            );
        };

    }, [isOpen]);


    // ========================================================
    // COMPONENT UI
    // ========================================================

    return (

        <div ref={containerRef} className="relative">

            {/* LANGUAGE BUTTON */}

            <button
                ref={buttonRef}
                type="button"
                aria-label="Browser translation instructions"
                aria-expanded={isOpen}
                onClick={() => setIsOpen(previous => !previous)}
                className="
                    flex
                    items-center
                    justify-center
                    gap-2
                    rounded-lg
                    border border-slate-200
                    bg-white
                    px-3 py-2
                    text-sm
                    font-medium
                    text-slate-700
                    transition-colors
                    hover:border-blue-200
                    hover:bg-blue-50
                    hover:text-blue-700
                "
            >

                {/* GLOBE ICON */}

                <svg
                    className="h-5 w-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                >
                    <circle cx="12" cy="12" r="10" />

                    <path d="M2 12h20" />

                    <ellipse
                        cx="12"
                        cy="12"
                        rx="4"
                        ry="10"
                    />
                </svg>

                <span className="hidden sm:inline">
                    Translate
                </span>

                <svg
                    className={`
                        h-4 w-4
                        transition-transform
                        ${isOpen ? 'rotate-180' : ''}
                    `}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    aria-hidden="true"
                >
                    <path d="m6 9 6 6 6-6" />
                </svg>

            </button>


            {/* TRANSLATION DROPDOWN */}

            {isOpen && (

                <div className="
                    absolute
                    right-0
                    top-full
                    z-50
                    mt-2
                    w-[340px]
                    max-w-[calc(100vw-2rem)]
                    rounded-xl
                    border border-slate-200
                    bg-white
                    shadow-xl
                ">

                    {/* DROPDOWN HEADER */}

                    <div className="
                        flex
                        items-center
                        justify-between
                        rounded-t-xl
                        border-b border-slate-100
                        bg-slate-50
                        px-4 py-4
                    ">

                        <div>

                            <h3 className="
                                text-sm
                                font-semibold
                                text-slate-900
                            ">
                                Translate Application
                            </h3>

                            <p className="
                                mt-1
                                text-xs
                                text-slate-500
                            ">
                                Use your preferred language
                            </p>

                        </div>

                        <button
                            type="button"
                            aria-label="Close translation instructions"
                            onClick={() => {

                                setIsOpen(false);

                                buttonRef.current?.focus();
                            }}
                            className="
                                rounded-md
                                p-1
                                text-slate-500
                                hover:bg-slate-200
                            "
                        >
                            <svg
                                className="h-5 w-5"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                aria-hidden="true"
                            >
                                <path d="m6 6 12 12M18 6 6 18" />
                            </svg>
                        </button>

                    </div>


                    {/* DROPDOWN BODY */}

                    <div className="space-y-4 p-4">

                        <p className="text-sm leading-6 text-slate-600">
                            You can translate this application
                            using your browser's built-in
                            translation feature.
                        </p>


                        {/* DESKTOP INSTRUCTIONS */}

                        <h4 className="
                            text-xs
                            font-semibold
                            uppercase
                            tracking-wide
                            text-slate-500
                        ">
                            Desktop Browser
                        </h4>

                        <ol className="space-y-3">

                            {[
                                'Right-click on the webpage.',
                                'Select the Translate option.',
                                'Choose your preferred language.'
                            ].map((step, index) => (

                                <li
                                    key={index}
                                    className="flex items-start gap-3"
                                >

                                    <span className="
                                        flex
                                        h-6 w-6
                                        shrink-0
                                        items-center
                                        justify-center
                                        rounded-full
                                        bg-blue-50
                                        text-xs
                                        font-semibold
                                        text-blue-700
                                    ">
                                        {index + 1}
                                    </span>

                                    <span className="
                                        text-sm
                                        leading-6
                                        text-slate-700
                                    ">
                                        {step}
                                    </span>

                                </li>

                            ))}

                        </ol>


                        {/* MOBILE INSTRUCTIONS */}

                        <div className="
                            rounded-lg
                            border border-slate-200
                            bg-slate-50
                            p-3
                        ">

                            <h4 className="
                                text-sm
                                font-semibold
                                text-slate-800
                            ">
                                Mobile Browser
                            </h4>

                            <p className="
                                mt-1
                                text-xs
                                leading-5
                                text-slate-600
                            ">
                                Open the Chrome browser menu,
                                select Translate and choose
                                your preferred language.
                            </p>

                        </div>


                        {/* AUTOMATIC TRANSLATION */}

                        <div className="
                            rounded-lg
                            border border-blue-100
                            bg-blue-50
                            p-3
                        ">

                            <h4 className="
                                text-sm
                                font-semibold
                                text-blue-800
                            ">
                                Automatic Translation
                            </h4>

                            <p className="
                                mt-1
                                text-xs
                                leading-5
                                text-blue-700
                            ">
                                Configure automatic translation
                                in your browser's language
                                settings to translate the LMS
                                on future visits.
                            </p>

                        </div>


                        {/* TRANSLATION GUIDE */}

                        <a
                            href="https://support.google.com/chrome/answer/173424"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="
                                block
                                w-full
                                rounded-lg
                                border border-slate-200
                                px-3 py-2.5
                                text-center
                                text-sm
                                font-medium
                                text-blue-700
                                hover:bg-blue-50
                            "
                        >
                            Browser Translation Guide
                        </a>

                    </div>

                </div>

            )}

        </div>
    );
};

export default LanguageSelector;