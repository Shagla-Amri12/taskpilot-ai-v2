import React, { useState, useEffect } from "react";
import { X, Sparkles, AlertCircle, HelpCircle } from "lucide-react";
import { Task } from "../types";

interface TaskModalProps {
  task?: Task; // If provided, edit mode
  onClose: () => void;
  onSave: (taskData: any) => void;
}

export default function TaskModal({ task, onClose, onSave }: TaskModalProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [deadline, setDeadline] = useState("");
  const [estimatedTime, setEstimatedTime] = useState(2);
  const [difficulty, setDifficulty] = useState<"Easy" | "Medium" | "Hard">("Medium");
  const [availableHours, setAvailableHours] = useState(3);
  const [category, setCategory] = useState("Work");

  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (task) {
      setTitle(task.title);
      setDescription(task.description);
      setDeadline(task.deadline);
      setEstimatedTime(task.estimatedTime);
      setDifficulty(task.difficulty);
      setAvailableHours(task.availableHours || 3);
      setCategory(task.category);
    } else {
      // Default tomorrow date for deadline
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      setDeadline(tomorrow.toISOString().split("T")[0]);
    }
  }, [task]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!title || !deadline) {
      setError("Title and deadline fields are strictly required.");
      return;
    }

    setIsLoading(true);

    const taskPayload = {
      title,
      description,
      deadline,
      estimatedTime: Number(estimatedTime),
      difficulty,
      availableHours: Number(availableHours),
      category
    };

    try {
      onSave(taskPayload);
    } catch (err) {
      setError("Failed to save. Check your connection.");
      setIsLoading(false);
    }
  };

  const categories = ["Work", "Study", "Personal", "Finance", "Health", "Social"];

  return (
    <div id="task-modal-backdrop" className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div className="bg-white dark:bg-[#1E293B] border border-slate-200/80 dark:border-slate-700/80 rounded-2xl w-full max-w-xl shadow-2xl relative overflow-hidden my-8 transition-colors duration-200">
        {/* Color Accent Bar */}
        <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-indigo-500 via-purple-500 to-indigo-600" />

        <div className="p-6 border-b border-slate-100 dark:border-slate-700/80 flex justify-between items-center bg-slate-50/50 dark:bg-slate-800/40">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-indigo-600 dark:text-indigo-400 animate-pulse" />
            <h3 className="font-display font-black text-lg text-slate-900 dark:text-white">
              {task ? "Modify Actionable Task" : "Enlist Critical Deadline"}
            </h3>
          </div>
          <button
            id="close-task-modal-btn"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-white dark:bg-[#1E293B] hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-white border border-slate-200 dark:border-slate-700 transition-all cursor-pointer shadow-sm"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {error && (
          <div className="mx-6 mt-4 p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/40 text-xs text-rose-700 dark:text-rose-300 flex items-start gap-2.5 font-bold">
            <AlertCircle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-mono font-bold uppercase tracking-wider text-slate-400 mb-1.5">
              Task Name / Goal
            </label>
            <input
              id="task-title-input"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Build API Proxy Server"
              className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#0F172A] border border-slate-200 dark:border-slate-700 rounded-xl text-sm placeholder-slate-400 text-slate-800 dark:text-white focus:outline-none focus:bg-white dark:focus:bg-[#0F172A] focus:border-indigo-500 dark:focus:border-indigo-500 transition-colors"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-mono font-bold uppercase tracking-wider text-slate-400 mb-1.5">
              Context / Description (Optional)
            </label>
            <textarea
              id="task-desc-input"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Provide specific guidelines, references or notes for the AI breakdown."
              rows={2}
              className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#0F172A] border border-slate-200 dark:border-slate-700 rounded-xl text-sm placeholder-slate-400 text-slate-800 dark:text-white focus:outline-none focus:bg-white dark:focus:bg-[#0F172A] focus:border-indigo-500 dark:focus:border-indigo-500 transition-colors resize-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Hard Deadline Date
              </label>
              <input
                id="task-deadline-input"
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#0F172A] border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-700 dark:text-slate-200 focus:outline-none focus:bg-white dark:focus:bg-[#0F172A] focus:border-indigo-500 dark:focus:border-indigo-500 transition-colors font-mono"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-mono font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Category
              </label>
              <select
                id="task-category-select"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#0F172A] border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-700 dark:text-slate-200 focus:outline-none focus:bg-white dark:focus:bg-[#0F172A] focus:border-indigo-500 dark:focus:border-indigo-500 transition-colors cursor-pointer"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat} className="dark:bg-[#1E293B]">
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-mono font-bold uppercase tracking-wider text-slate-400 mb-1.5 flex items-center gap-1">
                Estimated Hrs
                <HelpCircle className="h-3 w-3 text-slate-400 font-bold" title="Estimated time required to complete the task" />
              </label>
              <input
                id="task-esthours-input"
                type="number"
                min="0.5"
                max="100"
                step="0.5"
                value={estimatedTime}
                onChange={(e) => setEstimatedTime(Number(e.target.value))}
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#0F172A] border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-700 dark:text-slate-200 focus:outline-none focus:bg-white dark:focus:bg-[#0F172A] focus:border-indigo-500 dark:focus:border-indigo-500 transition-colors font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-mono font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Difficulty
              </label>
              <select
                id="task-difficulty-select"
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as "Easy" | "Medium" | "Hard")}
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#0F172A] border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-700 dark:text-slate-200 focus:outline-none focus:bg-white dark:focus:bg-[#0F172A] focus:border-indigo-500 dark:focus:border-indigo-500 transition-colors cursor-pointer"
              >
                <option value="Easy" className="dark:bg-[#1E293B]">🟢 Easy</option>
                <option value="Medium" className="dark:bg-[#1E293B]">🟡 Medium</option>
                <option value="Hard" className="dark:bg-[#1E293B]">🔴 Hard</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-mono font-bold uppercase tracking-wider text-slate-400 mb-1.5 flex items-center gap-1">
                Today's Free Hrs
                <HelpCircle className="h-3 w-3 text-slate-400 font-bold" title="How many hours you have available today to work on this" />
              </label>
              <input
                id="task-availhours-input"
                type="number"
                min="1"
                max="24"
                value={availableHours}
                onChange={(e) => setAvailableHours(Number(e.target.value))}
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#0F172A] border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-700 dark:text-slate-200 focus:outline-none focus:bg-white dark:focus:bg-[#0F172A] focus:border-indigo-500 dark:focus:border-indigo-500 transition-colors font-mono"
              />
            </div>
          </div>

          <div className="p-4 bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/40 rounded-xl text-xs text-indigo-750 dark:text-indigo-300 flex items-start gap-2.5 mt-2">
            <Sparkles className="h-4 w-4 text-amber-500 shrink-0 mt-0.5 animate-pulse" />
            <div>
              <strong className="text-indigo-900 dark:text-indigo-200 block mb-0.5 font-bold">Gemini AI Auto-Pilot Enabled</strong>
              By saving, Gemini will analyze your deadline proximity, detect priority, calculate risk, and generate actionable micro-subtasks immediately.
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex gap-3 justify-end pt-4 border-t border-slate-100 dark:border-slate-700/80">
            <button
              id="cancel-task-modal-btn"
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 bg-white dark:bg-[#1E293B] hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-300 rounded-xl text-xs font-bold transition-colors cursor-pointer shadow-sm"
            >
              Cancel
            </button>
            <button
              id="save-task-modal-btn"
              type="submit"
              disabled={isLoading}
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs transition-all shadow-md shadow-indigo-100 dark:shadow-none flex items-center gap-2 cursor-pointer"
            >
              {isLoading ? (
                "AI Optimizing..."
              ) : (
                <>
                  <Sparkles className="h-4 w-4" /> Save & Optimize Task
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
