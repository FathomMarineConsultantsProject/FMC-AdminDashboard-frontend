import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";

interface MenuItem {
  title: string;
  route: string;
  icon: React.ReactNode;
  isExternal?: boolean;
  badge?: React.ReactNode;
}

const Sidebar: React.FC = () => {
  const [open, setOpen] = useState<boolean>(true);

  // New Products dropdown
  const [showNewProducts, setShowNewProducts] =
    useState<boolean>(false);

  const [newProductsPosition, setNewProductsPosition] =
    useState({
      top: 0,
      left: 0,
    });

  const navigate = useNavigate();
  const location = useLocation();

  const user = localStorage.getItem("username");

  // =========================================================
  // ROLE
  // =========================================================

  const roleId = Number(localStorage.getItem("role_id"));
  const role = localStorage.getItem("role");
  const userRole = localStorage.getItem("user_role");

  const isSuperAdmin =
    roleId === 1 ||
    role === "super_admin" ||
    role === "superadmin" ||
    userRole === "super_admin" ||
    userRole === "superadmin";

  const isAdmin =
    roleId === 2 ||
    role === "admin" ||
    role === "company_admin" ||
    userRole === "admin" ||
    userRole === "company_admin";

  const canViewReports = isSuperAdmin || isAdmin;

  // =========================================================
  // RESTRICTED ROUTES
  // =========================================================

  const restrictedRoutes = [
    "competency-matrix",
    "training-dashboard",
    "analytics",
    "ai-assistant",
  ];

  // =========================================================
  // MENU CLICK
  // =========================================================

  const handleMenuClick = (
    route: string,
    event?: React.MouseEvent<HTMLButtonElement>
  ) => {
    // New Products should open a side list
    if (route === "new-products") {
      if (event) {
        const rect =
          event.currentTarget.getBoundingClientRect();

        setNewProductsPosition({
          top: rect.top,
          left: rect.right + 8,
        });
      }

      setShowNewProducts((prev) => !prev);
      return;
    }

    navigate(`/${route}`);
  };

  // =========================================================
  // OPEN NEW PRODUCT
  // =========================================================

  const openNewProduct = (url: string) => {
    window.open(url, "_blank", "noopener,noreferrer");

    setShowNewProducts(false);
  };

  // =========================================================
  // SUPPORT
  // =========================================================

  const SUPPORT_EMAIL =
    "contact@fathommarineconsultants.com";

  const emailSubject =
    "Support Request: [Brief Description Here]";

  const emailBody = `Please fill out the details below to help us resolve your issue quickly.

------------------------------------------------------------
ISSUE TYPE: [ Bug / Feature Request / Question ]

DESCRIPTION:
[Please describe what happened and what you expected to happen]

STEPS TO REPRODUCE (If applicable):
1.
2.
3.

------------------------------------------------------------
CONTEXT (Do not edit below this line):
User: ${user || "Guest"}
Time: ${new Date().toLocaleString()}
Sent from Fathom Marine Dashboard`;

  const mailtoLink = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(
    emailSubject
  )}&body=${encodeURIComponent(emailBody)}`;

  // =========================================================
  // THEME
  // =========================================================

  const theme = {
    top: "#FFFFFF",
    bottom: "#FFFFFF",

    activeStart: "#EAF2FF",
    activeEnd: "#EAF2FF",
    activeLeftBar: "#3B82F6",

    text: "#111827",
    textActive: "#111827",
    icon: "#64748B",

    hoverBg: "#F3F4F6",
    divider: "#E5E7EB",

    toggleBg: "#FFFFFF",
    toggleBorder: "#E5E7EB",
  };

  // =========================================================
  // MAIN MENUS
  // =========================================================

  const mainMenus: MenuItem[] = [
    {
      title: "Dashboard",
      route: "dashboard",
      icon: (
        <svg
          className="w-5 h-5 shrink-0"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.8}
            d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"
          />
        </svg>
      ),
    },

    {
      title: "Trainings",
      route: "training",
      icon: (
        <svg
          className="w-5 h-5 shrink-0"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.8}
            d="M4.26 10.147a60.436 60.436 0 00-.491 6.347A48.627 48.627 0 0112 20.904a48.627 48.627 0 018.232-4.41 60.46 60.46 0 00-.491-6.347m-15.482 0a50.57 50.57 0 00-2.658-.813A59.905 59.905 0 0112 3.493a59.902 59.902 0 0110.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.697 50.697 0 0112 13.489a50.702 50.702 0 017.74-3.342M6.75 15a.75.75 0 100-1.5.75.75 0 000 1.5zm0 0v-3.675A55.378 55.378 0 0112 8.443m-7.007 11.55A5.981 5.981 0 006.75 15.75v-1.5"
          />
        </svg>
      ),
    },

    {
      title: "Immersive",
      route: "immersive",
      icon: (
        <svg
          className="w-5 h-5 shrink-0"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.8}
            d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z"
          />

          <polyline
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.8}
            points="3.27 6.96 12 12.01 20.73 6.96"
          />

          <line
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.8}
            x1="12"
            y1="22.08"
            x2="12"
            y2="12"
          />
        </svg>
      ),
    },

    {
      title: "Incidents",
      route: "incidents",
      icon: (
        <svg
          className="w-5 h-5 shrink-0"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.8}
            d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
          />
        </svg>
      ),
    },

    {
      title: "Assessment",
      route: "assessment",
      icon: (
        <svg
          className="w-5 h-5 shrink-0"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.8}
            d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
          />
        </svg>
      ),
    },

    {
      title: "Certificates",
      route: "certificates",
      icon: (
        <svg
          className="w-5 h-5 shrink-0"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.8}
            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
          />
        </svg>
      ),
    },
  ];

  // =========================================================
  // MANAGEMENT MENUS
  // =========================================================

  const managementMenus: MenuItem[] = [
    {
      title: "Crew Management",
      route: "crew",
      icon: (
        <svg
          className="w-5 h-5 shrink-0"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.8}
            d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
          />
        </svg>
      ),
    },

    {
      title: "Companies & Ships",
      route: "ships",
      icon: (
        <svg
          className="w-5 h-5 shrink-0"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.8}
            d="M2 21c.6.5 1.2 1 2.5 1 2.5 0 3.25-2 6-2s3.5 2 6 2c1.3 0 1.9-.5 2.5-1"
          />

          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.8}
            d="M19.38 20A11.6 11.6 0 0 0 21 14l-9-4-9 4c0 2.9.94 5.34 2.81 7.76"
          />

          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.8}
            d="M19 13V7a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v6"
          />

          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.8}
            d="M12 10v4M12 2v3"
          />
        </svg>
      ),
    },

    // =========================================================
    // SUBSCRIPTION MANAGEMENT
    // Super Admin only
    // =========================================================

    ...(isSuperAdmin
      ? [
          {
            title: "Subscription Management",
            route: "subscription-management",
            icon: (
              <svg
                className="w-5 h-5 shrink-0"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.8}
                  d="M3 7h18M3 11h18M7 15h10M5 3h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2z"
                />
              </svg>
            ),
          },
        ]
      : []),

    // =========================================================
    // COMPETENCY MATRIX
    // Visible for everyone
    // =========================================================

    {
      title: "Competency Matrix",
      route: "competency-matrix",
      icon: (
        <svg
          className="w-5 h-5 shrink-0"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.8}
            d="M3 10h18M3 14h18m-9-4v8m-7 0h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
          />
        </svg>
      ),
    },

    // =========================================================
    // REPORT
    // Super Admin + Admin
    // =========================================================

    ...(canViewReports
      ? [
          {
            title: "Report",
            route: "training-dashboard",
            icon: (
              <svg
                className="w-5 h-5 shrink-0"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.8}
                  d="M9 17v-6m3 6V7m3 10v-3m4 7H5a2 2 0 01-2-2V5a2 2 0 012-2h14a2 2 0 012 2v14a2 2 0 01-2 2z"
                />
              </svg>
            ),
          },
        ]
      : []),

    // =========================================================
    // ANALYTICS
    // Visible for everyone
    // =========================================================

    {
      title: "Analytics",
      route: "analytics",
      icon: (
        <svg
          className="w-5 h-5 shrink-0"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.8}
            d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
          />
        </svg>
      ),
    },

    // =========================================================
    // TEAM CHAT
    // =========================================================

    {
      title: "Team Chat",
      route: "chat",
      icon: (
        <svg
          className="w-5 h-5 shrink-0"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.8}
            d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"
          />
        </svg>
      ),
    },

    // =========================================================
    // AI ASSISTANT
    // =========================================================

    {
      title: "AI Assistant",
      route: "ai-assistant",
      icon: (
        <svg
          className="w-5 h-5 shrink-0"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.8}
            d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456zM16.894 20.567L16.5 21.75l-.394-1.183a2.25 2.25 0 00-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 001.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 001.423 1.423l1.183.394-1.183.394a2.25 2.25 0 001.423-1.423z"
          />
        </svg>
      ),
      badge: (
        <span className="bg-purple-100 text-purple-700 text-[10px] font-bold px-2 py-0.5 rounded-full ml-2">
          AI
        </span>
      ),
    },

    // =========================================================
    // NEW PRODUCTS
    // =========================================================

    {
      title: "New Products",
      route: "new-products",
      icon: (
        <svg
          className="w-5 h-5 shrink-0"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.8}
            d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
          />
        </svg>
      ),
    },
  ];

  // =========================================================
  // SUPPORT MENU
  // =========================================================

  const supportMenus: MenuItem[] = [
    {
      title: "Contact Support",
      route: mailtoLink,
      isExternal: true,
      icon: (
        <svg
          className="w-5 h-5 shrink-0"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.8}
            d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
          />
        </svg>
      ),
    },
  ];

  // =========================================================
  // ACTIVE ROUTE
  // =========================================================

  const isActive = (route: string) =>
    location.pathname.startsWith(`/${route}`);

  // =========================================================
  // SIGN OUT
  // =========================================================

  const handleSignOut = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("refreshToken");

    navigate("/login", {
      replace: true,
    });
  };

  // =========================================================
  // ACTIVE STYLES
  // =========================================================

  const activeStyle: React.CSSProperties = {
    background: `linear-gradient(90deg, ${theme.activeStart} 0%, ${theme.activeEnd} 100%)`,
    color: theme.textActive,
    position: "relative",
  };

  const activeLeftBarStyle: React.CSSProperties = {
    content: '""',
    position: "absolute",
    left: 0,
    top: 10,
    bottom: 10,
    width: 3,
    borderRadius: 999,
    background: theme.activeLeftBar,
  };

  const itemBaseClass =
    "flex items-center gap-x-3 px-4 py-3 text-[15px] font-semibold rounded-lg cursor-pointer w-full text-left transition-colors duration-150 group relative overflow-hidden whitespace-nowrap";

  // =========================================================
  // UI
  // =========================================================

  return (
    <div
      className={`${
        open ? "w-72" : "w-20"
      } h-full flex flex-col shrink-0 z-40 transition-all duration-300`}
      style={{
        background: `linear-gradient(180deg, ${theme.top} 0%, ${theme.bottom} 100%)`,
        borderRight: `1px solid ${theme.divider}`,
      }}
    >
      {/* =====================================================
          STICKY TOP TOGGLE
      ====================================================== */}

      <div
        className={`flex items-center p-3 sticky top-0 z-10 ${
          open ? "justify-end" : "justify-center"
        }`}
        style={{
          background: theme.top,
          borderBottom: `1px solid ${theme.divider}`,
        }}
      >
        <button
          onClick={() => {
            setOpen(!open);
            setShowNewProducts(false);
          }}
          className={`p-2 rounded-lg cursor-pointer transition-colors ${
            !open && "rotate-180"
          }`}
          style={{
            backgroundColor: theme.toggleBg,
            border: `1px solid ${theme.toggleBorder}`,
          }}
          onMouseEnter={(e) =>
            (e.currentTarget.style.backgroundColor =
              theme.hoverBg)
          }
          onMouseLeave={(e) =>
            (e.currentTarget.style.backgroundColor =
              theme.toggleBg)
          }
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2.5}
            stroke="currentColor"
            className="w-5 h-5"
            style={{ color: "#111827" }}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M15.75 19.5L8.25 12l7.5-7.5"
            />
          </svg>
        </button>
      </div>

      {/* =====================================================
          SCROLLABLE MENU
      ====================================================== */}

      <div className="flex-1 overflow-y-auto overflow-x-hidden no-scrollbar px-3 py-4">
        {/* =====================================================
            MAIN HEADER
        ====================================================== */}

        <div
          className={`transition-all duration-300 overflow-hidden ${
            !open
              ? "h-0 opacity-0"
              : "h-auto opacity-100"
          }`}
        >
          <h1
            className="text-[12px] font-bold uppercase tracking-widest mb-3 px-2"
            style={{ color: "#6B7280" }}
          >
            Main
          </h1>
        </div>

        {/* =====================================================
            MAIN MENUS
        ====================================================== */}

        <ul className="space-y-1.5">
          {mainMenus.map((menu, index) => {
            const active = isActive(menu.route);

            return (
              <li key={index}>
                <button
                  className={itemBaseClass}
                  style={
                    active
                      ? activeStyle
                      : { color: theme.text }
                  }
                  onClick={(event) =>
                    handleMenuClick(
                      menu.route,
                      event
                    )
                  }
                  onMouseEnter={(e) => {
                    if (!active) {
                      e.currentTarget.style.backgroundColor =
                        theme.hoverBg;
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!active) {
                      e.currentTarget.style.backgroundColor =
                        "transparent";
                    }
                  }}
                >
                  {active && (
                    <span
                      style={
                        activeLeftBarStyle as React.CSSProperties
                      }
                    />
                  )}

                  <span
                    className="transition-colors duration-150 shrink-0"
                    style={{
                      color: active
                        ? "#2563EB"
                        : theme.icon,
                    }}
                  >
                    {menu.icon}
                  </span>

                  <span
                    className={`transition-all duration-300 ${
                      !open
                        ? "opacity-0 translate-x-28 absolute"
                        : "opacity-100 translate-x-0 relative"
                    }`}
                    style={{
                      color: "#111827",
                    }}
                  >
                    {menu.title}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        {/* =====================================================
            MANAGEMENT HEADER
        ====================================================== */}

        <div
          className={`transition-all duration-300 overflow-hidden ${
            !open
              ? "h-0 opacity-0"
              : "h-auto opacity-100"
          }`}
        >
          <h1
            className="text-[12px] font-bold uppercase tracking-widest mb-3 mt-6 px-2"
            style={{ color: "#6B7280" }}
          >
            Management
          </h1>
        </div>

        {/* =====================================================
            MANAGEMENT MENUS
        ====================================================== */}

        <ul className="space-y-1.5">
          {managementMenus.map((menu, index) => {
            const active = isActive(menu.route);
            const isNewProducts =
              menu.route === "new-products";

            return (
              <li
                key={index}
                className="relative overflow-visible"
              >
                <button
                  className={itemBaseClass}
                  style={
                    active
                      ? activeStyle
                      : { color: theme.text }
                  }
                  onClick={(event) =>
                    handleMenuClick(
                      menu.route,
                      event
                    )
                  }
                  onMouseEnter={(e) => {
                    if (!active) {
                      e.currentTarget.style.backgroundColor =
                        theme.hoverBg;
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!active) {
                      e.currentTarget.style.backgroundColor =
                        "transparent";
                    }
                  }}
                >
                  {active && (
                    <span
                      style={
                        activeLeftBarStyle as React.CSSProperties
                      }
                    />
                  )}

                  <span
                    className="transition-colors duration-150 shrink-0"
                    style={{
                      color: active
                        ? "#2563EB"
                        : theme.icon,
                    }}
                  >
                    {menu.icon}
                  </span>

                  <span
                    className={`transition-all duration-300 ${
                      !open
                        ? "opacity-0 translate-x-28 absolute"
                        : "opacity-100 translate-x-0 relative"
                    }`}
                    style={{
                      color: "#111827",
                    }}
                  >
                    {menu.title}

                    {menu.badge && (
                      <span className="inline-flex">
                        {menu.badge}
                      </span>
                    )}
                  </span>

                  {/* Arrow only for New Products */}
                  {isNewProducts && open && (
                    <svg
                      className={`w-4 h-4 ml-auto transition-transform duration-200 ${
                        showNewProducts
                          ? "rotate-90"
                          : ""
                      }`}
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 5l7 7-7 7"
                      />
                    </svg>
                  )}
                </button>
              </li>
            );
          })}
        </ul>

        {/* =====================================================
            HELP HEADER
        ====================================================== */}

        <div
          className={`transition-all duration-300 overflow-hidden ${
            !open
              ? "h-0 opacity-0"
              : "h-auto opacity-100"
          }`}
        >
          <h1
            className="text-[12px] font-bold uppercase tracking-widest mb-3 mt-6 px-2"
            style={{ color: "#6B7280" }}
          >
            Help
          </h1>
        </div>

        {/* =====================================================
            SUPPORT MENU
        ====================================================== */}

        <ul className="space-y-1.5">
          {supportMenus.map((menu, index) => {
            return (
              <li key={index}>
                <button
                  className={itemBaseClass}
                  style={{
                    color: theme.text,
                  }}
                  onClick={() =>
                    (window.location.href = menu.route)
                  }
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor =
                      theme.hoverBg;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor =
                      "transparent";
                  }}
                >
                  <span
                    className="transition-colors duration-150 shrink-0"
                    style={{
                      color: theme.icon,
                    }}
                  >
                    {menu.icon}
                  </span>

                  <span
                    className={`transition-all duration-300 ${
                      !open
                        ? "opacity-0 translate-x-28 absolute"
                        : "opacity-100 translate-x-0 relative"
                    }`}
                    style={{
                      color: "#111827",
                    }}
                  >
                    {menu.title}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {/* =====================================================
          SIGN OUT
      ====================================================== */}

      <div
        className="p-3"
        style={{
          borderTop: `1px solid ${theme.divider}`,
        }}
      >
        <button
          onClick={handleSignOut}
          className={`w-full flex items-center gap-x-3 px-4 py-3 text-[15px] font-semibold rounded-lg transition-colors duration-150 group overflow-hidden ${
            !open ? "justify-center" : ""
          }`}
          style={{
            color: "#DC2626",
          }}
          onMouseEnter={(e) =>
            (e.currentTarget.style.backgroundColor =
              "#FEF2F2")
          }
          onMouseLeave={(e) =>
            (e.currentTarget.style.backgroundColor =
              "transparent")
          }
        >
          <span className="shrink-0">
            <svg
              className="w-5 h-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.8}
                d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12"
              />
            </svg>
          </span>

          <span
            className={`whitespace-nowrap transition-all duration-300 ${
              !open
                ? "opacity-0 translate-x-28 absolute"
                : "opacity-100 translate-x-0 relative"
            }`}
          >
            Sign out
          </span>
        </button>
      </div>

      {/* =====================================================
          USER PROFILE
      ====================================================== */}

      <div
        onClick={() => navigate("/profile")}
        className={`flex items-center gap-x-3 px-4 py-4 cursor-pointer transition-colors duration-150 whitespace-nowrap overflow-hidden shrink-0 ${
          !open ? "justify-center" : ""
        }`}
        style={{
          borderTop: `1px solid ${theme.divider}`,
          background: "#FFFFFF",
        }}
        onMouseEnter={(e) =>
          (e.currentTarget.style.backgroundColor =
            theme.hoverBg)
        }
        onMouseLeave={(e) =>
          (e.currentTarget.style.backgroundColor =
            "#FFFFFF")
        }
      >
        <div className="w-9 h-9 rounded-full bg-slate-200 shrink-0 overflow-hidden">
          <img
            src="https://www.gravatar.com/avatar/?d=mp"
            alt="user"
          />
        </div>

        <div
          className={`leading-4 transition-all duration-300 ${
            !open
              ? "opacity-0 w-0"
              : "opacity-100 w-auto"
          }`}
        >
          <h4 className="font-semibold text-slate-900 text-sm">
            {user}
          </h4>
        </div>
      </div>

      {/* =====================================================
          NEW PRODUCTS SIDE LIST
          Fixed so it is NOT clipped by the sidebar scrollbar
      ====================================================== */}

      {showNewProducts && open && (
        <div
          className="fixed w-56 rounded-xl border border-gray-200 bg-white shadow-xl z-[9999] overflow-hidden"
          style={{
            top: newProductsPosition.top,
            left: newProductsPosition.left,
          }}
        >
          {/* Header */}
          <div className="px-4 py-3 border-b border-gray-100">
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
              New Products
            </p>
          </div>

          {/* =================================================
              TASK MANAGER
          ================================================== */}

          <button
            type="button"
            onClick={() =>
              openNewProduct(
                "https://ttm-psi-tawny.vercel.app/"
              )
            }
            className="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors text-left"
          >
            <span className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center shrink-0">
              <svg
                className="w-4 h-4 text-gray-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.8}
                  d="M9 17v-2a4 4 0 018 0v2M5 17v-2a4 4 0 018-4"
                />
              </svg>
            </span>

            <span>Task Manager</span>
          </button>

          {/* =================================================
              ANANDUM
          ================================================== */}

          <button
            type="button"
            onClick={() =>
              openNewProduct(
                "https://anandam-frontend-nine.vercel.app/"
              )
            }
            className="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors text-left border-t border-gray-100"
          >
            <span className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center shrink-0">
              <svg
                className="w-4 h-4 text-gray-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.8}
                  d="M12 3v18m9-9H3"
                />
              </svg>
            </span>

            <span>Anandum</span>
          </button>
        </div>
      )}
    </div>
  );
};

export default Sidebar;