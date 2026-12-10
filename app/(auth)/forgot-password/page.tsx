
"use client";

import { useState } from "react";
import Link from "next/link";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setMessage("");
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setError(data.message || "Unable to process your request.");
        return;
      }

      setMessage(data.message);
    } catch (err) {
      console.error("Forgot password error:", err);
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#F3F5F8] flex items-center justify-center p-4 font-sans">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-gray-100 p-7 sm:p-9">
        <div className="flex items-center gap-2.5 mb-8">
          <div className="w-10 h-10 bg-[#009677] rounded-[10px] flex items-center justify-center text-white font-bold">
            P
          </div>
          <div>
            <h2 className="font-extrabold text-lg text-gray-900">
              PHARMIX
            </h2>
            <span className="text-[10px] font-bold text-[#009677] tracking-wider">
              ENTERPRISE SUITE
            </span>
          </div>
        </div>

        <h1 className="text-2xl font-extrabold text-gray-900">
          Forgot your password?
        </h1>

        <p className="text-sm text-gray-500 mt-2 mb-7">
          Enter your registered email address. If an account exists, we&apos;ll
          send you a password reset link.
        </p>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label
              htmlFor="email"
              className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-2"
            >
              Email address
            </label>

            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your registered email"
              required
              className="w-full bg-[#F3F5F8] border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-800 focus:bg-white focus:border-[#009677] focus:outline-none"
            />
          </div>

          {message && (
            <div className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
              {message}
            </div>
          )}

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#009677] hover:bg-[#008267] disabled:opacity-60 text-white font-bold py-3 rounded-xl text-sm transition-colors"
          >
            {loading ? "SENDING..." : "SEND RESET LINK"}
          </button>
        </form>

        <div className="text-center mt-7">
          <Link
            href="/login"
            className="text-sm font-semibold text-[#009677] hover:text-[#008267]"
          >
            ← Back to Login
          </Link>
        </div>
      </div>
    </main>
  );
}
