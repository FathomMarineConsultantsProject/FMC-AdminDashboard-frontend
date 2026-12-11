import type { ReactNode } from "react";

export default function PlayerLayout({
    header,
    sidebar,
    footer,
    children,
    sidebarOpen,
    onCloseSidebar
}: {
    header: ReactNode;
    sidebar: ReactNode;
    footer: ReactNode;
    children: ReactNode;
    sidebarOpen: boolean;
    onCloseSidebar: () => void;
}) {
    return (
        <div className="min-h-screen bg-gradient-to-br from-emerald-50/60 via-slate-50 to-sky-50/60">

            {/* PLAYER HEADER */}

            {header}

            <div className="
                mx-auto flex w-full max-w-screen-2xl
                flex-col items-start gap-5
                px-4 py-5
                lg:flex-row lg:gap-7 lg:px-8 lg:py-8
            ">

                {/* LESSON SIDEBAR */}

                {sidebarOpen && (
                    <aside className="
                        w-full min-w-0 shrink-0
                        rounded-xl border border-teal-200
                        bg-emerald-50/70 shadow-sm
                        lg:w-72 xl:w-80
                    ">
                        <div className="flex items-center justify-end border-b border-teal-100 px-4 py-3">
                            <button
                                type="button"
                                onClick={onCloseSidebar}
                                className="
                                    inline-flex items-center gap-2
                                    rounded-lg border border-teal-200
                                    bg-white px-3 py-2
                                    text-xs font-medium text-teal-700
                                    transition hover:bg-teal-50
                                "
                            >
                                <span aria-hidden="true">×</span>
                                Close sidebar
                            </button>
                        </div>

                        <div className="p-3 sm:p-4">
                            {sidebar}
                        </div>
                    </aside>
                )}

                {/* MAIN LEARNING WORKSPACE */}

                <main
                    id="scorm-content"
                    tabIndex={-1}
                    className="
                        w-full min-w-0 flex-1 space-y-6
                        rounded-2xl border border-slate-200
                        bg-white p-4 shadow-sm
                        sm:p-7 lg:p-10
                    "
                >
                    {children}

                    {footer}
                </main>

            </div>
        </div>
    );
}