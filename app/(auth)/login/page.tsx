"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type RoleKey = "admin" | "pharmacist" | "inventory" | "analyst";

interface RolePreset {
  id: RoleKey;
  title: string;
  description: string;
  email: string;
}

const ROLES: RolePreset[] = [
  {
    id: "admin",
    title: "Administrator",
    description: "Platform administration",
    email: "admin@pharmix.com",
  },
  {
    id: "pharmacist",
    title: "Pharmacist",
    description: "Sales and pharmacy operations",
    email: "test@pharmix.com",
  },
  {
    id: "inventory",
    title: "Inventory Manager",
    description: "Stock and supplier management",
    email: "",
  },
  {
    id: "analyst",
    title: "Business Analyst",
    description: "Forecasting and analytics",
    email: "",
  },
];

const ROLE_ICONS: Record<RoleKey, React.ReactNode> = {
  admin: (
    <>
      <path d="M12 3 20 7v5c0 5-3.5 8-8 10-4.5-2-8-5-8-10V7l8-4Z" />
      <path d="m9 12 2 2 4-4" />
    </>
  ),
  pharmacist: (
    <>
      <path d="M10 3h4" />
      <path d="M12 3v18" />
      <path d="M3 12h18" />
      <rect x="4" y="4" width="16" height="16" rx="4" />
    </>
  ),
  inventory: (
    <>
      <path d="M3 7 12 3l9 4-9 4-9-4Z" />
      <path d="M3 7v10l9 4 9-4V7" />
      <path d="M12 11v10" />
      <path d="m7.5 5 9 4" />
    </>
  ),
  analyst: (
    <>
      <path d="M3 3v18h18" />
      <path d="m7 14 4-4 4 3 6-7" />
      <path d="M17 6h4v4" />
    </>
  ),
};

