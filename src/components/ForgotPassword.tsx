import React, { useState } from "react";
import { motion } from "motion/react";
import { Zap, Mail, ArrowLeft, CheckCircle2, AlertCircle } from "lucide-react";

interface ForgotPasswordProps {
  onBackToLogin: () => void;
}

export default function ForgotPassword({ onBackToLogin }: ForgotPasswordProps) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!email) {
      setError("Please input your email address.");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError("Invalid Email format.");
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email })
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Failed to process request.");
      } else {
        setSuccess(data.message || "A secure reset link has been dispatched!");
      }
    } catch (err) {
      setError("Network connection issue.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div id="forgot-password-container" className="min-h-screen bg-slate-50 dark:bg-[#0F172A] text-slate-800 dark:text-white flex items-center justify-center p-4 relative font-sans transition-colors duration-200">
      <div className="absolute top-[20%] left-[20%] w-[40%] h-[40%] rounded-full bg-indigo-500/5 blur-[100px] pointer-events-none" />
      <div className="absolute bottom-[20%] right-[20%] w-[40%] h-[40%] rounded-full bg-purple-500/5 blur-[100px] pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md bg-white dark:bg-[#1E293B] border border-slate-100 dark:border-slate-700/80 rounded-3xl p-8 shadow-2xl relative"
      >
        <button
          id="forgot-back-btn"
          onClick={onBackToLogin}
          className="absolute top-6 left-6 text-slate-400 dark:text-slate-350 hover:text-slate-700 dark:hover:text-white transition-colors flex items-center gap-1.5 text-xs font-bold"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Login
        </button>

        <div className="flex flex-col items-center mt-6 mb-6 text-center">
          <div className="p-2.5 bg-purple-500 rounded-xl shadow-lg shadow-purple-500/20 mb-4">
            <Zap className="h-5 w-5 text-white" />
          </div>
          <h2 className="font-display font-black text-2xl tracking-tight text-slate-900 dark:text-white">Reset Password</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">We'll dispatch a secure authorization link immediately.</p>
        </div>

        {error && (
          <div className="mb-5 p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/40 text-xs text-rose-700 dark:text-rose-300 flex items-start gap-2.5">
            <AlertCircle className="h-4 w-4 text-rose-500 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="mb-5 p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/40 text-xs text-emerald-700 dark:text-emerald-300 flex items-start gap-2.5">
            <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
            <span>{success}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400 dark:text-slate-450">
                <Mail className="h-4 w-4" />
              </span>
              <input
                id="forgot-email-input"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-[#0F172A] border border-slate-200 dark:border-slate-700 rounded-xl text-sm placeholder-slate-400 text-slate-800 dark:text-white focus:outline-none focus:border-indigo-500 dark:focus:border-indigo-500 focus:bg-white dark:focus:bg-[#0F172A] transition-all"
              />
            </div>
          </div>

          <button
            id="forgot-submit-btn"
            type="submit"
            disabled={isLoading}
            className="w-full py-3.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-sm transition-all shadow-lg shadow-indigo-100 dark:shadow-none disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
          >
            {isLoading ? "Dispatching..." : "Send Reset Link"}
          </button>
        </form>
      </motion.div>
    </div>
  );
}
