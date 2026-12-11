const headerButton = `
    inline-flex min-h-10 shrink-0
    items-center justify-center gap-2
    rounded-lg border border-slate-200
    bg-white px-3 py-2
    text-xs font-semibold text-slate-700
    transition
    hover:bg-teal-50 hover:text-teal-700
    disabled:cursor-not-allowed disabled:opacity-50
    sm:text-sm
`;

export default function PlayerHeader({
    title,
    sidebarOpen,
    connectionStatus,
    searchOpen,
    exiting,
    onToggleSidebar,
    onToggleSearch,
    onReconnect,
    onExit
}: {
    title: string;
    progress: number;
    sidebarOpen: boolean;
    connectionStatus: string;
    searchOpen: boolean;
    exiting: boolean;
    onToggleSidebar: () => void;
    onToggleSearch?: () => void;
    onReconnect?: () => Promise<unknown>;
    onExit: () => Promise<unknown>;
}) {
    return (
        <header className="sticky top-0 z-10 border-b border-slate-200 bg-white shadow-sm">

            <div className="mx-auto flex max-w-screen-2xl flex-wrap items-center gap-3 px-4 py-4 sm:px-6 lg:px-8">

                {/* SIDEBAR TOGGLE */}

                <button
                    type="button"
                    onClick={onToggleSidebar}
                    aria-expanded={sidebarOpen}
                    className={headerButton}
                >
                    <svg
                        viewBox="0 0 24 24"
                        width="18"
                        height="18"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                        aria-hidden="true"
                    >
                        <path d="M4 6h16M4 12h16M4 18h16" />
                    </svg>

                    {sidebarOpen ? "Hide" : "Show"} lessons
                </button>

                {/* TRAINING TITLE */}

                <div className="flex min-w-0 flex-1 basis-48 flex-col gap-1">

                    <span className="text-[10px] font-semibold uppercase tracking-widest text-teal-700">
                        Learning centre
                    </span>

                    <strong className="break-words text-base font-semibold leading-snug text-slate-900 sm:text-lg">
                        {title}
                    </strong>

                </div>

                {/* HEADER ACTIONS */}

                <div className="flex flex-wrap items-center gap-2 sm:gap-3">

                    {/* PROGRESS AND CONNECTION STATUS */}

                    {/* <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-600">

                        <span className="tabular-nums text-teal-700">
                            {Math.round(progress)}%
                        </span>

                        <span
                            className="mx-2 text-slate-400"
                            aria-hidden="true"
                        >
                            ·
                        </span>

                        <span className="capitalize">
                            {connectionStatus}
                        </span>

                    </div> */}

                    {/* SEARCH */}

                    {onToggleSearch && (
                        <button
                            type="button"
                            onClick={onToggleSearch}
                            aria-expanded={searchOpen}
                            className={headerButton}
                        >
                            <svg
                                viewBox="0 0 24 24"
                                width="17"
                                height="17"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.8"
                                strokeLinecap="round"
                                aria-hidden="true"
                            >
                                <circle cx="10.5" cy="10.5" r="6.5" />
                                <path d="m16 16 4 4" />
                            </svg>

                            {searchOpen ? "Hide search" : "Search"}
                        </button>
                    )}

                    {/* RECONNECT */}

                    {onReconnect && connectionStatus === "offline" && (
                        <button
                            type="button"
                            onClick={() => void onReconnect()}
                            className={headerButton}
                        >
                            Reconnect
                        </button>
                    )}

                    {/* EXIT TRAINING */}

                    <button
                        type="button"
                        disabled={exiting}
                        onClick={() => void onExit()}
                        className={`${headerButton} border-slate-300`}
                    >
                        <svg
                            viewBox="0 0 24 24"
                            width="17"
                            height="17"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.7"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                        >
                            <path d="M10 17l5-5-5-5M15 12H3M14 3h6v18h-6" />
                        </svg>

                        Exit
                    </button>

                </div>
            </div>
        </header>
    );
}