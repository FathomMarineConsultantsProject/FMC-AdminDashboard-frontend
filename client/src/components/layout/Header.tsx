import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "@/config/axios";

import LanguageSelector from "../LanguageSelector";

const Header: React.FC = () => {
    const navigate = useNavigate();
    const user = localStorage.getItem("username");

    const [seaMiles, setSeaMiles] = useState<number>(0);

    const [loadingSeaMiles, setLoadingSeaMiles] =
        useState<boolean>(true);


    // =====================================================
    // HEADER THEME
    // =====================================================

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


    // =====================================================
    // HEADER UI
    // =====================================================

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

            <div className="
                flex
                justify-between
                items-center
                gap-3
                px-3
                sm:px-6
                py-4
            ">

                {/* =====================================================
                    LOGO SECTION
                ===================================================== */}

                <div className="
                    flex
                    min-w-0
                    items-center
                    gap-3
                    cursor-pointer
                    group
                ">

                    {/* Logo Icon */}

                    <div
                        className="
                            w-10 h-10
                            shrink-0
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
                            aria-hidden="true"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M12 19.5v-15m0 0l-6.75 6.75M12 4.5l6.75 6.75"
                            />
                        </svg>

                    </div>


                    {/* Dashboard Title */}

                    <h1
                        className={`
                            text-sm
                            sm:text-xl
                            font-bold
                            ${theme.title}
                            tracking-tight
                            break-words
                        `}
                    >

                        Marine Dashboard

                    </h1>

                </div>


                {/* =====================================================
                    RIGHT SECTION
                ===================================================== */}

                <div className="
                    flex
                    shrink-0
                    items-center
                    gap-2
                    sm:gap-4
                    lg:gap-6
                ">


                    {/* =================================================
                        LANGUAGE TRANSLATION
                    ================================================= */}

                    <LanguageSelector />


                    {/* =================================================
                        SEAMILES
                    ================================================= */}

                    {/* =================================================
    SEAMILES BUTTON
================================================= */}

                    <button
                        type="button"
                        translate="no"
                        onClick={() => navigate("/seamiles")}
                        title="View SeaMiles & Training Engagement"
                        aria-label="Open SeaMiles page"
                        className="
                                flex items-center gap-2 sm:gap-3
                                px-2 sm:px-3 py-2
                                rounded-xl
                                bg-white/70
                                border border-[#0B7285]/15
                                shadow-sm
                                transition-all duration-300
                                cursor-pointer
                                text-left
                                hover:bg-white
                                hover:shadow-md
                                hover:border-[#0B7285]/40
                                active:scale-[0.98]
                                focus-visible:outline-none
                                focus-visible:ring-2
                                focus-visible:ring-[#0B7285]/40
    "
                    >

                        {/* SeaMiles Logo */}

                        <div className="
                            w-7 h-7
                            sm:w-9 sm:h-9
                            shrink-0
                            rounded-lg
                            flex items-center justify-center
                            bg-white
                            shadow-sm
                            overflow-hidden
                        ">

                            <img
                                src="/images/seamiles.png"
                                alt="SeaMiles"
                                className="
                                    w-6 h-6
                                    sm:w-8 sm:h-8
                                    object-contain
                                "
                                                />

                        </div>

                        {/* SeaMiles Value */}

                        <div className="leading-tight">

                            <span className="
                                block
                                text-[10px]
                                font-bold
                                uppercase
                                tracking-wider
                                text-slate-400
                            ">
                                SeaMiles
                            </span>

                            <span className="
                                block
                                text-sm
                                font-bold
                                text-[#0B7285]
                                tabular-nums
                            ">
                                {loadingSeaMiles
                                    ? "..."
                                    : seaMiles.toFixed(2)
                                }
                            </span>

                        </div>

                    </button>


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


                        {/* Username should not be translated */}

                        <span
                            translate="no"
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