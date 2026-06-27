import { motion } from "motion/react";
import { Zap, Flame, ShieldCheck, ArrowRight } from "lucide-react";

interface SplashProps {
  onGetStarted: () => void;
}

export default function Splash({ onGetStarted }: SplashProps) {
  return (
    <div id="splash-container" className="min-h-screen bg-slate-50 dark:bg-[#0F172A] text-slate-800 dark:text-white flex flex-col justify-between overflow-hidden relative font-sans transition-colors duration-200">
      {/* Background visual accents */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-500/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-purple-500/10 blur-[120px] pointer-events-none" />

      {/* Header */}
      <header id="splash-header" className="max-w-7xl mx-auto w-full px-6 py-6 flex items-center justify-between z-10">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-purple-500 rounded-xl shadow-lg shadow-purple-500/20">
            <Zap className="h-5 w-5 text-white" />
          </div>
          <span className="font-display font-black text-xl tracking-tight bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent italic uppercase">
            TaskPilot AI
          </span>
        </div>
        <div className="text-xs text-slate-400 dark:text-slate-350 font-mono">v1.2.0 • Active AI Agent Enabled</div>
      </header>

      {/* Main Hero */}
      <main id="splash-main" className="max-w-7xl mx-auto w-full px-6 py-12 flex flex-col lg:flex-row items-center justify-between gap-12 z-10 flex-1">
        <div className="flex-1 max-w-2xl text-left">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white dark:bg-[#1E293B] border border-slate-100 dark:border-slate-700/80 text-xs text-indigo-600 dark:text-indigo-400 font-bold shadow-sm mb-6"
          >
            <Flame className="h-4 w-4 text-orange-500 animate-pulse" />
            Empowered by Gemini 2.5 Flash
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="font-display text-4xl sm:text-6xl font-black tracking-tight text-slate-900 dark:text-white leading-[1.1] mb-6"
          >
            Slay Your Deadlines before they <span className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 bg-clip-text text-transparent">slay you.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed mb-8 max-w-xl"
          >
            TaskPilot AI is your AI Productivity Companion. Detect urgency, break massive projects into subtasks, schedule daily sprints, and focus instantly under stress.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4"
          >
            <button
              id="get-started-btn"
              onClick={onGetStarted}
              className="px-8 py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold tracking-wide shadow-xl shadow-indigo-100 dark:shadow-none transition-all flex items-center justify-center gap-2 group cursor-pointer"
            >
              Get Started
              <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
            </button>
            <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-white dark:bg-[#1E293B] border border-slate-100 dark:border-slate-700/80 text-xs text-slate-500 dark:text-slate-300 shadow-sm">
              <ShieldCheck className="h-4 w-4 text-emerald-500" />
              Free Demo Account Ready
            </div>
          </motion.div>
        </div>

        {/* Visual Graphic Representation */}
        <div className="flex-1 w-full max-w-lg relative">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="bg-white dark:bg-[#1E293B] border border-slate-100 dark:border-slate-700/80 rounded-3xl p-6 shadow-2xl relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/5 rounded-full blur-3xl" />
            {/* Mock Task Panel */}
            <div className="flex items-center justify-between mb-4 pb-4 border-b border-slate-100 dark:border-slate-700/80">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse" />
                <span className="text-xs font-mono text-rose-500 uppercase tracking-widest font-extrabold">Urgent Risk Detected</span>
              </div>
              <span className="text-xs font-mono text-slate-400 dark:text-slate-450">Probability: 24%</span>
            </div>
            <h3 className="font-display font-bold text-lg text-slate-800 dark:text-white mb-2">Final Thesis Submission</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">Due in 18 hours. Estimated work remaining: 5.5 hours.</p>

            {/* AI subtasks list */}
            <div className="space-y-2 mb-6">
              <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-slate-50 dark:bg-[#0F172A] border border-slate-100 dark:border-slate-700/80">
                <input type="checkbox" checked={true} disabled className="rounded text-indigo-600 bg-white dark:bg-[#1E293B] border-slate-300 dark:border-slate-600" />
                <span className="text-xs text-slate-400 dark:text-slate-450 line-through">Consolidate references & bibliography</span>
              </div>
              <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-slate-50 dark:bg-[#0F172A] border border-slate-100 dark:border-slate-700/80">
                <input type="checkbox" checked={false} disabled className="rounded text-indigo-600 bg-white dark:bg-[#1E293B] border-slate-300 dark:border-slate-600" />
                <span className="text-xs text-slate-700 dark:text-slate-200">Refine abstract & proofread section 3</span>
              </div>
              <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-slate-50 dark:bg-[#0F172A] border border-slate-100 dark:border-slate-700/80">
                <input type="checkbox" checked={false} disabled className="rounded text-indigo-600 bg-white dark:bg-[#1E293B] border-slate-300 dark:border-slate-600" />
                <span className="text-xs text-slate-700 dark:text-slate-200">Format margins & compile final PDF</span>
              </div>
            </div>

            {/* Coaching suggestion */}
            <div className="p-3.5 bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/40 rounded-xl text-xs text-indigo-700 dark:text-indigo-300 flex items-start gap-2.5">
              <Zap className="h-4 w-4 text-amber-500 shrink-0 mt-0.5 animate-bounce" />
              <div>
                <strong className="text-indigo-800 dark:text-indigo-200 block mb-0.5">AI Suggestion:</strong>
                Tackle the abstract proofread first. It holds the highest cognitive block.
              </div>
            </div>
          </motion.div>
        </div>
      </main>

      {/* Footer */}
      <footer id="splash-footer" className="max-w-7xl mx-auto w-full px-6 py-6 border-t border-slate-100 dark:border-slate-800 text-center text-xs text-slate-400 dark:text-slate-500 z-10">
        © 2026 TaskPilot AI Inc. Designed for elite stress-management and high productivity.
      </footer>
    </div>
  );
}
