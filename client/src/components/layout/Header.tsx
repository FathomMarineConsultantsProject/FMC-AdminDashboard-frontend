import React, { useEffect, useState } from "react";
import api from "@/config/axios";
const Header: React.FC = () => {
    const user = localStorage.getItem("username");

    const [seaMiles, setSeaMiles] = useState<number>(0);
    const [loadingSeaMiles, setLoadingSeaMiles] = useState<boolean>(true);

    // Matched to your updated lighter sidebar theme + blue main page
    const theme = {
        // Header background
        bg: "bg-[#ECF7FF]/85",
        border: "border-[#3B82F6]/15",
        title: "text-slate-900",

        // Accent
        accent1: "#0F4C5C",
        accent2: "#0B7285",
        accentBlue: "#3B82F6",

        // Text
        sub: "text-slate-500",
        welcome: "text-[#0B7285]",
    };

    // =====================================================
    // FETCH CURRENT USER SEAMILES
    // =====================================================

    useEffect(() => {
        const fetchSeaMiles = async () => {
            try {
                setLoadingSeaMiles(true);

                const response = await api.get(
                    "/api/seamiles/balance"
                );

                const total = Number(
                    response.data?.total_seamiles ?? 0
                );

                setSeaMiles(total);
            } catch (error) {
                console.error(
                    "Failed to fetch SeaMiles:",
                    error
                );

                setSeaMiles(0);
            } finally {
                setLoadingSeaMiles(false);
            }
        };

        fetchSeaMiles();
    }, []);

    return (
        <header
            className={`
                sticky top-0 z-50 w-full
                backdrop-blur-xl
                ${theme.bg}
                border-b
                ${theme.border}
                shadow-sm
                transition-all duration-300
            `}
        >
            <div className="flex justify-between items-center px-6 py-4">

                {/* =====================================================
                    LOGO SECTION
                ===================================================== */}

                <div className="flex items-center gap-3 cursor-pointer group">

                    {/* Logo Icon */}
                    <div
                        className="
                            w-10 h-10
                            rounded-xl
                            flex items-center justify-center
                            text-white
                            shadow-lg
                            transition-all duration-300
                            group-hover:shadow-black/10
                        "
                        style={{
                            background: `linear-gradient(
                                135deg,
                                ${theme.accent2} 0%,
                                ${theme.accentBlue} 100%
                            )`,
                            boxShadow:
                                "0 10px 22px rgba(0,0,0,0.08)",
                        }}
                    >
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            fill="none"
                            viewBox="0 0 24 24"
                            strokeWidth={2}
                            stroke="currentColor"
                            className="w-6 h-6"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M12 19.5v-15m0 0l-6.75 6.75M12 4.5l6.75 6.75"
                            />
                        </svg>
                    </div>

                    {/* Title */}
                    <h1
                        className={`
                            text-xl
                            font-bold
                            ${theme.title}
                            tracking-tight
                        `}
                    >
                        Marine Dashboard
                    </h1>
                </div>

                {/* =====================================================
                    RIGHT SECTION
                ===================================================== */}

                <div className="flex items-center gap-4 sm:gap-6">

                    {/* =================================================
                        SEAMILES
                    ================================================= */}

                    <div
                        className="
                            flex items-center gap-3
                            px-3 py-2
                            rounded-xl
                            bg-white/70
                            border border-[#0B7285]/15
                            shadow-sm
                            transition-all duration-300
                            hover:shadow-md
                        "
                    >
                        {/* SeaMiles Icon */}
                        <div
                            className="
                                w-9 h-9
                                rounded-lg
                                flex items-center justify-center
                                text-white
                                shadow-sm
                            "
                            style={{
                                background: `linear-gradient(
                                    135deg,
                                    ${theme.accent1},
                                    ${theme.accent2}
                                )`,
                            }}
                        >
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                fill="none"
                                viewBox="0 0 24 24"
                                strokeWidth={2}
                                stroke="currentColor"
                                className="w-5 h-5"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M12 3l2.09 6.26L20 10l-5.91 3.74L12 20l-2.09-6.26L4 10l5.91-.74L12 3z"
                                />
                            </svg>
                        </div>

                        {/* SeaMiles Value */}
                        <div className="leading-tight">
                            <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                SeaMiles
                            </span>

                            <span className="block text-sm font-bold text-[#0B7285]">
                                {loadingSeaMiles
                                    ? "..."
                                    : seaMiles.toFixed(2)}
                            </span>
                        </div>
                    </div>

                    {/* =================================================
                        GREETING SECTION
                    ================================================= */}

                    <div className="hidden md:block text-right">
                        <span
                            className="
                                text-sm
                                font-semibold
                                uppercase
                                tracking-wider
                                block
                                mb-0.5
                            "
                            style={{
                                color: theme.welcome,
                            }}
                        >
                            Welcome back
                        </span>

                        <span
                            className={`
                                text-xs
                                font-bold
                                ${theme.sub}
                            `}
                        >
                            {user}
                        </span>
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Header;