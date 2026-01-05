import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";

interface MenuItem {
  title: string;
  route: string;
  icon: React.ReactNode;
}

const Sidebar: React.FC = () => {
  const [open, setOpen] = useState<boolean>(true);
  const navigate = useNavigate();
  const location = useLocation();

  const user = localStorage.getItem("username");

  /**
   * ✅ Lighter version (same blue theme, less dark)
   */
  const theme = {
    // Sidebar background (lighter)
    top: "#0F4C5C",      // lighter teal-blue
    bottom: "#0B7285",   // lighter ocean blue

    // Active item
    activeStart: "#2AA4BF",
    activeEnd: "#3B82F6",      // your main blue buttons
    activeLeftBar: "#7DD3FC",  // sky

    // Text + icons
    text: "#E6F6FF",
    textActive: "#FFFFFF",
    icon: "#BFDBFE",

    // Hover
    hoverBg: "rgba(255,255,255,0.12)",
    divider: "rgba(255,255,255,0.14)",

    // Toggle button
    toggleBg: "#3B82F6",
    toggleBorder: "rgba(255,255,255,0.22)",
  };

  const mainMenus: MenuItem[] = [
    {
      title: "Dashboard",
      route: "dashboard",
      icon: (
        <svg className="w-6 h-6 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
            d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
        </svg>
      ),
    },
    {
      title: "Upload Assessment",
      route: "assessment",
      icon: (
        <svg className="w-6 h-6 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
            d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
        </svg>
      ),
    },
    {
      title: "Certificates",
      route: "certificates",
      icon: (
        <svg className="w-6 h-6 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      ),
    },
    {
      title: "Meetings",
      route: "meetings",
      icon: (
        <svg className="w-6 h-6 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
            d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
        </svg>
      ),
    },
  ];

  const managementMenus: MenuItem[] = [
    {
      title: "Crew Management",
      route: "crew",
      icon: (
        <svg className="w-6 h-6 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
            d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
        </svg>
      ),
    },
    {
      title: "Companies & Ships",
      route: "ships",
      icon: (
        <svg className="w-6 h-6 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
            d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
        </svg>
      ),
    },
    {
      title: "Analytics",
      route: "analytics",
      icon: (
        <svg className="w-6 h-6 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
            d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
      ),
    },
  ];

  const isActive = (route: string) => location.pathname.includes(route);

  const handleSignOut = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("refreshToken");
    navigate("/login", { replace: true });
  };

  const activeStyle: React.CSSProperties = {
    background: `linear-gradient(90deg, ${theme.activeStart} 0%, ${theme.activeEnd} 100%)`,
    color: theme.textActive,
    boxShadow: "0 10px 22px rgba(0,0,0,0.18)",
    position: "relative",
  };

  const activeLeftBarStyle: React.CSSProperties = {
    content: '""',
    position: "absolute",
    left: 0,
    top: 8,
    bottom: 8,
    width: 4,
    borderRadius: 999,
    background: theme.activeLeftBar,
  };

  const itemBaseClass =
    "flex items-center gap-x-4 p-3 text-sm font-medium rounded-xl cursor-pointer w-full text-left transition-all duration-200 group relative overflow-hidden whitespace-nowrap";

  return (
    <div
      className={`${open ? "w-72" : "w-20"} h-full flex flex-col shrink-0 shadow-2xl z-40 transition-all duration-300`}
      style={{
        background: `linear-gradient(180deg, ${theme.top} 0%, ${theme.bottom} 100%)`,
      }}
    >
      {/* STICKY TOP TOGGLE */}
      <div
        className={`flex items-center p-4 sticky top-0 z-10 ${open ? "justify-end" : "justify-center"}`}
        style={{ background: theme.top }}
      >
        <button
          onClick={() => setOpen(!open)}
          className={`text-white border p-1.5 rounded-xl cursor-pointer shadow-lg hover:shadow-xl transition-all duration-300 ${!open && "rotate-180"}`}
          style={{
            backgroundColor: theme.toggleBg,
            borderColor: theme.toggleBorder,
          }}
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-5 h-5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
          </svg>
        </button>
      </div>

      {/* SCROLLABLE MENU */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden no-scrollbar px-3 pb-4">
        {/* Main Header */}
        <div className={`transition-all duration-300 overflow-hidden ${!open ? "h-0 opacity-0" : "h-auto opacity-95"}`}>
          <h1 className="text-xs font-bold uppercase tracking-widest mb-3 pl-2" style={{ color: theme.icon }}>
            Main
          </h1>
        </div>

        <ul className="space-y-2">
          {mainMenus.map((menu, index) => {
            const active = isActive(menu.route);
            return (
              <li key={index}>
                <button
                  className={itemBaseClass}
                  style={active ? activeStyle : { color: theme.text }}
                  onClick={() => navigate(`/${menu.route}`)}
                  onMouseEnter={(e) => {
                    if (!active) e.currentTarget.style.backgroundColor = theme.hoverBg;
                  }}
                  onMouseLeave={(e) => {
                    if (!active) e.currentTarget.style.backgroundColor = "transparent";
                  }}
                >
                  {active && <span style={activeLeftBarStyle as React.CSSProperties} />}
                  <span
                    className="transition-colors duration-200 shrink-0"
                    style={{ color: active ? theme.textActive : theme.icon }}
                  >
                    {menu.icon}
                  </span>
                  <span className={`transition-all duration-300 ${!open ? "opacity-0 translate-x-28 absolute" : "opacity-100 translate-x-0 relative"}`}>
                    {menu.title}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        {/* Management Header */}
        <div className={`transition-all duration-300 overflow-hidden ${!open ? "h-0 opacity-0" : "h-auto opacity-95"}`}>
          <h1 className="text-xs font-bold uppercase tracking-widest mb-2 mt-4 pl-2" style={{ color: theme.icon }}>
            Management
          </h1>
        </div>

        <ul className="space-y-2">
          {managementMenus.map((menu, index) => {
            const active = isActive(menu.route);
            return (
              <li key={index}>
                <button
                  className={itemBaseClass}
                  style={active ? activeStyle : { color: theme.text }}
                  onClick={() => navigate(`/${menu.route}`)}
                  onMouseEnter={(e) => {
                    if (!active) e.currentTarget.style.backgroundColor = theme.hoverBg;
                  }}
                  onMouseLeave={(e) => {
                    if (!active) e.currentTarget.style.backgroundColor = "transparent";
                  }}
                >
                  {active && <span style={activeLeftBarStyle as React.CSSProperties} />}
                  <span
                    className="transition-colors duration-200 shrink-0"
                    style={{ color: active ? theme.textActive : theme.icon }}
                  >
                    {menu.icon}
                  </span>
                  <span className={`transition-all duration-300 ${!open ? "opacity-0 translate-x-28 absolute" : "opacity-100 translate-x-0 relative"}`}>
                    {menu.title}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {/* SIGN OUT */}
      <div className="p-2" style={{ borderTop: `1px solid ${theme.divider}` }}>
        <button
          onClick={handleSignOut}
          className={`w-full flex items-center gap-x-4 p-3 text-sm font-medium rounded-xl transition-colors duration-200 group overflow-hidden ${
            !open ? "justify-center" : ""
          }`}
          style={{ color: "#FECACA" }}
          onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "rgba(239,68,68,0.12)")}
          onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
        >
          <span className="shrink-0">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12" />
            </svg>
          </span>
          <span className={`whitespace-nowrap transition-all duration-300 ${!open ? "opacity-0 translate-x-28 absolute" : "opacity-100 translate-x-0 relative"}`}>
            Sign out
          </span>
        </button>
      </div>

      {/* USER PROFILE */}
      <div
        onClick={() => navigate("/profile")}
        className={`flex items-center gap-x-4 p-4 rounded-xl cursor-pointer transition-all duration-300 whitespace-nowrap overflow-hidden shrink-0 mt-auto ${
          !open ? "justify-center bg-transparent" : ""
        }`}
        style={{
          background: !open ? "transparent" : "rgba(255,255,255,0.08)",
          borderTop: `1px solid ${theme.divider}`,
        }}
        onMouseEnter={(e) => {
          if (open) e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.12)";
        }}
        onMouseLeave={(e) => {
          if (open) e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.08)";
        }}
      >
        <div
          className="w-9 h-9 rounded-full border-2 bg-slate-200 shrink-0 overflow-hidden"
          style={{ borderColor: theme.icon }}
        >
          <img src="https://www.gravatar.com/avatar/?d=mp" alt="user" />
        </div>
        <div className={`leading-4 transition-all duration-300 ${!open ? "opacity-0 w-0" : "opacity-100 w-auto"}`}>
          <h4 className="font-semibold text-white text-sm">{user}</h4>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