export default function LoginPage() {
  const router = useRouter();

  const [selectedRole, setSelectedRole] = useState<RoleKey>("admin");
  const [email, setEmail] = useState(ROLES[0].email);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRoleSelect = (role: RolePreset) => {
    setSelectedRole(role.id);
    setEmail(role.email);
    setPassword("");
    setMessage("");
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setMessage("");
    setLoading(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });

      const contentType = response.headers.get("content-type");

      if (!contentType?.includes("application/json")) {
        setMessage(
          `Login API error (${response.status}). Please check the login route.`
        );
        return;
      }

      const data = await response.json();

      if (!response.ok || !data.success) {
        setMessage(data.message || "Login failed");
        return;
      }

      router.push("/dashboard");
      router.refresh();
    } catch (error) {
      console.error("Login error:", error);
      setMessage("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#F3F6F8] flex items-center justify-center p-4 sm:p-6 font-sans">

      {/* MAIN LOGIN CONTAINER */}
      <div className="w-full max-w-[972px] bg-white rounded-3xl border border-[#E7ECEF] shadow-[0_20px_60px_rgba(15,23,42,0.08)] overflow-hidden grid grid-cols-1 md:grid-cols-12">

        {/* LEFT BRAND PANEL */}
        <section className="md:col-span-5 bg-[#F8FBFA] border-b md:border-b-0 md:border-r border-[#E8EFEC] p-7 sm:p-9 lg:p-10 flex flex-col justify-between relative overflow-hidden">

          {/* Decorative background */}
          <div className="absolute -top-24 -left-24 w-64 h-64 rounded-full bg-[#009677]/[0.045] pointer-events-none" />
          <div className="absolute bottom-20 -right-24 w-64 h-64 rounded-full bg-[#009677]/[0.04] pointer-events-none" />

          <div className="relative z-10">

            {/* BRAND */}
            <div className="flex items-center gap-3 mb-10">
              <div className="w-11 h-11 rounded-xl bg-[#009677] flex items-center justify-center text-white shadow-lg shadow-[#009677]/20">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="w-6 h-6"
                >
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
                  <path d="M12 8v8M8 12h8" />
                </svg>
              </div>

              <div>
                <h2 className="text-xl font-extrabold tracking-tight text-[#172B27]">
                  PHARMIX
                </h2>
                <p className="text-[9px] font-bold tracking-[0.2em] text-[#009677] uppercase mt-0.5">
                  Enterprise Suite
                </p>
              </div>
            </div>

            {/* INTRODUCTION */}
            <div className="mb-10">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#D8EBE5] bg-[#EAF5F1] px-3 py-1.5 mb-5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#009677]" />
                <span className="text-[10px] font-bold tracking-wider text-[#087C65] uppercase">
                  Intelligent Pharmacy Platform
                </span>
              </div>

              <h1 className="text-[28px] sm:text-[32px] font-extrabold leading-[1.2] tracking-tight text-[#172B27]">
                Smarter pharmacy
                <span className="block text-[#009677]">
                  management starts here.
                </span>
              </h1>

              <p className="text-[13px] leading-6 text-[#64736F] mt-4 max-w-[330px]">
                Manage pharmacy operations with AI-powered insights,
                intelligent inventory control, and real-time business
                intelligence.
              </p>
            </div>

            {/* FEATURE HIGHLIGHTS */}
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-white border border-[#E5EEEA] flex items-center justify-center text-[#009677] shrink-0">
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3 3v18h18" />
                    <path d="m7 14 4-4 4 3 6-7" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-[12px] font-bold text-[#263A35]">
                    Business Intelligence
                  </h3>
                  <p className="text-[10px] text-[#84918D] mt-0.5">
                    Real-time reports and business insights
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-white border border-[#E5EEEA] flex items-center justify-center text-[#009677] shrink-0">
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 3v18" />
                    <path d="m17 8-5-5-5 5" />
                    <path d="M5 21h14" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-[12px] font-bold text-[#263A35]">
                    ML Demand Forecasting
                  </h3>
                  <p className="text-[10px] text-[#84918D] mt-0.5">
                    Predictive stock and demand intelligence
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-white border border-[#E5EEEA] flex items-center justify-center text-[#009677] shrink-0">
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 7h16M4 12h16M4 17h16" />
                    <path d="M8 4v6M16 10v6" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-[12px] font-bold text-[#263A35]">
                    Complete Pharmacy Operations
                  </h3>
                  <p className="text-[10px] text-[#84918D] mt-0.5">
                    POS, inventory, batches and purchasing
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* FOOTER */}
          <div className="relative z-10 mt-10 pt-5 border-t border-[#E5ECE9]">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[10px] font-bold tracking-wider uppercase text-[#82918C]">
                  Project Platform
                </p>
                <p className="text-[11px] font-semibold text-[#42544E] mt-1">
                  AI-Powered Pharmacy Management
                </p>
              </div>

              <div className="w-9 h-9 rounded-full bg-[#E8F4EF] flex items-center justify-center text-[#009677]">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m5 12 4 4L19 6" />
                </svg>
              </div>
            </div>
          </div>
        </section>

        {/* RIGHT LOGIN PANEL */}
        <section className="md:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-center bg-white">

          {/* FORM HEADER */}
          <div className="mb-7">
            <p className="text-[10px] font-bold tracking-[0.18em] text-[#009677] uppercase mb-2">
              Secure Authentication
            </p>

            <h2 className="text-[24px] font-extrabold tracking-tight text-[#172B27]">
              Welcome back
            </h2>

            <p className="text-[12px] text-[#84918D] mt-1.5">
              Select your role and enter your account credentials.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">

            {/* ROLE PRESETS */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <label className="text-[10px] font-bold tracking-[0.12em] text-[#71817B] uppercase">
                  Select your role
                </label>
                <span className="text-[9px] font-semibold text-[#A1ADA8]">
                  DEMO ACCESS
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {ROLES.map((role) => {
                  const isSelected = selectedRole === role.id;

                  return (
                    <button
                      key={role.id}
                      type="button"
                      onClick={() => handleRoleSelect(role)}
                      aria-pressed={isSelected}
                      className={`text-left p-3 rounded-xl border transition-all duration-200 flex items-start gap-2.5 ${
                        isSelected
                          ? "bg-[#EFF8F5] border-[#009677] ring-1 ring-[#009677]/10"
                          : "bg-white border-[#E8EDEB] hover:border-[#B8D9CE] hover:bg-[#FAFCFB]"
                      }`}
                    >
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                          isSelected
                            ? "bg-[#D9F0E7] text-[#00856B]"
                            : "bg-[#F3F6F5] text-[#81918B]"
                        }`}
                      >
                        <svg
                          className="w-4 h-4"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.7"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          {ROLE_ICONS[role.id]}
                        </svg>
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1">
                          <h3
                            className={`text-[11px] font-bold leading-tight ${
                              isSelected
                                ? "text-[#087C65]"
                                : "text-[#35463F]"
                            }`}
                          >
                            {role.title}
                          </h3>

                          {isSelected && (
                            <svg className="w-3.5 h-3.5 text-[#009677] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                              <path d="m5 12 4 4L19 6" />
                            </svg>
                          )}
                        </div>

                        <p className="text-[9px] text-[#89958F] mt-1 leading-relaxed">
                          {role.description}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* EMAIL */}
            <div>
              <label
                htmlFor="email"
                className="block text-[10px] font-bold tracking-[0.12em] text-[#65756F] uppercase mb-2"
              >
                Email address
              </label>

              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#94A39D]">
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <rect width="20" height="16" x="2" y="4" rx="2" />
                    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                  </svg>
                </div>

                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="username"
                  placeholder="Enter your email address"
                  className="w-full h-11 bg-[#F8FAF9] border border-[#E5ECE8] rounded-xl pl-10 pr-4 text-[12px] text-[#263A35] placeholder:text-[#AAB5B0] focus:bg-white focus:border-[#009677] focus:ring-2 focus:ring-[#009677]/10 focus:outline-none transition-all"
                />
              </div>
            </div>

            {/* PASSWORD */}
            <div>
              <label
                htmlFor="password"
                className="block text-[10px] font-bold tracking-[0.12em] text-[#65756F] uppercase mb-2"
              >
                Password
              </label>

              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#94A39D]">
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <rect width="18" height="11" x="3" y="11" rx="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                </div>

                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  className="w-full h-11 bg-[#F8FAF9] border border-[#E5ECE8] rounded-xl pl-10 pr-11 text-[12px] text-[#263A35] placeholder:text-[#AAB5B0] focus:bg-white focus:border-[#009677] focus:ring-2 focus:ring-[#009677]/10 focus:outline-none transition-all"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((current) => !current)}
                  aria-label={
                    showPassword ? "Hide password" : "Show password"
                  }
                  className="absolute inset-y-0 right-0 px-3.5 flex items-center text-[#94A39D] hover:text-[#009677] transition-colors"
                >
                  {showPassword ? (
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  ) : (
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M3 3l18 18" />
                      <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
                      <path d="M9.9 4.2A10.5 10.5 0 0 1 12 4c6.5 0 10 8 10 8a18.2 18.2 0 0 1-3.2 4.5" />
                      <path d="M6.1 6.1C3.6 7.8 2 12 2 12s3.5 8 10 8a10.5 10.5 0 0 0 4.1-.8" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            {/* FORGOT PASSWORD */}
            <div className="flex justify-end -mt-2">
              <button
                type="button"
                onClick={() => router.push("/forgot-password")}
                className="text-[11px] font-semibold text-[#009677] hover:text-[#007D64] transition-colors"
              >
                Forgot password?
              </button>
            </div>

            {/* ERROR MESSAGE */}
            {message && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-[11px] text-red-600"
              >
                {message}
              </div>
            )}

            {/* SUBMIT BUTTON */}
            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 bg-[#009677] hover:bg-[#00846B] active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold rounded-xl flex items-center justify-center gap-2 tracking-[0.12em] text-[10px] uppercase shadow-lg shadow-[#009677]/15 transition-all"
            >
              {loading ? (
                <>
                  <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="3" opacity="0.25" />
                    <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                  </svg>
                  Authorizing...
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
                    <path d="m10 17 5-5-5-5" />
                    <path d="M15 12H3" />
                  </svg>
                  Secure authorization
                </>
              )}
            </button>

          </form>

          {/* SECURITY FOOTER */}
          <div className="mt-7 pt-5 border-t border-[#EDF1EF] flex items-center justify-center gap-2 text-center">
            <svg className="w-3.5 h-3.5 text-[#009677]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="11" width="18" height="11" rx="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>

            <p className="text-[10px] text-[#98A49F]">
              Secure access to the PHARMIX platform
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
