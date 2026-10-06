import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { loginUser } from "../features/auth/api";

interface LoginData {
  username: string;
  password: string;
}

// ==========================================
// DISCLAIMER CONFIGURATION
// ==========================================

// Company that must see the disclaimer
const RESTRICTED_COMPANY_ID =
  "0f1f99ce-3b0e-4d22-b5a2-b9f72dba023e";

const Login: React.FC = () => {
  const [data, setData] = useState<LoginData>({
    username: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  const navigate = useNavigate();

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const { name, value } = e.target;

    setData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (error) {
      setError(null);
    }
  };

  const handleSubmit = async (
    e: React.FormEvent
  ) => {
    e.preventDefault();

    setError(null);
    setLoading(true);

    try {
      const result = await loginUser(data);

      // Backend returns access_token on success
      if (result.access_token) {
        // ==========================================
        // 1. STORE SECURITY TOKENS
        // ==========================================

        localStorage.setItem(
          "token",
          result.access_token
        );

        if (result.refresh_token) {
          localStorage.setItem(
            "refreshToken",
            result.refresh_token
          );
        }

        // ==========================================
        // 2. USER METADATA
        // ==========================================

        const userMetadata = result.user;

        if (userMetadata) {
          const roleId = Number(
            userMetadata.role_id
          );

          let roleString = "";

          // Role mapping
          if (roleId === 1) {
            roleString = "super_admin";
          } else if (roleId === 2) {
            roleString = "admin";
          } else if (roleId === 3) {
            roleString = "sub_admin";
          } else {
            roleString = "crew";
          }

          // ==========================================
          // 3. STORE USER INFORMATION
          // ==========================================

          const companyId = String(
            userMetadata.company_id || ""
          );

          localStorage.setItem(
            "role",
            roleString
          );

          localStorage.setItem(
            "company_id",
            companyId
          );

          localStorage.setItem(
            "username",
            userMetadata.full_name || ""
          );

          console.log(
            `Login Success: Identified as ${roleString}`
          );

          console.log(
            "Logged in company ID:",
            companyId
          );

          // ==========================================
          // 4. RESET DISCLAIMER SESSION STATE
          // ==========================================
          // Every new login starts a fresh disclaimer flow

          sessionStorage.removeItem(
            "disclaimerAccepted"
          );

          // ==========================================
          // 5. COMPANY-BASED NAVIGATION
          // ==========================================

          if (
            companyId === RESTRICTED_COMPANY_ID
          ) {
            console.log(
              "Restricted company detected. Redirecting to disclaimer."
            );

            navigate("/disclaimer", {
              replace: true,
            });
          } else {
            console.log(
              "Company is not restricted. Redirecting to dashboard."
            );

            navigate("/dashboard", {
              replace: true,
            });
          }
        } else {
          // User metadata not available
          navigate("/dashboard", {
            replace: true,
          });
        }
      }
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.error ||
            "Invalid username or password"
        );
      } else if (err instanceof Error) {
        setError(err.message);
      } else {
        setError(
          "An unexpected error occurred"
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const togglePassword = () => {
    setShowPassword((prev) => !prev);
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center bg-slate-50 px-4"
      style={{
        background:
          "linear-gradient(135deg, rgba(4, 62, 82, 0.05) 0%, rgba(28, 146, 144, 0.05) 100%)",
      }}
    >
      <div className="max-w-md w-full bg-white rounded-3xl shadow-xl shadow-slate-200/60 p-10 border border-slate-100 animate-fade-in">

        {/* HEADER */}
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold text-[#043E52] tracking-tight">
            Welcome Back
          </h2>

          <p className="text-slate-500 mt-2 text-sm font-medium">
            Please enter your details to sign in
          </p>
        </div>

        {/* ERROR */}
        {error && (
          <div className="mb-6 p-4 text-sm text-red-600 bg-red-50 rounded-xl border border-red-100 flex items-center gap-2">

            <svg
              className="w-4 h-4"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fillRule="evenodd"
                d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                clipRule="evenodd"
              />
            </svg>

            {error}
          </div>
        )}

        {/* LOGIN FORM */}
        <form
          onSubmit={handleSubmit}
          className="space-y-6"
        >

          {/* USERNAME */}
          <div className="space-y-2">

            <label className="block text-xs font-bold text-[#043E52] uppercase tracking-widest ml-1">
              Username
            </label>

            <input
              type="text"
              name="username"
              required
              value={data.username}
              placeholder="Enter your username"
              onChange={handleChange}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1C9290]/20 focus:border-[#1C9290] transition-all"
            />

          </div>

          {/* PASSWORD */}
          <div className="space-y-2">

            <label className="block text-xs font-bold text-[#043E52] uppercase tracking-widest ml-1">
              Password
            </label>

            <div className="relative">

              <input
                type={
                  showPassword
                    ? "text"
                    : "password"
                }
                name="password"
                required
                value={data.password}
                placeholder="••••••••"
                onChange={handleChange}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1C9290]/20 focus:border-[#1C9290] transition-all pr-12"
              />

              <button
                type="button"
                onClick={togglePassword}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#1C9290] focus:outline-none p-1 transition-colors"
              >

                {showPassword ? (
                  <svg
                    className="h-5 w-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18"
                    />
                  </svg>
                ) : (
                  <svg
                    className="h-5 w-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                    />

                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                    />
                  </svg>
                )}

              </button>
            </div>

          </div>

          {/* SUBMIT */}
          <button
            type="submit"
            disabled={loading}
            className={`w-full py-3 rounded-xl font-bold text-sm shadow-lg transition-all active:scale-[0.98] text-white ${
              loading
                ? "bg-slate-400 cursor-not-allowed"
                : "bg-[#1C9290] hover:bg-[#157a78] shadow-[#1C9290]/20"
            }`}
          >
            {loading ? (
              <div className="flex items-center justify-center gap-2">

                <svg
                  className="animate-spin h-5 w-5 text-white"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />

                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>

                Processing...
              </div>
            ) : (
              "Sign In"
            )}
          </button>

        </form>
      </div>
    </div>
  );
};

export default Login;