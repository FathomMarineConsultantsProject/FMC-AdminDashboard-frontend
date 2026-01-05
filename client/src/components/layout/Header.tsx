import React from "react";

const Header: React.FC = () => {
  const user = localStorage.getItem("username");

  // ✅ Matched to your UPDATED lighter sidebar theme + blue main page
  const theme = {
    // Header background (same family as main page light)
    bg: "bg-[#ECF7FF]/85", // soft sky tint
    border: "border-[#3B82F6]/15", // blue border
    title: "text-slate-900",

    // Accent (match sidebar gradient)
    accent1: "#0F4C5C",
    accent2: "#0B7285",
    accentBlue: "#3B82F6",

    // Text
    sub: "text-slate-500",
    welcome: "text-[#0B7285]", // teal-blue like sidebar
  };

  return (
    <header
      className={`sticky top-0 z-50 w-full backdrop-blur-xl ${theme.bg} border-b ${theme.border} shadow-sm transition-all duration-300`}
    >
      <div className="flex justify-between items-center px-6 py-4">
        {/* Logo Section */}
        <div className="flex items-center gap-3 cursor-pointer group">
          {/* Logo Icon (now blue/teal like sidebar) */}
          <div
            className="
              w-10 h-10 rounded-xl
              flex items-center justify-center
              text-white
              shadow-lg transition-all duration-300
              group-hover:shadow-black/10
            "
            style={{
              background: `linear-gradient(135deg, ${theme.accent2} 0%, ${theme.accentBlue} 100%)`,
              boxShadow: "0 10px 22px rgba(0,0,0,0.08)",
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
          <h1 className={`text-xl font-bold ${theme.title} tracking-tight`}>
            Marine Dashboard
          </h1>
        </div>

        {/* Greeting Section */}
        <div className="flex items-center gap-6">
          <div className="hidden md:block text-right">
            <span
              className="text-sm font-semibold uppercase tracking-wider block mb-0.5"
              style={{ color: theme.welcome }}
            >
              Welcome back
            </span>

            <span className={`text-xs font-bold ${theme.sub}`}>{user}</span>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
