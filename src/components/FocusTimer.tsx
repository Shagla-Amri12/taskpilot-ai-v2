import { useState, useEffect, useRef } from "react";
import { Play, Pause, RotateCcw, AlertTriangle, CheckCircle2, Volume2, VolumeX } from "lucide-react";
import { Task } from "../types";

interface FocusTimerProps {
  tasks: Task[];
  activeTask?: Task;
  onSessionComplete?: (taskId: string) => void;
}

export default function FocusTimer({ tasks, activeTask, onSessionComplete }: FocusTimerProps) {
  const [selectedTaskId, setSelectedTaskId] = useState<string>(activeTask?.id || "");
  const [timerType, setTimerType] = useState<"25/5" | "50/10">("25/5");
  const [isBreak, setIsBreak] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [isActive, setIsActive] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Synchronize with external active task selection
  useEffect(() => {
    if (activeTask) {
      setSelectedTaskId(activeTask.id);
      if (activeTask.timerType) {
        setTimerType(activeTask.timerType);
      }
    }
  }, [activeTask]);

  // Adjust time when type or break state changes
  useEffect(() => {
    resetTimer();
  }, [timerType, isBreak]);

  // Handle countdown
  useEffect(() => {
    if (isActive) {
      timerRef.current = setInterval(() => {
        setSecondsLeft((prev) => {
          if (prev <= 1) {
            handleSessionEnd();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isActive]);

  const resetTimer = () => {
    setIsActive(false);
    if (isBreak) {
      setSecondsLeft(timerType === "25/5" ? 5 * 60 : 10 * 60);
    } else {
      setSecondsLeft(timerType === "25/5" ? 25 * 60 : 50 * 60);
    }
  };

  const toggleActive = () => {
    setIsActive(!isActive);
  };

  const handleSessionEnd = () => {
    setIsActive(false);
    // Sound alerting using standard Browser Synthesizer (Web Speech)
    if (soundEnabled && typeof window !== "undefined") {
      try {
        const speech = new SpeechSynthesisUtterance(
          isBreak ? "Break is over, time to focus!" : "Focus session complete. Take a well deserved break!"
        );
        window.speechSynthesis.speak(speech);
      } catch (e) {
        console.error("Audio feedback not supported in this frame", e);
      }
    }

    if (!isBreak) {
      if (onSessionComplete && selectedTaskId) {
        onSessionComplete(selectedTaskId);
      }
      // Toggle to break
      setIsBreak(true);
    } else {
      setIsBreak(false);
    }
  };

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remainingSecs = secs % 60;
    return `${mins.toString().padStart(2, "0")}:${remainingSecs.toString().padStart(2, "0")}`;
  };

  const currentTask = tasks.find((t) => t.id === selectedTaskId);
  const progressPercent = (() => {
    const total = isBreak
      ? (timerType === "25/5" ? 5 * 60 : 10 * 60)
      : (timerType === "25/5" ? 25 * 60 : 50 * 60);
    return Math.round(((total - secondsLeft) / total) * 100);
  })();

  return (
    <div id="focus-timer-card" className="p-6 rounded-3xl bg-white dark:bg-[#1E293B] border border-slate-100 dark:border-slate-700/80 shadow-sm relative overflow-hidden flex flex-col transition-colors duration-200">
      <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 rounded-full blur-3xl" />

      <div className="flex items-center justify-between mb-5">
        <h3 className="font-display text-xs font-black uppercase tracking-[0.2em] text-slate-400 dark:text-slate-350 flex items-center gap-2">
          <span className={`w-2 h-2 rounded-full ${isBreak ? "bg-emerald-500 animate-pulse" : "bg-rose-500 animate-pulse"}`} />
          {isBreak ? "Break Mode" : "Focus Mode"}
        </h3>

        <div className="flex items-center gap-2">
          {/* Sound toggle */}
          <button
            id="sound-toggle-btn"
            onClick={() => setSoundEnabled(!soundEnabled)}
            className="p-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-400 dark:text-slate-300 hover:text-slate-700 hover:bg-slate-100 dark:hover:bg-slate-750 transition-colors cursor-pointer"
            title={soundEnabled ? "Disable Speech Alerts" : "Enable Speech Alerts"}
          >
            {soundEnabled ? <Volume2 className="h-4 w-4 text-indigo-600 dark:text-indigo-400" /> : <VolumeX className="h-4 w-4" />}
          </button>

          {/* Quick mode pickers */}
          <div className="flex rounded-lg bg-slate-50 dark:bg-slate-800 p-1 border border-slate-200 dark:border-slate-700">
            <button
              id="timer-type-25"
              onClick={() => { setTimerType("25/5"); setIsBreak(false); }}
              className={`px-2 py-1 text-[10px] font-mono rounded-md font-semibold transition-colors cursor-pointer ${
                timerType === "25/5" ? "bg-indigo-600 dark:bg-indigo-500 text-white" : "text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-white"
              }`}
            >
              25/5
            </button>
            <button
              id="timer-type-50"
              onClick={() => { setTimerType("50/10"); setIsBreak(false); }}
              className={`px-2 py-1 text-[10px] font-mono rounded-md font-semibold transition-colors cursor-pointer ${
                timerType === "50/10" ? "bg-indigo-600 dark:bg-indigo-500 text-white" : "text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-white"
              }`}
            >
              50/10
            </button>
          </div>
        </div>
      </div>

      <div className="flex flex-col items-center justify-center my-4">
        {/* Countdown display */}
        <div className="relative flex items-center justify-center w-40 h-40 rounded-full border-4 border-slate-100 dark:border-slate-800 shadow-sm bg-white dark:bg-[#1E293B]">
          {/* Radial progress bg simulation */}
          <svg className="absolute inset-0 w-full h-full transform -rotate-90">
            <circle
              cx="80"
              cy="80"
              r="74"
              className="stroke-slate-100 dark:stroke-slate-800 fill-none"
              strokeWidth="5"
            />
            <circle
              cx="80"
              cy="80"
              r="74"
              className={`fill-none transition-all duration-300 ${isBreak ? "stroke-emerald-500" : "stroke-indigo-600 dark:stroke-indigo-550"}`}
              strokeWidth="5"
              strokeDasharray={464}
              strokeDashoffset={464 - (464 * progressPercent) / 100}
              strokeLinecap="round"
            />
          </svg>

          <div className="text-center z-10">
            <span className="font-display text-4xl font-black text-slate-800 dark:text-white tracking-tighter block">
              {formatTime(secondsLeft)}
            </span>
            <span className="text-[10px] font-mono text-slate-400 dark:text-slate-350 tracking-wider uppercase mt-1 block">
              {isBreak ? "Resting" : "Focusing"}
            </span>
          </div>
        </div>

        {/* Bind focus with active task */}
        <div className="w-full mt-5 text-center">
          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
            Focus Target Task
          </label>
          <select
            id="timer-task-select"
            value={selectedTaskId}
            onChange={(e) => setSelectedTaskId(e.target.value)}
            className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0F172A] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-xl text-xs focus:outline-none focus:border-indigo-500 transition-colors cursor-pointer"
          >
            <option value="" className="dark:bg-[#1E293B]">-- No Target Bound --</option>
            {tasks
              .filter((t) => !t.completed)
              .map((t) => (
                <option key={t.id} value={t.id} className="dark:bg-[#1E293B]">
                  {t.title} ({t.urgency})
                </option>
              ))}
          </select>
        </div>

        {currentTask && (
          <div className="w-full mt-4 p-3 bg-slate-50 dark:bg-[#0F172A] border border-slate-100 dark:border-slate-750/50 rounded-xl flex items-start gap-2 text-left">
            {currentTask.urgency === "Critical" ? (
              <AlertTriangle className="h-4 w-4 text-rose-500 shrink-0 mt-0.5" />
            ) : (
              <CheckCircle2 className="h-4 w-4 text-indigo-500 shrink-0 mt-0.5" />
            )}
            <div>
              <h5 className="text-xs font-bold text-slate-800 dark:text-white line-clamp-1">{currentTask.title}</h5>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 line-clamp-1 mt-0.5">{currentTask.description || "No description provided."}</p>
            </div>
          </div>
        )}
      </div>

      {/* Control Sprints Buttons */}
      <div className="flex gap-2 justify-center w-full mt-2">
        <button
          id="timer-start-pause-btn"
          onClick={toggleActive}
          className={`flex-1 py-3 px-4 rounded-2xl font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
            isActive
              ? "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-750"
              : isBreak
              ? "bg-emerald-600 hover:bg-emerald-500 text-white shadow-md dark:shadow-none"
              : "bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg dark:shadow-none"
          }`}
        >
          {isActive ? (
            <>
              <Pause className="h-4 w-4" /> Pause
            </>
          ) : (
            <>
              <Play className="h-4 w-4" /> {isBreak ? "Break" : "Start"}
            </>
          )}
        </button>

        <button
          id="timer-reset-btn"
          onClick={resetTimer}
          className="w-12 h-12 flex items-center justify-center bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-750 transition-all cursor-pointer"
          title="Reset Timer"
        >
          <RotateCcw className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
