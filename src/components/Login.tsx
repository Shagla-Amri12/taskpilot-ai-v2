import React, { useState } from "react";
import { motion } from "motion/react";
import { Zap, Mail, Lock, AlertCircle, ArrowLeft, KeyRound } from "lucide-react";

interface LoginProps {
  onLoginSuccess: (user: any) => void;
  onNavigateToSignup: () => void;
  onNavigateToForgotPassword: () => void;
  onBack: () => void;
}

export default function Login({
  onLoginSuccess,
  onNavigateToSignup,
  onNavigateToForgotPassword,
  onBack
}: LoginProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // Quick Demo Login Helper
  const handleQuickDemo = async () => {
    setEmail("demo@example.com");
    setPassword("password123");
    setError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Please fill out all credentials.");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Invalid sign-in credentials.");
      } else {
        onLoginSuccess(data.user);
      }
    } catch (err) {
      setError("Unable to authenticate. Connection error.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setIsLoading(true);
    setError("");

    try {
      const response = await fetch("/api/auth/google", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: "googleuser@example.com",
          fullName: "Amri Shag"
        })
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Google sign-in failed.");
      } else {
        onLoginSuccess(data.user);
      }
    } catch (err) {
      setError("Google Login failed due to connection error.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div id="login-container" className="min-h-screen bg-slate-50 dark:bg-[#0F172A] text-slate-800 dark:text-white flex items-center justify-center p-4 relative font-sans transition-colors duration-200">
      {/* Background glow effects */}
      <div className="absolute top-[20%] left-[20%] w-[40%] h-[40%] rounded-full bg-indigo-500/5 blur-[100px] pointer-events-none" />
      <div className="absolute bottom-[20%] right-[20%] w-[40%] h-[40%] rounded-full bg-purple-500/5 blur-[100px] pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md bg-white dark:bg-[#1E293B] border border-slate-100 dark:border-slate-700/80 rounded-3xl p-8 shadow-2xl relative"
      >
        <button
          id="login-back-btn"
          onClick={onBack}
          className="absolute top-6 left-6 text-slate-400 dark:text-slate-350 hover:text-slate-700 dark:hover:text-white transition-colors flex items-center gap-1.5 text-xs font-bold"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>

        <div className="flex flex-col items-center mt-6 mb-8 text-center">
          <div className="p-2.5 bg-purple-500 rounded-xl shadow-lg shadow-purple-500/20 mb-4">
            <Zap className="h-5 w-5 text-white" />
          </div>
          <h2 className="font-display font-black text-2xl tracking-tight text-slate-900 dark:text-white">Welcome Back</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Access TaskPilot AI, Your AI Productivity Companion, to smash your targets.</p>
        </div>

        {/* Demo Helper Card */}
        <div className="mb-6 p-4 rounded-xl bg-slate-50 dark:bg-[#0F172A] border border-slate-200/60 dark:border-slate-700/80 flex items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-600 dark:text-indigo-400">
              <KeyRound className="h-3.5 w-3.5 text-indigo-500" />
              Demo Credentials Loaded
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-450">Log in immediately using our pre-loaded workspace.</p>
          </div>
          <button
            id="quick-demo-btn"
            type="button"
            onClick={handleQuickDemo}
            className="text-[11px] font-bold px-2.5 py-1.5 bg-indigo-600/10 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-600/20 dark:hover:bg-indigo-500/20 border border-indigo-200/60 dark:border-indigo-850/60 transition-all cursor-pointer"
          >
            Use Demo
          </button>
        </div>

        {error && (
          <div className="mb-6 p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/40 text-xs text-rose-700 dark:text-rose-300 flex items-start gap-2.5">
            <AlertCircle className="h-4 w-4 text-rose-500 shrink-0 mt-0.5" />
            <span>{error}</span>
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
                id="login-email-input"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-[#0F172A] border border-slate-200 dark:border-slate-700 rounded-xl text-sm placeholder-slate-400 text-slate-800 dark:text-white focus:outline-none focus:border-indigo-500 dark:focus:border-indigo-500 focus:bg-white dark:focus:bg-[#0F172A] transition-all"
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">
                Password
              </label>
              <button
                id="forgot-pwd-link"
                type="button"
                onClick={onNavigateToForgotPassword}
                className="text-xs text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 transition-colors font-bold"
              >
                Forgot?
              </button>
            </div>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400 dark:text-slate-450">
                <Lock className="h-4 w-4" />
              </span>
              <input
                id="login-password-input"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-[#0F172A] border border-slate-200 dark:border-slate-700 rounded-xl text-sm placeholder-slate-400 text-slate-800 dark:text-white focus:outline-none focus:border-indigo-500 dark:focus:border-indigo-500 focus:bg-white dark:focus:bg-[#0F172A] transition-all"
              />
            </div>
          </div>

          <button
            id="login-submit-btn"
            type="submit"
            disabled={isLoading}
            className="w-full py-3.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-sm transition-all shadow-lg shadow-indigo-100 dark:shadow-none disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
          >
            {isLoading ? "Signing in..." : "Login to Dashboard"}
          </button>
        </form>

        <div className="relative my-6 text-center">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-slate-100 dark:border-slate-700" />
          </div>
          <span className="relative bg-white dark:bg-[#1E293B] px-3 text-xs text-slate-400 dark:text-slate-350 font-bold font-mono">
            OR
          </span>
        </div>

        {/* Continue with Google */}
        <button
          id="google-login-btn"
          type="button"
          onClick={handleGoogleLogin}
          className="w-full py-3 px-4 bg-white dark:bg-[#1E293B] hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700/80 rounded-xl text-sm transition-colors flex items-center justify-center gap-2.5 font-bold cursor-pointer shadow-sm"
        >
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none">
            <path
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              fill="#4285F4"
            />
            <path
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              fill="#34A853"
            />
            <path
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              fill="#FBBC05"
            />
            <path
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              fill="#EA4335"
            />
          </svg>
          Continue with Google
        </button>

        <p className="text-center text-xs text-slate-500 dark:text-slate-400 mt-6">
          Don't have an account?{" "}
          <button
            id="goto-signup-link"
            onClick={onNavigateToSignup}
            className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 hover:underline font-bold transition-all"
          >
            Create Account
          </button>
        </p>
      </motion.div>
    </div>
  );
}
