import { useState, useEffect, FormEvent } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Zap,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Sparkles,
  Plus,
  Send,
  User as UserIcon,
  Bell,
  Trash2,
  Edit2,
  Flame,
  TrendingUp,
  Award,
  CheckSquare,
  Compass,
  FileText,
  Smartphone,
  Check,
  ChevronRight,
  Info,
  Calendar,
  Menu,
  Settings,
  LogOut,
  Sun,
  Moon,
  Activity
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar
} from "recharts";

import Splash from "./components/Splash";
import Login from "./components/Login";
import Signup from "./components/Signup";
import ForgotPassword from "./components/ForgotPassword";
import Sidebar from "./components/Sidebar";
import FocusTimer from "./components/FocusTimer";
import TaskModal from "./components/TaskModal";

import {
  User,
  Task,
  Schedule,
  Reminder,
  AuthScreen,
  DashboardTab,
  DashboardData,
  AnalyticsData
} from "./types";

export default function App() {
  // Navigation & Authentication states
  const [authScreen, setAuthScreen] = useState<AuthScreen>("SPLASH");
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    try {
      const saved = localStorage.getItem("last_minute_user");
      return saved ? JSON.parse(saved) : null;
    } catch (e) {
      console.error("Failed to read user from localStorage", e);
      return null;
    }
  });
  const [activeTab, setActiveTab] = useState<DashboardTab>("DASHBOARD");
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

  // Active theme state (Light / Dark)
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    const savedTheme = localStorage.getItem("taskpilot_theme");
    if (savedTheme === "light" || savedTheme === "dark") {
      return savedTheme;
    }
    // Default: System preference
    if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
      return "dark";
    }
    return "light";
  });

  // Apply theme class to document documentElement
  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    localStorage.setItem("taskpilot_theme", theme);
  }, [theme]);

  // Sync session to localStorage on changes
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem("last_minute_user", JSON.stringify(currentUser));
    } else {
      localStorage.removeItem("last_minute_user");
    }
  }, [currentUser]);

  // Core Functional Data States
  const [tasks, setTasks] = useState<Task[]>([]);
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null);
  const [dataLoading, setDataLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastType, setToastType] = useState<"success" | "error" | "info">("success");

  // Recent Activities state & persistence
  const [activities, setActivities] = useState<{ id: string; type: "task" | "focus" | "schedule" | "user" | "coach"; message: string; timestamp: string }[]>(() => {
    try {
      const saved = localStorage.getItem("taskpilot_activities");
      return saved ? JSON.parse(saved) : [
        { id: "act-1", type: "user", message: "Account setup complete. Welcome to TaskPilot AI!", timestamp: new Date(Date.now() - 3600000).toISOString() },
        { id: "act-2", type: "coach", message: "AI Copilot active and monitoring risk metrics.", timestamp: new Date(Date.now() - 1800000).toISOString() }
      ];
    } catch {
      return [];
    }
  });

  const addActivity = (type: "task" | "focus" | "schedule" | "user" | "coach", message: string) => {
    const newAct = {
      id: `act-${Date.now()}`,
      type,
      message,
      timestamp: new Date().toISOString()
    };
    setActivities(prev => {
      const updated = [newAct, ...prev].slice(0, 15);
      localStorage.setItem("taskpilot_activities", JSON.stringify(updated));
      return updated;
    });
  };

  const showToast = (message: string, type: "success" | "error" | "info" = "success") => {
    setToastMessage(message);
    setToastType(type);
    // Use an auto-closing timer
    setTimeout(() => {
      setToastMessage((prev) => prev === message ? null : prev);
    }, 4000);
  };

  // Keyboard Shortcuts Hook
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        document.activeElement?.tagName === "INPUT" ||
        document.activeElement?.tagName === "TEXTAREA"
      ) {
        return;
      }

      // n / N - New task
      if (e.key.toLowerCase() === "n") {
        e.preventDefault();
        setEditingTask(undefined);
        setIsTaskModalOpen(true);
        showToast("Keyboard Shortcut: Add Task modal opened", "info");
      }
      // d / D - Dashboard
      if (e.key.toLowerCase() === "d") {
        e.preventDefault();
        setActiveTab("DASHBOARD");
        showToast("Keyboard Shortcut: Switched to Dashboard", "info");
      }
      // t / T - Tasks Manager
      if (e.key.toLowerCase() === "t") {
        e.preventDefault();
        setActiveTab("TASKS");
        showToast("Keyboard Shortcut: Switched to Task Manager", "info");
      }
      // c / C - AI Coach
      if (e.key.toLowerCase() === "c") {
        e.preventDefault();
        setActiveTab("COACH");
        showToast("Keyboard Shortcut: Switched to AI Coach Chat", "info");
      }
      // s / S - AI Schedules
      if (e.key.toLowerCase() === "s") {
        e.preventDefault();
        setActiveTab("SCHEDULE");
        showToast("Keyboard Shortcut: Switched to AI Schedules", "info");
      }
      // Esc - Close modals / inspector
      if (e.key === "Escape") {
        setIsTaskModalOpen(false);
        setInspectedTask(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Helper date status formatting with detailed remaining time
  const formatTimeAgo = (isoString: string) => {
    const diff = Date.now() - new Date(isoString).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return "Just now";
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    return new Date(isoString).toLocaleDateString();
  };

  const getLiveAIInsight = () => {
    const pendingTasks = tasks.filter(t => !t.completed);
    const criticalTasks = pendingTasks.filter(t => t.urgency === "Critical" || t.urgency === "High");

    if (tasks.length === 0) {
      return {
        insight: "Your workspace is silent. To activate full AI cognitive risk-profiling and time-blocked schedules, enlist a critical project deadline above.",
        actionText: "Enlist Deadline",
        actionTab: "ADD_TASK" as DashboardTab
      };
    }

    if (pendingTasks.length === 0) {
      return {
        insight: "Peak efficiency unlocked! All your registered deadlines are fully accomplished. Run a focus block to maintain brain stamina, or log your next objectives.",
        actionText: "Enlist Next Goal",
        actionTab: "ADD_TASK" as DashboardTab
      };
    }

    if (criticalTasks.length > 0) {
      const highestRisk = [...criticalTasks].sort((a, b) => b.riskScore - a.riskScore)[0];
      return {
        insight: `Critical risk detected: '${highestRisk.title}' has a high completion risk of ${highestRisk.riskScore}%. Avoid starting inertia! Launch a 25-minute sprint block to clear this critical barrier.`,
        actionText: "Focus Now",
        actionTask: highestRisk
      };
    }

    return {
      insight: `You have ${pendingTasks.length} pending tasks in your sprint queue. Your overall productivity efficiency is at ${currentUser?.productivityScore ?? 80}%. Maintain focus intervals to avoid deadline stress.`,
      actionText: "Review Tasks",
      actionTab: "TASKS" as DashboardTab
    };
  };

  // Active Selected Tasks for focus timer/inspect details
  const [activeTimerTask, setActiveTimerTask] = useState<Task | undefined>(undefined);
  const [inspectedTask, setInspectedTask] = useState<Task | null>(null);

  // Modals & UI toggles
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | undefined>(undefined);

  // AI Coach States
  const [coachInput, setCoachInput] = useState("");
  const [coachLoading, setCoachLoading] = useState(false);
  const [coachResponse, setCoachResponse] = useState({
    motivation: "Welcome to your active AI Coaching zone! Type above to express what's slowing you down or causing focus stress.",
    recommendations: [
      "Target one high-priority work block immediately.",
      "Clear all inactive tabs to restrict background distraction.",
      "Engage your breathing loops when anxiety triggers."
    ],
    dailyActions: [
      "Select your single most critical deadline.",
      "Utilize the 50/10 focus sprint to sustain clarity.",
      "Check off subtasks incrementally."
    ]
  });

  // Schedule States
  const [scheduleType, setScheduleType] = useState<"daily" | "weekly">("daily");
  const [scheduleLoading, setScheduleLoading] = useState(false);
  const [currentSchedule, setCurrentSchedule] = useState<Schedule | null>(null);

  // Settings State Simulators
  const [notifSim, setNotifSim] = useState(true);
  const [profileNameInput, setProfileNameInput] = useState("");
  const [profileEmailInput, setProfileEmailInput] = useState("");
  const [settingsMessage, setSettingsMessage] = useState("");

  // Add Task Page States
  const [pageTitle, setPageTitle] = useState("");
  const [pageDescription, setPageDescription] = useState("");
  const [pageDeadline, setPageDeadline] = useState("");
  const [pageCategory, setPageCategory] = useState("Work");
  const [pageEstimatedTime, setPageEstimatedTime] = useState(2);
  const [pageDifficulty, setPageDifficulty] = useState<"Easy" | "Medium" | "Hard">("Medium");
  const [pageAvailableHours, setPageAvailableHours] = useState(4);
  const [pageIsLoading, setPageIsLoading] = useState(false);
  const [pageError, setPageError] = useState("");
  const [pageSuccessMessage, setPageSuccessMessage] = useState("");

  const handlePageSaveTask = async (e: FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    if (!pageTitle.trim() || !pageDeadline) {
      setPageError("Task name and deadline date are required.");
      return;
    }

    setPageIsLoading(true);
    setPageError("");
    setPageSuccessMessage("");

    try {
      const response = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: currentUser.id,
          title: pageTitle,
          description: pageDescription,
          deadline: pageDeadline,
          estimatedTime: pageEstimatedTime,
          difficulty: pageDifficulty,
          availableHours: pageAvailableHours,
          category: pageCategory
        })
      });

      if (response.ok) {
        addActivity("task", `Enlisted critical deadline: ${pageTitle}`);
        setPageSuccessMessage("Critical deadline enlisted successfully! Gemini AI Auto-Pilot has analyzed priority and risks.");
        // Clear fields
        setPageTitle("");
        setPageDescription("");
        setPageDeadline("");
        setPageCategory("Work");
        setPageEstimatedTime(2);
        setPageDifficulty("Medium");
        setPageAvailableHours(4);

        // Fetch new data
        fetchTasks();
        fetchDashboardData();
        fetchAnalytics();

        // Redirect to tasks manager after 1.5 seconds
        setTimeout(() => {
          setActiveTab("TASKS");
          setPageSuccessMessage("");
        }, 1500);
      } else {
        const errData = await response.json();
        setPageError(errData.error || "Failed to enlist task.");
      }
    } catch (err) {
      console.error("Failed to save task on page", err);
      setPageError("A connection error occurred. Please try again.");
    } finally {
      setPageIsLoading(false);
    }
  };

  // Load Dashboard & Task data on login
  useEffect(() => {
    const loadAllData = async () => {
      if (currentUser) {
        setDataLoading(true);
        try {
          await Promise.all([
            fetchDashboardData(),
            fetchTasks(),
            fetchAnalytics()
          ]);
        } catch (error) {
          console.error("Failed to load initial workspace data", error);
        } finally {
          setDataLoading(false);
        }
        setProfileNameInput(currentUser.fullName);
        setProfileEmailInput(currentUser.email);
      }
    };
    loadAllData();
  }, [currentUser]);

  const fetchDashboardData = async () => {
    if (!currentUser) return;
    try {
      const response = await fetch(`/api/dashboard?userId=${currentUser.id}`);
      if (response.ok) {
        const data = await response.json();
        setDashboardData(data);
        if (data.activeSchedule) {
          setCurrentSchedule(data.activeSchedule);
        }
      }
    } catch (e) {
      console.error("Error fetching dashboard data", e);
    }
  };

  const fetchTasks = async () => {
    if (!currentUser) return;
    try {
      const response = await fetch(`/api/tasks?userId=${currentUser.id}`);
      if (response.ok) {
        const data = await response.json();
        setTasks(data);
        if (data.length > 0 && !activeTimerTask) {
          // Default focus timer to first non-completed critical or high task
          const optimal = data.find((t: Task) => !t.completed && (t.urgency === "Critical" || t.urgency === "High")) || data.find((t: Task) => !t.completed);
          if (optimal) setActiveTimerTask(optimal);
        }
      }
    } catch (e) {
      console.error("Error fetching tasks", e);
    }
  };

  const fetchAnalytics = async () => {
    if (!currentUser) return;
    try {
      const response = await fetch(`/api/progress/analytics?userId=${currentUser.id}`);
      if (response.ok) {
        const data = await response.json();
        setAnalyticsData(data);
      }
    } catch (e) {
      console.error("Error fetching analytics", e);
    }
  };

  // --- Core CRUD Handlers ---

  const handleSaveTask = async (taskPayload: any) => {
    if (!currentUser) return;

    try {
      const url = editingTask ? `/api/tasks/${editingTask.id}` : "/api/tasks";
      const method = editingTask ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: currentUser.id,
          ...taskPayload
        })
      });

      if (response.ok) {
        addActivity("task", editingTask ? `Updated task: ${taskPayload.title}` : `Enlisted task: ${taskPayload.title}`);
        setIsTaskModalOpen(false);
        setEditingTask(undefined);
        fetchTasks();
        fetchDashboardData();
        fetchAnalytics();
        showToast(editingTask ? "Task updated successfully!" : "Task & AI Micro-Subtasks created!", "success");
      }
    } catch (err) {
      console.error("Failed to save task", err);
    }
  };

  const handleToggleTask = async (id: string, completed: boolean) => {
    try {
      const response = await fetch(`/api/tasks/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed })
      });

      if (response.ok) {
        const t = tasks.find((x) => x.id === id);
        if (t) {
          addActivity("task", completed ? `Completed task: ${t.title}` : `Reopened task: ${t.title}`);
        }
        fetchTasks();
        fetchDashboardData();
        fetchAnalytics();
        showToast(completed ? "Task accomplished! Score increased!" : "Task marked as pending.", "success");
        // Update current user score/streak
        if (currentUser) {
          const updatedUserResponse = await fetch(`/api/dashboard?userId=${currentUser.id}`);
          if (updatedUserResponse.ok) {
            const upData = await updatedUserResponse.json();
            setCurrentUser({
              ...currentUser,
              streak: upData.user.streak,
              productivityScore: upData.user.productivityScore,
              completedCount: upData.user.completedCount
            });
          }
        }
      }
    } catch (err) {
      console.error("Failed to toggle task status", err);
    }
  };

  const handleToggleSubtask = async (taskId: string, subtaskId: string, checked: boolean) => {
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;

    const updatedSubtasks = task.subtasks.map((st) =>
      st.id === subtaskId ? { ...st, completed: checked } : st
    );

    try {
      const response = await fetch(`/api/tasks/${taskId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subtasks: updatedSubtasks })
      });

      if (response.ok) {
        const t = tasks.find((x) => x.id === taskId);
        const st = t?.subtasks.find((x) => x.id === subtaskId);
        if (st) {
          addActivity("task", checked ? `Completed subtask: ${st.text}` : `Reopened subtask: ${st.text}`);
        }
        fetchTasks();
        showToast(checked ? "Micro-subtask completed!" : "Subtask marked as pending.", "success");
      }
    } catch (err) {
      console.error("Failed to toggle subtask status", err);
    }
  };

  const handleDeleteTask = async (id: string) => {
    try {
      const response = await fetch(`/api/tasks/${id}`, {
        method: "DELETE"
      });

      if (response.ok) {
        const t = tasks.find((x) => x.id === id);
        if (t) {
          addActivity("task", `Deleted task: ${t.title}`);
        }
        fetchTasks();
        fetchDashboardData();
        fetchAnalytics();
        if (inspectedTask?.id === id) setInspectedTask(null);
        showToast("Task deleted successfully.", "info");
      }
    } catch (err) {
      console.error("Failed to delete task", err);
    }
  };

  // --- AI Schedule Generation ---

  const handleGenerateSchedule = async () => {
    if (!currentUser) return;
    setScheduleLoading(true);

    try {
      const response = await fetch("/api/ai/generate-schedule", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: currentUser.id,
          type: scheduleType
        })
      });

      if (response.ok) {
        addActivity("schedule", `Generated AI ${scheduleType} time-blocked plan`);
        const schedule = await response.json();
        setCurrentSchedule(schedule);
        showToast("Gemini optimized your schedule successfully!", "success");
      }
    } catch (err) {
      console.error("Failed to generate AI Schedule", err);
    } finally {
      setScheduleLoading(false);
    }
  };

  // --- AI Coach Chat ---

  const handleSendCoachMsg = async (e: FormEvent) => {
    e.preventDefault();
    if (!coachInput.trim() || !currentUser) return;

    const userMsg = coachInput;
    setCoachInput("");
    setCoachLoading(true);

    try {
      const response = await fetch("/api/ai/coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: currentUser.id,
          userMessage: userMsg
        })
      });

      if (response.ok) {
        addActivity("coach", `Received AI feedback on focus stress`);
        const coachData = await response.json();
        setCoachResponse(coachData);
      }
    } catch (err) {
      console.error("Error communicating with AI Coach", err);
    } finally {
      setCoachLoading(false);
    }
  };

  // --- Settings Handlers ---

  const handleUpdateProfile = async (e: FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    try {
      const response = await fetch("/api/user/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: currentUser.id,
          fullName: profileNameInput,
          email: profileEmailInput
        })
      });

      if (response.ok) {
        addActivity("user", "Updated user profile credentials");
        const data = await response.json();
        setCurrentUser({
          ...currentUser,
          fullName: data.user.fullName,
          email: data.user.email
        });
        setSettingsMessage("Profile updated successfully!");
        showToast("Profile credentials updated successfully!", "success");
        setTimeout(() => setSettingsMessage(""), 3000);
      }
    } catch (err) {
      console.error("Failed to update profile", err);
    }
  };

  // Helper date status formatting
  const getDaysLeftText = (deadlineStr: string) => {
    const diff = new Date(deadlineStr).getTime() - Date.now();
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    if (days < 0) return "Overdue";
    if (days === 0) return "Today";
    if (days === 1) return "Tomorrow";
    return `${days} days left`;
  };

  const getUrgencyBadgeColor = (urgency: string) => {
    switch (urgency) {
      case "Critical":
        return "bg-red-500/15 text-red-400 border-red-500/20";
      case "High":
        return "bg-orange-500/15 text-orange-400 border-orange-500/20";
      case "Medium":
        return "bg-yellow-500/15 text-yellow-400 border-yellow-500/20";
      default:
        return "bg-slate-500/15 text-slate-400 border-slate-500/20";
    }
  };

  // Logout reset
  const handleLogout = () => {
    setCurrentUser(null);
    setTasks([]);
    setDashboardData(null);
    setAnalyticsData(null);
    setCurrentSchedule(null);
    setAuthScreen("SPLASH");
  };

  // Main UI render logic based on login status
  if (!currentUser) {
    return (
      <div className="bg-slate-950 min-h-screen text-slate-100 selection:bg-purple-600/30">
        {authScreen === "SPLASH" && (
          <Splash onGetStarted={() => setAuthScreen("LOGIN")} />
        )}
        {authScreen === "LOGIN" && (
          <Login
            onLoginSuccess={(user) => {
              setCurrentUser(user);
              setAuthScreen("SPLASH"); // dummy transition, user gets inside
            }}
            onNavigateToSignup={() => setAuthScreen("SIGNUP")}
            onNavigateToForgotPassword={() => setAuthScreen("FORGOT_PASSWORD")}
            onBack={() => setAuthScreen("SPLASH")}
          />
        )}
        {authScreen === "SIGNUP" && (
          <Signup
            onSignupSuccess={(user) => {
              setCurrentUser(user);
            }}
            onNavigateToLogin={() => setAuthScreen("LOGIN")}
            onBack={() => setAuthScreen("SPLASH")}
          />
        )}
        {authScreen === "FORGOT_PASSWORD" && (
          <ForgotPassword onBackToLogin={() => setAuthScreen("LOGIN")} />
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0F172A] text-slate-800 dark:text-white flex overflow-hidden font-sans transition-colors duration-200">
      {/* Sidebar Navigation */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={(tab) => {
          setActiveTab(tab);
          // Auto clear inspector when switching views
          setInspectedTask(null);
        }}
        user={currentUser}
        onLogout={handleLogout}
        isOpenMobile={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
        theme={theme}
        setTheme={setTheme}
      />

      {/* Main Panel Content Window */}
      <main id="app-workspace" className="flex-1 overflow-y-auto h-screen p-6 sm:p-8 flex flex-col relative">
        {/* Glow ambient background elements */}
        <div className="absolute top-[5%] right-[10%] w-[350px] h-[350px] rounded-full bg-indigo-500/5 blur-[120px] pointer-events-none" />
        <div className="absolute bottom-[5%] left-[15%] w-[350px] h-[350px] rounded-full bg-purple-500/5 blur-[120px] pointer-events-none" />

        {/* Top Header Row */}
        <header id="workspace-header" className="relative z-45 flex justify-between items-center mb-8 gap-4">
          <div className="flex items-center gap-3">
            <button
              id="mobile-sidebar-toggle-btn"
              onClick={() => setMobileSidebarOpen(true)}
              className="p-2 bg-white dark:bg-[#1E293B] border border-slate-200/80 dark:border-slate-700/80 rounded-xl shadow-sm text-slate-500 dark:text-slate-300 hover:text-slate-800 dark:hover:text-white lg:hidden cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h1 className="font-display font-black text-xl sm:text-2xl tracking-tight text-slate-900 dark:text-white flex items-center gap-1.5 sm:gap-2">
                <Zap className="h-5 sm:h-5.5 w-5 sm:w-5.5 text-purple-600 animate-pulse" />
                TaskPilot AI
              </h1>
              <p className="text-[10px] sm:text-xs text-slate-400 dark:text-slate-300 mt-0.5">Your AI Productivity Companion</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Quick Stat Indicators */}
            <div className="hidden md:flex items-center gap-4 px-4 py-2.5 bg-white dark:bg-[#1E293B] border border-slate-200/80 dark:border-slate-700/80 rounded-xl shadow-sm text-slate-800 dark:text-slate-200">
              <div className="flex items-center gap-1.5 text-xs font-bold text-orange-600">
                <Flame className="h-4 w-4 text-orange-500" />
                <span>Streak: {currentUser?.streak ?? 0} days</span>
              </div>
              <div className="h-4 w-[1px] bg-slate-100 dark:bg-slate-700" />
              <div className="flex items-center gap-1.5 text-xs font-bold text-purple-600 dark:text-purple-400">
                <Award className="h-4 w-4 text-purple-500" />
                <span>Efficiency Score: {currentUser?.productivityScore ?? 0}%</span>
              </div>
            </div>

            <button
              id="header-add-task-btn"
              onClick={() => {
                setEditingTask(undefined);
                setIsTaskModalOpen(true);
              }}
              className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs transition-all shadow-md shadow-indigo-100 dark:shadow-none flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="h-4 w-4" /> Add Task
            </button>

            {/* Interactive Profile Dropdown */}
            <div className="relative">
              <button
                id="header-profile-dropdown-trigger"
                onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                className="w-9 h-9 rounded-xl bg-purple-500 hover:bg-purple-600 shadow-md shadow-purple-500/10 flex items-center justify-center font-display font-bold text-xs text-white transition-all border border-purple-400/20 cursor-pointer focus:outline-none focus:ring-2 focus:ring-purple-500/40"
                aria-label="User Profile Options"
              >
                {currentUser?.fullName ? currentUser.fullName.split(" ").map(n => n[0]).join("").toUpperCase() : <UserIcon className="h-4 w-4 text-white" />}
              </button>

              <AnimatePresence>
                {profileDropdownOpen && (
                  <>
                    {/* Invisible overlay backdrop for tap-away behavior */}
                    <div 
                      className="fixed inset-0 z-40 cursor-default" 
                      onClick={() => setProfileDropdownOpen(false)} 
                    />
                    
                    <motion.div
                      id="header-profile-dropdown-menu"
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      transition={{ duration: 0.15, ease: "easeOut" }}
                      className="absolute right-0 mt-2 w-56 bg-white dark:bg-[#1E293B] border border-slate-200/80 dark:border-slate-700/80 rounded-2xl shadow-xl z-50 py-2.5 font-sans overflow-visible"
                    >
                      {/* User brief header */}
                      <div className="px-4 py-2 border-b border-slate-100 dark:border-slate-700/80 mb-2">
                        <p className="text-xs font-black text-slate-800 dark:text-white truncate">{currentUser?.fullName}</p>
                        <p className="text-[10px] text-slate-400 dark:text-slate-300 font-mono truncate">{currentUser?.email}</p>
                      </div>

                      <button
                        id="dropdown-menu-profile"
                        onClick={() => {
                          setActiveTab("PROFILE");
                          setProfileDropdownOpen(false);
                        }}
                        className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-violet-400 hover:bg-indigo-50/50 dark:hover:bg-slate-700/50 transition-colors text-left cursor-pointer"
                      >
                        <UserIcon className="h-3.5 w-3.5 text-slate-400 dark:text-slate-450" />
                        View Profile
                      </button>

                      <button
                        id="dropdown-menu-settings"
                        onClick={() => {
                          setActiveTab("SETTINGS");
                          setProfileDropdownOpen(false);
                        }}
                        className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-violet-400 hover:bg-indigo-50/50 dark:hover:bg-slate-700/50 transition-colors text-left cursor-pointer"
                      >
                        <Settings className="h-3.5 w-3.5 text-slate-400 dark:text-slate-450" />
                        Account Settings
                      </button>

                      <div className="h-[1px] bg-slate-100 dark:bg-slate-700 my-1.5" />

                      <button
                        id="dropdown-menu-logout"
                        onClick={() => {
                          setProfileDropdownOpen(false);
                          handleLogout();
                        }}
                        className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50/60 dark:hover:bg-rose-950/40 transition-colors text-left cursor-pointer"
                      >
                        <LogOut className="h-3.5 w-3.5 text-rose-400 dark:text-rose-500" />
                        Log Out Session
                      </button>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        {/* Dashboard Tab Workspace */}
        {activeTab === "DASHBOARD" && (
          dataLoading ? (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start z-10 w-full animate-pulse">
              {/* Left Column Skeletons */}
              <div className="lg:col-span-2 space-y-6">
                {/* Hero Banner Skeleton */}
                <div className="p-6 rounded-2xl bg-slate-100 dark:bg-slate-800/40 h-44 border border-slate-200/40 dark:border-slate-700/40 relative overflow-hidden">
                  <div className="h-6 bg-slate-200 dark:bg-slate-700 rounded w-1/3 mb-4" />
                  <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/2 mb-2" />
                  <div className="h-2 bg-slate-200 dark:bg-slate-700 rounded w-1/4 mt-8" />
                </div>
                {/* Insight Card Skeleton */}
                <div className="p-5 rounded-2xl bg-slate-100 dark:bg-slate-800/40 h-28 border border-slate-200/40 dark:border-slate-700/40" />
                {/* Task List Skeleton */}
                <div className="p-6 rounded-2xl bg-white dark:bg-slate-800/40 border border-slate-200/40 dark:border-slate-700/40 space-y-4">
                  <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/4 mb-2" />
                  <div className="h-14 bg-slate-50 dark:bg-slate-800/20 rounded-xl" />
                  <div className="h-14 bg-slate-50 dark:bg-slate-800/20 rounded-xl" />
                </div>
              </div>
              {/* Right Column Skeletons */}
              <div className="space-y-6">
                {/* Focus Timer Skeleton */}
                <div className="h-[340px] bg-slate-100 dark:bg-slate-800/40 border border-slate-200/40 dark:border-slate-700/40 rounded-2xl" />
                {/* Activity Feed Skeleton */}
                <div className="h-64 bg-slate-100 dark:bg-slate-800/40 border border-slate-200/40 dark:border-slate-700/40 rounded-2xl" />
              </div>
            </div>
          ) : dashboardData ? (
            <div id="dashboard-tab-panel" className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start z-10">
              {/* Left Column (Stats + Onboarding + Sprints) */}
              <div className="lg:col-span-2 space-y-6">
                {/* Progress Summary Hero Banner */}
                <div className="p-6 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-6 relative overflow-hidden shadow-lg shadow-indigo-100/50 dark:shadow-none">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-3xl pointer-events-none" />
                  <div className="space-y-1 relative z-10">
                    <h2 className="font-display font-extrabold text-lg text-white">Welcome back, {currentUser?.fullName}!</h2>
                    <p className="text-xs text-indigo-100">You've locked in {dashboardData.todayProgress.completed} out of {dashboardData.todayProgress.total} tasks. Keep up the rhythm!</p>
                    <div className="flex items-center gap-2 mt-4">
                      <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-indigo-200">Today's Progress</span>
                      <span className="text-xs font-mono font-bold text-white bg-indigo-700 px-2 py-0.5 rounded-md border border-white/10">
                        {dashboardData.todayProgress.percentage}%
                      </span>
                    </div>
                    <div className="w-full sm:w-64 h-2 bg-indigo-950/20 rounded-full mt-2 overflow-hidden border border-white/10">
                      <div
                        className="h-full bg-white transition-all duration-500"
                        style={{ width: `${dashboardData.todayProgress.percentage}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex sm:flex-col justify-between sm:justify-center items-center sm:items-end gap-2 shrink-0 bg-white/10 border border-white/20 rounded-xl p-4 relative z-10">
                    <div className="text-left sm:text-right">
                      <span className="text-[10px] font-mono text-indigo-100 block uppercase">Productivity Score</span>
                      <span className="text-2xl font-display font-extrabold text-white tracking-tight">
                        {currentUser?.productivityScore ?? 0}
                      </span>
                    </div>
                    <div className="text-[10px] text-white font-mono flex items-center gap-1 bg-white/20 rounded px-2 py-0.5 mt-1">
                      <TrendingUp className="h-3 w-3 text-white animate-bounce" /> Top tier status
                    </div>
                  </div>
                </div>

                {/* AI Cognitive Insight Card */}
                {(() => {
                  const insightInfo = getLiveAIInsight();
                  return (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-5 rounded-2xl bg-gradient-to-br from-purple-500/10 via-indigo-500/5 to-transparent border border-purple-500/20 dark:border-purple-500/30 relative overflow-hidden group shadow-sm hover:shadow-md transition-all duration-200"
                    >
                      <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/5 rounded-full blur-2xl pointer-events-none" />
                      <div className="flex items-start gap-4 relative z-10">
                        <div className="p-2.5 bg-purple-600/10 dark:bg-purple-500/15 rounded-xl text-purple-600 dark:text-purple-300 shrink-0">
                          <Sparkles className="h-5.5 w-5.5 text-purple-500 dark:text-purple-300 animate-pulse" />
                        </div>
                        <div className="space-y-1.5 flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-mono text-purple-600 dark:text-purple-400 font-extrabold uppercase tracking-widest">Gemini Cognitive Insight</span>
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-ping" />
                          </div>
                          <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed font-semibold">
                            {insightInfo.insight}
                          </p>
                          <div className="pt-1">
                            <button
                              onClick={() => {
                                if (insightInfo.actionTab) {
                                  setActiveTab(insightInfo.actionTab);
                                } else if (insightInfo.actionTask) {
                                  setActiveTimerTask(insightInfo.actionTask);
                                  showToast(`Timer focused on task: ${insightInfo.actionTask.title}`, "info");
                                  // Scroll focus-timer card into view
                                  document.getElementById("focus-timer-card")?.scrollIntoView({ behavior: "smooth" });
                                }
                              }}
                              className="px-3.5 py-1.5 bg-purple-600 hover:bg-purple-700 dark:bg-purple-500 dark:hover:bg-purple-600 text-white font-bold rounded-lg text-[10px] transition-all flex items-center gap-1 cursor-pointer shadow-sm shadow-purple-500/10"
                            >
                              <span>{insightInfo.actionText}</span>
                              <ChevronRight className="h-3 w-3" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })()}

                {/* Welcoming Onboarding Quick Guide */}
                {localStorage.getItem("taskpilot_onboarding_dismissed") !== "true" && (
                  <motion.div
                    id="onboarding-guide-container"
                    initial={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ type: "spring", damping: 25, stiffness: 200 }}
                    className="p-6 rounded-2xl bg-indigo-50/70 dark:bg-[#1E293B]/60 border border-indigo-100/80 dark:border-slate-800 shadow-sm relative overflow-hidden group transition-colors duration-200"
                  >
                    <div className="absolute top-[-30px] right-[-30px] w-24 h-24 bg-indigo-500/10 rounded-full blur-xl pointer-events-none" />
                    <button
                      onClick={() => {
                        localStorage.setItem("taskpilot_onboarding_dismissed", "true");
                        // Refresh state quickly to hide
                        fetchDashboardData();
                        showToast("Onboarding dismissed! Use Alt combinations for rapid navigation.", "info");
                      }}
                      className="absolute top-4 right-4 text-[10px] font-mono font-bold text-indigo-400 hover:text-indigo-700 dark:text-slate-400 dark:hover:text-white cursor-pointer px-1.5 py-0.5 rounded hover:bg-indigo-100/50 dark:hover:bg-slate-700"
                    >
                      Dismiss [X]
                    </button>
                    <div className="flex items-start gap-4">
                      <div className="p-3 bg-indigo-600 rounded-xl text-white shrink-0 shadow-lg shadow-indigo-100 dark:shadow-none hidden sm:block">
                        <Sparkles className="h-6 w-6 text-white animate-pulse" />
                      </div>
                      <div className="space-y-1">
                        <h3 className="font-display font-extrabold text-sm text-indigo-950 dark:text-white flex items-center gap-1.5">
                          Survivor's Quick Onboarding Manual
                        </h3>
                        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
                          Welcome to your high-octane deadline management workspace. TaskPilot AI uses active AI guidance to protect your cognitive bandwidth and beat burnout:
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-3.5">
                          <div className="p-2.5 bg-white dark:bg-slate-800 rounded-xl border border-indigo-100/80 dark:border-slate-700 shadow-sm flex items-start gap-2">
                            <span className="w-5 h-5 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-300 rounded-lg flex items-center justify-center font-mono font-black text-xs shrink-0">1</span>
                            <div>
                              <strong className="text-[11px] text-indigo-900 dark:text-indigo-200 block font-bold leading-tight">Enlist Goals</strong>
                              <span className="text-[9px] text-slate-400 dark:text-slate-400 leading-tight block mt-0.5">Input target date & available hours.</span>
                            </div>
                          </div>
                          <div className="p-2.5 bg-white dark:bg-slate-800 rounded-xl border border-indigo-100/80 dark:border-slate-700 shadow-sm flex items-start gap-2">
                            <span className="w-5 h-5 bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-300 rounded-lg flex items-center justify-center font-mono font-black text-xs shrink-0">2</span>
                            <div>
                              <strong className="text-[11px] text-purple-900 dark:text-purple-200 block font-bold leading-tight">AI Subtasks</strong>
                              <span className="text-[9px] text-slate-400 dark:text-slate-400 leading-tight block mt-0.5">Gemini splits goals into micro-subtasks.</span>
                            </div>
                          </div>
                          <div className="p-2.5 bg-white dark:bg-slate-800 rounded-xl border border-indigo-100/80 dark:border-slate-700 shadow-sm flex items-start gap-2">
                            <span className="w-5 h-5 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-300 rounded-lg flex items-center justify-center font-mono font-black text-xs shrink-0">3</span>
                            <div>
                              <strong className="text-[11px] text-emerald-900 dark:text-emerald-200 block font-bold leading-tight">Focus Sprints</strong>
                              <span className="text-[9px] text-slate-400 dark:text-slate-400 leading-tight block mt-0.5">Run focus timer with zero stress.</span>
                            </div>
                          </div>
                          <div className="p-2.5 bg-white dark:bg-slate-800 rounded-xl border border-indigo-100/80 dark:border-slate-700 shadow-sm flex items-start gap-2">
                            <span className="w-5 h-5 bg-orange-50 dark:bg-orange-950/40 text-orange-600 dark:text-orange-300 rounded-lg flex items-center justify-center font-mono font-black text-xs shrink-0">4</span>
                            <div>
                              <strong className="text-[11px] text-orange-900 dark:text-orange-200 block font-bold leading-tight">AI Coach Chat</strong>
                              <span className="text-[9px] text-slate-400 dark:text-slate-400 leading-tight block mt-0.5">Consult AI advisor to resolve blocks.</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* Tasks List for today */}
                <div className="p-6 rounded-2xl bg-white dark:bg-[#1E293B] border border-slate-200/80 dark:border-slate-700/80 shadow-md transition-colors duration-200">
                  <div className="flex justify-between items-center mb-4 pb-4 border-b border-slate-100 dark:border-slate-700/80">
                    <h3 className="font-display font-extrabold text-sm text-slate-850 dark:text-white">Today's Deadlines & Sprints</h3>
                    <div className="flex items-center gap-3">
                      {localStorage.getItem("taskpilot_onboarding_dismissed") === "true" && (
                        <button
                          onClick={() => {
                            localStorage.removeItem("taskpilot_onboarding_dismissed");
                            fetchDashboardData();
                            showToast("Onboarding manual restored to Dashboard header.", "success");
                          }}
                          className="text-[10px] text-indigo-500 hover:text-indigo-600 dark:text-indigo-400 font-mono font-bold"
                        >
                          [Show Manual]
                        </button>
                      )}
                      <button
                        id="dash-view-all-tasks"
                        onClick={() => setActiveTab("TASKS")}
                        className="text-xs text-indigo-600 hover:text-indigo-800 dark:text-indigo-400 dark:hover:text-indigo-300 font-bold transition-all cursor-pointer"
                      >
                        View All Tasks
                      </button>
                    </div>
                  </div>

                  {tasks.length === 0 ? (
                    <div className="text-center py-10 px-4 bg-slate-50/50 dark:bg-slate-800/20 border border-dashed border-slate-200 dark:border-slate-700 rounded-xl">
                      <CheckSquare className="h-8 w-8 text-slate-300 dark:text-slate-600 mx-auto mb-2.5" />
                      <h4 className="font-display font-bold text-xs text-slate-700 dark:text-slate-300 mb-1">No deadlines logged today.</h4>
                      <p className="text-[11px] text-slate-400 dark:text-slate-400 max-w-xs mx-auto mb-3 leading-relaxed">Add a critical project deadline above to kickstart the AI risk assessment and sprint generation.</p>
                      <button
                        onClick={() => {
                          setEditingTask(undefined);
                          setIsTaskModalOpen(true);
                        }}
                        className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/40 dark:hover:bg-indigo-900/60 text-indigo-650 dark:text-indigo-300 font-bold rounded-lg text-[10px] transition-colors border border-indigo-100 dark:border-slate-750 cursor-pointer"
                      >
                        + Add First Task
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {tasks.slice(0, 3).map((task) => (
                        <div
                          id={`dash-task-item-${task.id}`}
                          key={task.id}
                          className="p-3.5 bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-700 hover:border-indigo-150 dark:hover:border-indigo-900/60 rounded-xl flex items-center justify-between gap-3 transition-all cursor-pointer shadow-sm hover:shadow-md"
                          onClick={() => {
                            setInspectedTask(task);
                            setActiveTimerTask(task);
                          }}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <button
                              id={`dash-task-check-${task.id}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleToggleTask(task.id, !task.completed);
                              }}
                              className={`p-1 rounded-lg border transition-all cursor-pointer ${
                                task.completed
                                  ? "bg-indigo-600 border-indigo-500 text-white"
                                  : "border-slate-200 bg-white dark:bg-slate-800 dark:border-slate-600 hover:border-indigo-400 text-transparent hover:text-indigo-500"
                              }`}
                            >
                              <Check className="h-3.5 w-3.5" />
                            </button>
                            <div className="min-w-0">
                              <h4 className={`text-xs font-bold leading-tight ${task.completed ? "text-slate-450 line-through font-normal" : "text-slate-800 dark:text-slate-100"}`}>
                                {task.title}
                              </h4>
                              <div className="flex items-center gap-2 mt-1 flex-wrap">
                                <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-800 border border-slate-150 dark:border-slate-700 px-1.5 py-0.5 rounded">
                                  {task.category}
                                </span>
                                <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded border ${getUrgencyBadgeColor(task.urgency)}`}>
                                  {task.urgency}
                                </span>
                                <span className="text-[10px] font-mono text-indigo-600 dark:text-indigo-400 font-semibold">
                                  {getDaysLeftText(task.deadline)}
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Risk Indicator badge */}
                          <div className="text-right shrink-0">
                            <span className="text-[9px] text-slate-400 dark:text-slate-500 block uppercase font-mono">Risk Level</span>
                            <span className={`text-xs font-mono font-extrabold ${task.riskScore > 60 ? "text-rose-500" : task.riskScore > 30 ? "text-amber-500" : "text-emerald-500"}`}>
                              {task.riskScore}%
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Inspected Task AI Analytics Sub-card */}
                {inspectedTask && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-5 rounded-2xl bg-indigo-50 dark:bg-slate-800/60 border border-indigo-100 dark:border-slate-700 relative transition-colors duration-200"
                  >
                    <button
                      onClick={() => setInspectedTask(null)}
                      className="absolute top-4 right-4 text-xs font-bold text-indigo-400 hover:text-indigo-700 dark:text-slate-400 dark:hover:text-white cursor-pointer"
                    >
                      Close
                    </button>
                    <div className="flex items-center gap-2 mb-2">
                      <Sparkles className="h-4.5 w-4.5 text-amber-500 animate-pulse" />
                      <span className="text-xs font-mono text-indigo-600 dark:text-indigo-300 font-bold uppercase tracking-wider">AI Deep Task Analysis</span>
                    </div>
                    <h4 className="text-xs font-bold text-indigo-900 dark:text-slate-100 mb-2">{inspectedTask.title}</h4>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-3">
                      <div className="p-3 bg-white dark:bg-[#1E293B] rounded-xl border border-indigo-100/55 dark:border-slate-700/80">
                        <span className="text-[10px] font-mono text-indigo-400 block uppercase mb-1">Completion Risk Statement</span>
                        <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">{inspectedTask.riskAnalysis || "No critical risk identified."}</p>
                      </div>
                      <div className="p-3 bg-white dark:bg-[#1E293B] rounded-xl border border-indigo-100/55 dark:border-slate-700/80">
                        <span className="text-[10px] font-mono text-indigo-400 block uppercase mb-1">Survival Suggestions</span>
                        <ul className="space-y-1.5 list-disc pl-4 text-xs text-slate-700 dark:text-slate-300">
                          {inspectedTask.recoverySuggestions?.map((s, idx) => (
                            <li key={idx}>{s}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* Weekly Performance bento summary chart */}
                {analyticsData?.weeklyAnalytics && (
                  <div className="p-6 rounded-2xl bg-white dark:bg-[#1E293B] border border-slate-200/80 dark:border-slate-700/80 shadow-md transition-colors duration-200">
                    <div className="flex justify-between items-center mb-4 pb-3 border-b border-slate-100 dark:border-slate-700/80">
                      <div className="flex items-center gap-2">
                        <TrendingUp className="h-4.5 w-4.5 text-indigo-500" />
                        <h3 className="font-display font-bold text-sm text-slate-850 dark:text-white">Weekly Sprint Velocity</h3>
                      </div>
                      <span className="text-[10px] font-mono text-slate-400 dark:text-slate-355 font-bold uppercase tracking-wider">Processing Efficiency</span>
                    </div>
                    <div className="h-40 w-full font-mono text-[10px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={analyticsData.weeklyAnalytics} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                          <defs>
                            <linearGradient id="dashCompletedGrad" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2} />
                              <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke={theme === "dark" ? "#334155" : "#f1f5f9"} />
                          <XAxis dataKey="name" stroke={theme === "dark" ? "#64748b" : "#cbd5e1"} />
                          <YAxis stroke={theme === "dark" ? "#64748b" : "#cbd5e1"} />
                          <Tooltip contentStyle={{ backgroundColor: "#0f172a", borderColor: "#1e293b", borderRadius: "8px", color: "#fff" }} />
                          <Area type="monotone" dataKey="Completed" stroke="#8B5CF6" strokeWidth={2} fillOpacity={1} fill="url(#dashCompletedGrad)" />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                )}
              </div>

              {/* Right Column (Focus Timer + Activity Feed + Smart Reminders) */}
              <div className="space-y-6">
                {/* Core Focus Timer Widget */}
                <FocusTimer
                  tasks={tasks}
                  activeTask={activeTimerTask}
                  onSessionComplete={(taskId) => {
                    const matchedTask = tasks.find((t) => t.id === taskId);
                    if (matchedTask) {
                      addActivity("focus", `Completed 25m Focus Block for '${matchedTask.title}'`);
                      showToast(`Congratulations! Focus Block completed for '${matchedTask.title}'. Keep up the momentum!`, "success");
                    } else {
                      addActivity("focus", `Completed 25m Focus Block`);
                      showToast(`Focus Block accomplished! Great work!`, "success");
                    }
                  }}
                />

                {/* Recent Activity Panel */}
                <div className="p-6 rounded-2xl bg-white dark:bg-[#1E293B] border border-slate-200/80 dark:border-slate-700/80 shadow-md transition-colors duration-200">
                  <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100 dark:border-slate-700/80">
                    <div className="flex items-center gap-2">
                      <Activity className="h-4.5 w-4.5 text-purple-500 animate-pulse" />
                      <h3 className="font-display font-bold text-sm text-slate-850 dark:text-white">Recent Activity</h3>
                    </div>
                    <span className="text-[9px] font-mono text-slate-400 dark:text-slate-500 uppercase font-bold tracking-wider">cadence log</span>
                  </div>

                  <div className="space-y-3 max-h-[220px] overflow-y-auto pr-1 scrollbar-thin">
                    {activities.length === 0 ? (
                      <div className="text-center py-6 text-slate-400 dark:text-slate-550 text-xs font-mono">
                        No recent activities logged.
                      </div>
                    ) : (
                      activities.map((act) => {
                        const getIconAndColor = () => {
                          switch (act.type) {
                            case "task":
                              return { icon: CheckSquare, color: "text-emerald-500 bg-emerald-50 dark:bg-emerald-950/30" };
                            case "focus":
                              return { icon: Clock, color: "text-purple-500 bg-purple-50 dark:bg-purple-950/30" };
                            case "schedule":
                              return { icon: Calendar, color: "text-indigo-500 bg-indigo-50 dark:bg-indigo-950/30" };
                            case "coach":
                              return { icon: Sparkles, color: "text-amber-500 bg-amber-50 dark:bg-amber-950/30" };
                            default:
                              return { icon: UserIcon, color: "text-blue-500 bg-blue-50 dark:bg-blue-950/30" };
                          }
                        };
                        const { icon: ActIcon, color: actColor } = getIconAndColor();
                        return (
                          <div
                            key={act.id}
                            className="flex items-start gap-3 p-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                          >
                            <div className={`p-1.5 rounded-lg shrink-0 ${actColor}`}>
                              <ActIcon className="h-3.5 w-3.5" />
                            </div>
                            <div className="flex-1 min-w-0 space-y-0.5">
                              <p className="text-xs text-slate-700 dark:text-slate-200 leading-normal font-semibold truncate">
                                {act.message}
                              </p>
                              <span className="text-[9px] font-mono text-slate-400 dark:text-slate-500 block">
                                {formatTimeAgo(act.timestamp)}
                              </span>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>

                {/* Dynamic Smart Reminders */}
                <div className="p-6 rounded-2xl bg-white dark:bg-[#1E293B] border border-slate-200/80 dark:border-slate-700/80 shadow-md transition-colors duration-200">
                  <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-100 dark:border-slate-700/80">
                    <Bell className="h-4.5 w-4.5 text-purple-500" />
                    <h3 className="font-display font-bold text-sm text-slate-850 dark:text-white">Smart Reminders</h3>
                  </div>

                  <div className="space-y-3">
                    {dashboardData.reminders.map((rem) => (
                      <div
                        key={rem.id}
                        className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/20 border border-slate-100 dark:border-slate-700 text-xs text-slate-650 dark:text-slate-300 leading-relaxed"
                      >
                        {rem.text}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ) : null
        )}

        {/* Task Manager Tab Workspace */}
        {activeTab === "TASKS" && (
          <div id="tasks-tab-panel" className="space-y-6 z-10 flex-1 flex flex-col">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white dark:bg-[#1E293B] p-4 rounded-xl border border-slate-200/80 dark:border-slate-700/80 shadow-sm transition-colors duration-200">
              <div className="flex items-center gap-2 text-slate-500 dark:text-slate-300 text-xs font-mono">
                <span>Total Tasks Loaded: {tasks.length}</span>
                <span className="text-slate-300 dark:text-slate-600">•</span>
                <span>Completed: {tasks.filter((t) => t.completed).length}</span>
                <span className="text-slate-300 dark:text-slate-600">•</span>
                <span>Pending: {tasks.filter((t) => !t.completed).length}</span>
              </div>
              <button
                id="tasks-add-btn"
                onClick={() => {
                  setEditingTask(undefined);
                  setIsTaskModalOpen(true);
                }}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold cursor-pointer flex items-center gap-1 shadow-sm transition-colors"
              >
                <Plus className="h-4 w-4" /> Add Task
              </button>
            </div>

            {tasks.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-12 bg-white dark:bg-[#1E293B] border border-dashed border-slate-200 dark:border-slate-700 rounded-2xl shadow-sm transition-colors duration-200">
                <CheckSquare className="h-10 w-10 text-slate-300 dark:text-slate-600 mb-3" />
                <h3 className="font-display font-bold text-slate-800 dark:text-white mb-1">Your task queue is clean.</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm">Add tasks and utilize our custom Gemini engine to schedule and prioritize them beautifully.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {tasks.map((task) => (
                  <div
                    id={`task-card-${task.id}`}
                    key={task.id}
                    className={`p-5 rounded-2xl bg-white dark:bg-[#1E293B] border relative flex flex-col justify-between transition-all ${
                      task.completed ? "border-slate-100 dark:border-slate-800/60 opacity-60 shadow-sm" : "border-slate-200/80 dark:border-slate-700/80 shadow-md hover:border-indigo-150 dark:hover:border-purple-500/40 hover:shadow-lg"
                    }`}
                  >
                    {/* Header bar of task card */}
                    <div>
                      <div className="flex justify-between items-start gap-4 mb-3">
                        <span className="text-[10px] font-mono text-slate-500 dark:text-slate-300 bg-slate-50 dark:bg-[#0F172A] px-2 py-0.5 rounded border border-slate-150 dark:border-slate-700">
                          {task.category}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            id={`edit-task-btn-${task.id}`}
                            onClick={() => {
                              setEditingTask(task);
                              setIsTaskModalOpen(true);
                            }}
                            className="p-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 dark:text-slate-300 hover:text-slate-700 dark:hover:text-white border border-slate-150 dark:border-slate-700 transition-all cursor-pointer"
                            title="Edit Task"
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            id={`delete-task-btn-${task.id}`}
                            onClick={() => handleDeleteTask(task.id)}
                            className="p-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 hover:bg-rose-50 dark:hover:bg-rose-950/20 text-slate-400 dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-400 border border-slate-150 dark:border-slate-700 transition-all cursor-pointer"
                            title="Delete Task"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="flex items-start gap-3 mb-2">
                        <button
                          id={`task-toggle-check-${task.id}`}
                          onClick={() => handleToggleTask(task.id, !task.completed)}
                          className={`mt-0.5 p-1 rounded-lg border transition-all cursor-pointer ${
                            task.completed
                              ? "bg-indigo-600 border-indigo-500 text-white"
                              : "border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:border-indigo-400 text-transparent hover:text-indigo-500"
                          }`}
                        >
                          <Check className="h-3.5 w-3.5" />
                        </button>
                        <div>
                          <h4 className={`text-sm font-bold leading-tight ${task.completed ? "text-slate-400 dark:text-slate-500 line-through font-normal" : "text-slate-800 dark:text-white"}`}>
                            {task.title}
                          </h4>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                            {task.description || "No description provided."}
                          </p>
                        </div>
                      </div>

                      {/* AI subtask breakdown section */}
                      {task.subtasks && task.subtasks.length > 0 && (
                        <div className="mt-4 p-3.5 bg-slate-50 dark:bg-[#0F172A] border border-slate-150 dark:border-slate-700/80 rounded-xl space-y-2">
                          <span className="text-[10px] font-mono text-indigo-600 dark:text-indigo-400 uppercase tracking-wider font-bold block">AI Granular Subtasks</span>
                          {task.subtasks.map((st) => (
                            <div key={st.id} className="flex items-center gap-2.5">
                              <input
                                id={`subtask-${st.id}`}
                                type="checkbox"
                                checked={st.completed}
                                onChange={(e) => handleToggleSubtask(task.id, st.id, e.target.checked)}
                                className="rounded text-indigo-600 bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 cursor-pointer h-3.5 w-3.5"
                              />
                              <span className={`text-xs ${st.completed ? "text-slate-400 dark:text-slate-500 line-through" : "text-slate-700 dark:text-slate-300"}`}>
                                {st.text}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Bottom stats layout */}
                    <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-700/80 grid grid-cols-2 sm:grid-cols-3 gap-2 text-left font-mono">
                      <div>
                        <span className="text-[9px] text-slate-400 dark:text-slate-350 block uppercase font-bold">Est. Sprints</span>
                        <span className="text-xs font-bold text-slate-600 dark:text-slate-300">{task.estimatedTime} hours</span>
                      </div>
                      <div>
                        <span className="text-[9px] text-slate-400 dark:text-slate-355 block uppercase font-bold">Proximity</span>
                        <span className="text-xs font-bold text-slate-600 dark:text-slate-300">{getDaysLeftText(task.deadline)}</span>
                      </div>
                      <div className="col-span-2 sm:col-span-1">
                        <span className="text-[9px] text-slate-400 dark:text-slate-355 block uppercase font-bold">Completion Risk</span>
                        <span className={`text-xs font-extrabold ${task.riskScore > 60 ? "text-rose-500" : task.riskScore > 30 ? "text-amber-500" : "text-emerald-500"}`}>
                          {task.riskScore}%
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* AI Schedules Tab Workspace */}
        {activeTab === "SCHEDULE" && (
          <div id="schedule-tab-panel" className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start z-10 flex-1">
            {/* Left Column (Actions & Generate settings) */}
            <div className="p-6 rounded-2xl bg-white dark:bg-[#1E293B] border border-slate-200/80 dark:border-slate-700/80 shadow-md space-y-5 transition-colors duration-200">
              <h3 className="font-display font-bold text-sm text-slate-800 dark:text-white flex items-center gap-2">
                <Calendar className="h-4.5 w-4.5 text-indigo-500" />
                AI Time-Blocked Scheduler
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">Generate an hour-by-hour dynamic plan for all active tasks, prioritized intelligently by deadlines and urgency.</p>

              <div>
                <label className="block text-xs font-mono font-bold uppercase tracking-wider text-slate-400 mb-2">Schedule Horizon</label>
                <div className="grid grid-cols-2 gap-2 bg-slate-50 dark:bg-[#0F172A] p-1 border border-slate-150 dark:border-slate-700 rounded-xl">
                  <button
                    id="schedule-type-daily"
                    onClick={() => setScheduleType("daily")}
                    className={`py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                      scheduleType === "daily" ? "bg-indigo-600 text-white shadow-sm" : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white"
                    }`}
                  >
                    Daily Plan
                  </button>
                  <button
                    id="schedule-type-weekly"
                    onClick={() => setScheduleType("weekly")}
                    className={`py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                      scheduleType === "weekly" ? "bg-indigo-600 text-white shadow-sm" : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white"
                    }`}
                  >
                    Weekly Roadmap
                  </button>
                </div>
              </div>

              <button
                id="generate-schedule-btn"
                onClick={handleGenerateSchedule}
                disabled={scheduleLoading || tasks.filter((t) => !t.completed).length === 0}
                className="w-full py-3.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs transition-all shadow-md shadow-indigo-100/5 dark:shadow-none flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-40 disabled:pointer-events-none"
              >
                <Sparkles className="h-4.5 w-4.5 text-amber-300 shrink-0" />
                {scheduleLoading ? "Generating Schedule..." : `Generate AI ${scheduleType === "daily" ? "Daily Plan" : "Weekly Plan"}`}
              </button>

              {tasks.filter((t) => !t.completed).length === 0 && (
                <div className="p-3 bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/40 text-[11px] text-rose-700 dark:text-rose-300 rounded-xl leading-relaxed">
                  ⚠️ No active tasks in queue. Add tasks in the Task Manager first to plan a schedule.
                </div>
              )}
            </div>

            {/* Right Column (Render Schedule) */}
            <div className="lg:col-span-2 space-y-6">
              {scheduleLoading ? (
                <div className="p-12 text-center rounded-2xl bg-white dark:bg-[#1E293B] border border-slate-200/80 dark:border-slate-700/80 flex flex-col items-center justify-center shadow-md transition-colors duration-200">
                  <div className="w-8 h-8 rounded-full border-4 border-slate-200 dark:border-slate-700 border-t-indigo-600 animate-spin mb-4" />
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">Gemini AI is calculating task sequence and blocking times...</p>
                </div>
              ) : currentSchedule ? (
                <div className="space-y-6">
                  {/* Calendar schedule timeline list */}
                  <div className="p-6 rounded-2xl bg-white dark:bg-[#1E293B] border border-slate-200/80 dark:border-slate-700/80 shadow-md transition-colors duration-200">
                    <h4 className="font-display font-bold text-sm text-slate-800 dark:text-white mb-4 pb-3 border-b border-slate-100 dark:border-slate-700/80">
                      Time-Block Time Table
                    </h4>

                    {currentSchedule.items && currentSchedule.items.length > 0 ? (
                      <div className="relative border-l border-slate-200 dark:border-slate-700 pl-4 ml-2 space-y-5">
                        {currentSchedule.items.map((item, idx) => (
                          <div key={idx} className="relative">
                            {/* Dot indicator */}
                            <span className="absolute left-[-21px] top-1.5 w-3.5 h-3.5 rounded-full bg-indigo-600 border-2 border-white dark:border-[#1E293B] shadow-sm" />
                            <div className="flex flex-col sm:flex-row justify-between items-start gap-1 p-3 bg-slate-50 dark:bg-[#0F172A] border border-slate-100 dark:border-slate-800/85 rounded-xl">
                              <div>
                                <span className="text-[10px] font-mono text-indigo-600 dark:text-indigo-400 block font-bold">{item.time}</span>
                                <h5 className="text-xs font-bold text-slate-800 dark:text-white mt-1">{item.taskTitle}</h5>
                              </div>
                              <span className="text-[10px] font-mono text-slate-500 dark:text-slate-350 bg-white dark:bg-slate-800 px-2 py-0.5 rounded border border-slate-150 dark:border-slate-700 mt-1 sm:mt-0 shrink-0">
                                {item.duration}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs font-mono text-slate-400 dark:text-slate-350">No time blocks compiled.</p>
                    )}
                  </div>

                  {/* AI formatted advice box */}
                  <div className="p-6 rounded-2xl bg-indigo-50 dark:bg-purple-950/20 border border-indigo-100 dark:border-purple-900/30 shadow-sm transition-colors duration-200">
                    <div className="flex items-center gap-2 mb-3">
                      <Sparkles className="h-4.5 w-4.5 text-amber-500 animate-pulse" />
                      <span className="text-xs font-mono text-indigo-700 dark:text-indigo-300 font-bold uppercase tracking-wider">AI Coach Survival Rules</span>
                    </div>
                    <div className="text-xs text-slate-700 dark:text-slate-200 bg-white dark:bg-[#1E293B] p-4 rounded-xl border border-indigo-100/60 dark:border-slate-700/80">
                      {currentSchedule.planText}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-12 text-center rounded-2xl bg-white dark:bg-[#1E293B] border border-slate-200/80 dark:border-slate-700/80 shadow-md flex flex-col items-center justify-center text-slate-400 dark:text-slate-450 transition-colors duration-200">
                  <Calendar className="h-8 w-8 text-slate-300 dark:text-slate-650 mb-3" />
                  <p className="text-xs font-medium">No active schedule generated yet. Trigger AI schedule calculation on the left side.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* AI Coach Chat Tab Workspace */}
        {activeTab === "COACH" && (
          <div id="coach-tab-panel" className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch z-10 flex-1">
            {/* Left Column (Coaching Feed) */}
            <div className="lg:col-span-2 p-6 rounded-2xl bg-white dark:bg-[#1E293B] border border-slate-200/80 dark:border-slate-700/80 shadow-md flex flex-col justify-between min-h-[450px] transition-colors duration-200">
              <div>
                <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-700/80 mb-5">
                  <h3 className="font-display font-bold text-sm text-slate-800 dark:text-white flex items-center gap-2">
                    <Sparkles className="h-4.5 w-4.5 text-amber-500 animate-pulse" />
                    Productivity Coach
                  </h3>
                  <span className="text-[10px] font-mono text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/40 px-2 py-0.5 rounded font-bold">Active Listening</span>
                </div>

                {/* Simulated chat bubble logs */}
                <div className="space-y-4 mb-6">
                  {/* Coach Introduction */}
                  <div className="flex gap-3 items-start">
                    <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-xs font-display font-bold text-white shrink-0 mt-0.5">AI</div>
                    <div className="p-3.5 bg-slate-50 dark:bg-[#0F172A] border border-slate-150 dark:border-slate-700/80 rounded-xl max-w-xl text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                      {coachResponse.motivation}
                    </div>
                  </div>
                </div>
              </div>

              {/* Message Composer form */}
              <form onSubmit={handleSendCoachMsg} className="relative mt-auto">
                <input
                  id="coach-msg-input"
                  type="text"
                  value={coachInput}
                  onChange={(e) => setCoachInput(e.target.value)}
                  placeholder="Express how you're feeling (e.g. 'I'm feeling so burnt out', 'I keep procrastinating')"
                  className="w-full pl-4 pr-12 py-3 bg-slate-50 dark:bg-[#0F172A] border border-slate-200 dark:border-slate-700 rounded-xl text-xs placeholder-slate-400 text-slate-800 dark:text-white focus:outline-none focus:bg-white dark:focus:bg-[#0F172A] focus:border-indigo-500 transition-colors"
                  disabled={coachLoading}
                />
                <button
                  id="coach-send-btn"
                  type="submit"
                  disabled={coachLoading || !coachInput.trim()}
                  className="absolute right-2 top-2 p-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
                >
                  {coachLoading ? (
                    <div className="w-4 h-4 rounded-full border-2 border-slate-200 border-t-white animate-spin" />
                  ) : (
                    <Send className="h-3.5 w-3.5" />
                  )}
                </button>
              </form>
            </div>

            {/* Right Column (Tailored Recommendations Card) */}
            <div className="space-y-6">
              {/* Daily Top 3 Survival actions */}
              <div className="p-6 rounded-2xl bg-white dark:bg-[#1E293B] border border-slate-200/80 dark:border-slate-700/80 shadow-md transition-colors duration-200">
                <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-100 dark:border-slate-700/80">
                  <CheckSquare className="h-4.5 w-4.5 text-indigo-500" />
                  <h4 className="font-display font-bold text-xs text-slate-800 dark:text-white uppercase tracking-wider font-mono">Immediate Actions (Do These Now)</h4>
                </div>

                <div className="space-y-2.5">
                  {coachResponse.dailyActions.map((act, idx) => (
                    <div key={idx} className="flex gap-2.5 items-start p-2.5 bg-slate-50 dark:bg-[#0F172A] rounded-xl border border-slate-150 dark:border-slate-700/80 text-xs text-slate-700 dark:text-slate-200">
                      <span className="w-5 h-5 bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400 rounded-lg border border-indigo-150 dark:border-indigo-900/40 flex items-center justify-center font-mono font-extrabold shrink-0">{idx + 1}</span>
                      <p className="mt-0.5 leading-relaxed">{act}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recovery tips suggestions */}
              <div className="p-6 rounded-2xl bg-indigo-50 dark:bg-purple-950/20 border border-indigo-100 dark:border-purple-900/30 shadow-sm transition-colors duration-200">
                <div className="flex items-center gap-2 mb-4 pb-3 border-b border-indigo-100/30 dark:border-purple-900/20">
                  <Sparkles className="h-4.5 w-4.5 text-amber-500 animate-pulse" />
                  <h4 className="font-display font-bold text-xs text-indigo-700 dark:text-indigo-300 uppercase tracking-wider font-mono">Stress Recovery Recommendations</h4>
                </div>

                <div className="space-y-2">
                  {coachResponse.recommendations.map((rec, idx) => (
                    <div key={idx} className="flex gap-2 items-start text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                      <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 dark:bg-indigo-450 shrink-0 mt-2" />
                      <p>{rec}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Progress Screen Analytics Tab Workspace */}
        {activeTab === "PROGRESS" && analyticsData && (
          <div id="progress-tab-panel" className="space-y-6 z-10 flex-1">
            {/* Stats Row */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-md">
                <span className="text-[10px] font-mono text-slate-400 block uppercase mb-1 font-bold">Total deadlines</span>
                <span className="text-2xl font-display font-black text-slate-800">{analyticsData.total}</span>
              </div>
              <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-md">
                <span className="text-[10px] font-mono text-slate-400 block uppercase mb-1 font-bold">Tasks Completed</span>
                <span className="text-2xl font-display font-black text-emerald-600">{analyticsData.completed}</span>
              </div>
              <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-md">
                <span className="text-[10px] font-mono text-slate-400 block uppercase mb-1 font-bold">Pending Risk queue</span>
                <span className="text-2xl font-display font-black text-rose-600">{analyticsData.pending}</span>
              </div>
              <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-md">
                <span className="text-[10px] font-mono text-slate-400 block uppercase mb-1 font-bold">Success Streak</span>
                <span className="text-2xl font-display font-black text-orange-600 flex items-center gap-1">
                  <Flame className="h-5 w-5 text-orange-500 inline shrink-0" />
                  {currentUser.streak} days
                </span>
              </div>
            </div>

            {/* Weekly Analytical charts using recharts AreaChart */}
            <div className="p-6 rounded-2xl bg-white dark:bg-[#1E293B] border border-slate-200/80 dark:border-slate-700/80 shadow-md transition-colors duration-200">
              <h3 className="font-display font-bold text-sm text-slate-800 dark:text-white mb-5 pb-3 border-b border-slate-100 dark:border-slate-700/80">
                Weekly Deadline Processing Performance
              </h3>

              <div className="h-80 w-full font-mono text-xs">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={analyticsData.weeklyAnalytics} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorCompleted" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.2} />
                        <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2} />
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke={theme === "dark" ? "#334155" : "#f1f5f9"} />
                    <XAxis dataKey="name" stroke={theme === "dark" ? "#64748b" : "#94a3b8"} />
                    <YAxis stroke={theme === "dark" ? "#64748b" : "#94a3b8"} />
                    <Tooltip contentStyle={{ backgroundColor: "#0f172a", borderColor: "#1e293b", borderRadius: "12px", color: "#fff" }} />
                    <Area type="monotone" dataKey="Completed" stroke="#8B5CF6" strokeWidth={2} fillOpacity={1} fill="url(#colorCompleted)" />
                    <Area type="monotone" dataKey="Total" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#colorTotal)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Category Productivity breakdown bar chart */}
            <div className="p-6 rounded-2xl bg-white dark:bg-[#1E293B] border border-slate-200/80 dark:border-slate-700/80 shadow-md transition-colors duration-200">
              <h3 className="font-display font-bold text-sm text-slate-800 dark:text-white mb-5 pb-3 border-b border-slate-100 dark:border-slate-700/80">
                Efficiency Index Sprints
              </h3>

              <div className="h-72 w-full font-mono text-xs">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analyticsData.weeklyAnalytics}>
                    <CartesianGrid strokeDasharray="3 3" stroke={theme === "dark" ? "#334155" : "#f1f5f9"} />
                    <XAxis dataKey="name" stroke={theme === "dark" ? "#64748b" : "#94a3b8"} />
                    <YAxis stroke={theme === "dark" ? "#64748b" : "#94a3b8"} />
                    <Tooltip contentStyle={{ backgroundColor: "#0f172a", borderColor: "#1e293b", borderRadius: "12px", color: "#fff" }} />
                    <Bar dataKey="Efficiency" fill="#8B5CF6" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {/* Add Task Screen Workspace */}
        {activeTab === "ADD_TASK" && (
          <div id="add-task-tab-panel" className="max-w-xl space-y-6 z-10 flex-1">
            <div className="p-6 rounded-2xl bg-white dark:bg-[#1E293B] border border-slate-200/80 dark:border-slate-700/80 shadow-md relative overflow-hidden transition-colors duration-200">
              <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-indigo-500 via-purple-500 to-indigo-600" />
              
              <div className="flex justify-between items-center mb-6 pb-4 border-b border-slate-100 dark:border-slate-700/80">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-indigo-600 dark:text-indigo-400 animate-pulse" />
                  <h3 className="font-display font-black text-lg text-slate-900 dark:text-white">
                    Enlist Critical Deadline
                  </h3>
                </div>
              </div>

              {pageError && (
                <div className="mb-4 p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/40 text-xs text-rose-700 dark:text-rose-300 flex items-start gap-2.5 font-bold">
                  <AlertTriangle className="h-4 w-4 text-rose-600 dark:text-rose-450 shrink-0 mt-0.5" />
                  <span>{pageError}</span>
                </div>
              )}

              {pageSuccessMessage && (
                <div className="mb-4 p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/40 text-xs text-emerald-700 dark:text-emerald-300 flex items-start gap-2.5 font-bold">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-450 shrink-0 mt-0.5" />
                  <span>{pageSuccessMessage}</span>
                </div>
              )}

              <form onSubmit={handlePageSaveTask} className="space-y-4">
                <div>
                  <label className="block text-xs font-mono font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Task Name / Goal
                  </label>
                  <input
                    id="page-task-title-input"
                    type="text"
                    value={pageTitle}
                    onChange={(e) => setPageTitle(e.target.value)}
                    placeholder="e.g. Build API Proxy Server"
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#0F172A] border border-slate-200 dark:border-slate-700 rounded-xl text-sm placeholder-slate-400 text-slate-800 dark:text-white focus:outline-none focus:bg-white dark:focus:bg-[#0F172A] focus:border-indigo-500 transition-colors"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Context / Description (Optional)
                  </label>
                  <textarea
                    id="page-task-desc-input"
                    value={pageDescription}
                    onChange={(e) => setPageDescription(e.target.value)}
                    placeholder="Provide specific guidelines, references or notes for the AI breakdown."
                    rows={2}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#0F172A] border border-slate-200 dark:border-slate-700 rounded-xl text-sm placeholder-slate-400 text-slate-800 dark:text-white focus:outline-none focus:bg-white dark:focus:bg-[#0F172A] focus:border-indigo-500 transition-colors resize-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-mono font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                      Hard Deadline Date
                    </label>
                    <input
                      id="page-task-deadline-input"
                      type="date"
                      value={pageDeadline}
                      onChange={(e) => setPageDeadline(e.target.value)}
                      className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#0F172A] border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-700 dark:text-slate-250 focus:outline-none focus:bg-white dark:focus:bg-[#0F172A] focus:border-indigo-500 transition-colors font-mono"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                      Category
                    </label>
                    <select
                      id="page-task-category-select"
                      value={pageCategory}
                      onChange={(e) => setPageCategory(e.target.value)}
                      className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#0F172A] border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-700 dark:text-slate-250 focus:outline-none focus:bg-white dark:focus:bg-[#0F172A] focus:border-indigo-500 transition-colors cursor-pointer"
                    >
                      {["Work", "Study", "Personal", "Finance", "Health", "Social"].map((cat) => (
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
                    </label>
                    <input
                      id="page-task-esthours-input"
                      type="number"
                      min="0.5"
                      max="100"
                      step="0.5"
                      value={pageEstimatedTime}
                      onChange={(e) => setPageEstimatedTime(Number(e.target.value))}
                      className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#0F172A] border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-700 dark:text-slate-250 focus:outline-none focus:bg-white dark:focus:bg-[#0F172A] focus:border-indigo-500 transition-colors font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                      Difficulty
                    </label>
                    <select
                      id="page-task-difficulty-select"
                      value={pageDifficulty}
                      onChange={(e) => setPageDifficulty(e.target.value as "Easy" | "Medium" | "Hard")}
                      className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#0F172A] border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-700 dark:text-slate-250 focus:outline-none focus:bg-white dark:focus:bg-[#0F172A] focus:border-indigo-500 transition-colors cursor-pointer"
                    >
                      <option value="Easy" className="dark:bg-[#1E293B]">🟢 Easy</option>
                      <option value="Medium" className="dark:bg-[#1E293B]">🟡 Medium</option>
                      <option value="Hard" className="dark:bg-[#1E293B]">🔴 Hard</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-mono font-bold uppercase tracking-wider text-slate-400 mb-1.5 flex items-center gap-1">
                      Today's Free Hrs
                    </label>
                    <input
                      id="page-task-availhours-input"
                      type="number"
                      min="1"
                      max="24"
                      value={pageAvailableHours}
                      onChange={(e) => setPageAvailableHours(Number(e.target.value))}
                      className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#0F172A] border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-700 dark:text-slate-250 focus:outline-none focus:bg-white dark:focus:bg-[#0F172A] focus:border-indigo-500 transition-colors font-mono"
                    />
                  </div>
                </div>

                <div className="p-4 bg-indigo-50 dark:bg-purple-950/20 border border-indigo-100 dark:border-purple-900/30 rounded-xl text-xs text-indigo-750 dark:text-indigo-200 flex items-start gap-2.5 mt-2">
                  <Sparkles className="h-4 w-4 text-amber-500 shrink-0 mt-0.5 animate-pulse" />
                  <div>
                    <strong className="text-indigo-900 dark:text-indigo-300 block mb-0.5 font-bold">Gemini AI Auto-Pilot Enabled</strong>
                    By saving, Gemini will analyze your deadline proximity, detect priority, calculate risk, and generate actionable micro-subtasks immediately.
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 dark:border-slate-700/80 flex justify-end">
                  <button
                    id="page-save-task-btn"
                    type="submit"
                    disabled={pageIsLoading}
                    className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs transition-all shadow-md shadow-indigo-100/5 dark:shadow-none flex items-center gap-2 cursor-pointer"
                  >
                    {pageIsLoading ? (
                      <>
                        <div className="w-4.5 h-4.5 rounded-full border-2 border-slate-200 border-t-white animate-spin" />
                        AI Analyzing...
                      </>
                    ) : (
                      <>
                        <Plus className="h-4 w-4" /> Save Task & Break Down
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* User Profile Screen Workspace */}
        {activeTab === "PROFILE" && (
          <div id="profile-tab-panel" className="max-w-2xl space-y-6 z-10 flex-1">
            {/* User Details visual card */}
            <div className="p-6 rounded-2xl bg-white dark:bg-[#1E293B] border border-slate-200/80 dark:border-slate-700/80 shadow-md relative overflow-hidden transition-colors duration-200">
              <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-purple-500 via-indigo-500 to-purple-600" />
              
              <div className="flex flex-col sm:flex-row items-center gap-6 pb-6 border-b border-slate-100 dark:border-slate-700/80">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center font-display font-bold text-3xl text-white shadow-lg shadow-indigo-200/5 dark:shadow-none">
                  {currentUser.fullName ? currentUser.fullName.split(" ").map(n => n[0]).join("") : "U"}
                </div>
                <div className="text-center sm:text-left space-y-1">
                  <h3 className="font-display font-black text-xl text-slate-900 dark:text-white">{currentUser.fullName}</h3>
                  <p className="text-xs font-mono text-slate-400 dark:text-slate-350">{currentUser.email}</p>
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mt-2">
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/20 px-2.5 py-0.5 rounded-full border border-indigo-100 dark:border-indigo-900/40">
                      Productivity Rank: Top Tier
                    </span>
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-orange-600 dark:text-orange-400 bg-orange-50 dark:bg-orange-950/20 px-2.5 py-0.5 rounded-full border border-orange-100 dark:border-orange-900/40 flex items-center gap-1">
                      <Flame className="h-3 w-3 text-orange-500" />
                      {currentUser.streak} Day Streak
                    </span>
                  </div>
                </div>
              </div>

              {/* Numerical Metrics breakdown */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-6">
                <div className="p-4 bg-slate-50 dark:bg-[#0F172A] border border-slate-100 dark:border-slate-800 rounded-xl">
                  <span className="text-[10px] font-mono text-slate-400 dark:text-slate-350 block uppercase mb-1 font-bold">Total Enlisted</span>
                  <span className="text-xl font-display font-black text-slate-800 dark:text-white">
                    {tasks.length}
                  </span>
                </div>
                <div className="p-4 bg-slate-50 dark:bg-[#0F172A] border border-slate-100 dark:border-slate-800 rounded-xl">
                  <span className="text-[10px] font-mono text-slate-400 dark:text-slate-355 block uppercase mb-1 font-bold">Completed Tasks</span>
                  <span className="text-xl font-display font-black text-emerald-600 dark:text-emerald-400">
                    {tasks.filter(t => t.completed).length}
                  </span>
                </div>
                <div className="p-4 bg-slate-50 dark:bg-[#0F172A] border border-slate-100 dark:border-slate-800 rounded-xl col-span-2 sm:col-span-1">
                  <span className="text-[10px] font-mono text-slate-400 dark:text-slate-355 block uppercase mb-1 font-bold">Productivity Index</span>
                  <span className="text-xl font-display font-black text-indigo-600 dark:text-indigo-400">
                    {currentUser.productivityScore}%
                  </span>
                </div>
              </div>
            </div>

            {/* Profile Update Credentials Form */}
            <div className="p-6 rounded-2xl bg-white dark:bg-[#1E293B] border border-slate-200/80 dark:border-slate-700/80 shadow-md transition-colors duration-200">
              <h3 className="font-display font-bold text-sm text-slate-850 dark:text-white mb-4 pb-3 border-b border-slate-100 dark:border-slate-700/80">Update Profile Details</h3>

              {settingsMessage && (
                <div className="mb-4 p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/40 text-xs text-emerald-700 dark:text-emerald-300 font-bold">
                  {settingsMessage}
                </div>
              )}

              <form onSubmit={handleUpdateProfile} className="space-y-4">
                <div>
                  <label className="block text-xs font-mono font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    User Full Name
                  </label>
                  <input
                    id="profile-name-input"
                    type="text"
                    value={profileNameInput}
                    onChange={(e) => setProfileNameInput(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#0F172A] border border-slate-200 dark:border-slate-700 text-sm text-slate-800 dark:text-white focus:outline-none focus:bg-white dark:focus:bg-[#0F172A] focus:border-indigo-500 transition-colors"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Email Address
                  </label>
                  <input
                    id="profile-email-input"
                    type="email"
                    value={profileEmailInput}
                    onChange={(e) => setProfileEmailInput(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#0F172A] border border-slate-200 dark:border-slate-700 text-sm text-slate-800 dark:text-white focus:outline-none focus:bg-white dark:focus:bg-[#0F172A] focus:border-indigo-500 transition-colors"
                    required
                  />
                </div>

                <div className="pt-2">
                  <button
                    id="profile-save-btn"
                    type="submit"
                    className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold cursor-pointer transition-colors shadow-sm"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Settings Tab Workspace */}
        {activeTab === "SETTINGS" && (
          <div id="settings-tab-panel" className="max-w-xl space-y-6 z-10">
            {/* Customization preferences */}
            <div className="p-6 rounded-2xl bg-white dark:bg-[#1E293B] border border-slate-200/80 dark:border-slate-700/80 shadow-md space-y-5">
              <h3 className="font-display font-bold text-sm text-slate-850 dark:text-white pb-3 border-b border-slate-100 dark:border-slate-700/80">Workspace Preferences</h3>

              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-100 block">☀️ Light Mode / 🌙 Dark Mode</span>
                  <span className="text-[10px] text-slate-400 dark:text-slate-300">Switch workspace theme to light or dark mode.</span>
                </div>
                <button
                  id="settings-theme-toggle"
                  onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                  className={`w-14 h-7 rounded-full p-1 transition-colors cursor-pointer relative flex items-center ${
                    theme === "dark" ? "bg-purple-600" : "bg-slate-200 dark:bg-slate-700"
                  }`}
                  aria-label="Toggle theme settings"
                >
                  <div className={`w-5 h-5 rounded-full bg-white shadow-sm flex items-center justify-center transition-transform duration-200 ${theme === "dark" ? "translate-x-7" : ""}`}>
                    {theme === "dark" ? "🌙" : "☀️"}
                  </div>
                </button>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-100 block">Push Smart Reminders</span>
                  <span className="text-[10px] text-slate-400 dark:text-slate-300">Allow AI triggers to post browser alert badges.</span>
                </div>
                <button
                  id="settings-notif-toggle"
                  onClick={() => setNotifSim(!notifSim)}
                  className={`w-11 h-6 rounded-full p-1 transition-colors cursor-pointer ${
                    notifSim ? "bg-indigo-600" : "bg-slate-200 dark:bg-slate-700"
                  }`}
                >
                  <div className={`w-4 h-4 rounded-full bg-white transition-transform ${notifSim ? "translate-x-5" : ""}`} />
                </button>
              </div>
            </div>

            {/* Destructive zone */}
            <div className="p-6 rounded-2xl bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/40">
              <h3 className="font-display font-bold text-xs text-rose-700 dark:text-rose-400 uppercase tracking-wider font-mono mb-2">Session Control</h3>
              <p className="text-[11px] text-rose-600 dark:text-rose-300 mb-4 font-medium">Logout safely and clear active browser cookies.</p>
              <button
                id="settings-logout-btn"
                onClick={handleLogout}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold cursor-pointer transition-colors shadow-sm"
              >
                Log Out Immediately
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Adding / Editing Task Dialog */}
      <AnimatePresence>
        {isTaskModalOpen && (
          <TaskModal
            task={editingTask}
            onClose={() => {
              setIsTaskModalOpen(false);
              setEditingTask(undefined);
            }}
            onSave={handleSaveTask}
          />
        )}
      </AnimatePresence>

      {/* Floating Quick Action Button */}
      {currentUser && (
        <motion.button
          whileHover={{ scale: 1.1, rotate: 90 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => {
            setEditingTask(undefined);
            setIsTaskModalOpen(true);
          }}
          className="fixed bottom-6 right-20 z-40 p-4 bg-gradient-to-r from-purple-600 to-indigo-600 dark:from-purple-500 dark:to-indigo-500 hover:from-purple-700 hover:to-indigo-700 text-white rounded-full shadow-lg shadow-purple-500/30 hover:shadow-purple-500/50 transition-all border border-purple-400/20 cursor-pointer group"
          title="Add New Task (Alt+N)"
        >
          <Plus className="h-6 w-6 text-white" />
          <span className="absolute right-16 bg-slate-950 text-white text-[10px] font-bold px-2.5 py-1.5 rounded-lg shadow-xl opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-150 border border-slate-800/80 whitespace-nowrap">
            Quick Add Task (Alt+N)
          </span>
        </motion.button>
      )}

      {/* Floating Success / Feedback Toasts */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className={`fixed bottom-6 right-6 z-50 p-4 rounded-xl shadow-xl flex items-center gap-3 border font-sans max-w-sm ${
              toastType === "success"
                ? "bg-emerald-50 border-emerald-100 text-emerald-800"
                : toastType === "error"
                ? "bg-rose-50 border-rose-100 text-rose-800"
                : "bg-indigo-50 border-indigo-100 text-indigo-800"
            }`}
          >
            {toastType === "success" ? (
              <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
            ) : toastType === "error" ? (
              <AlertTriangle className="h-5 w-5 text-rose-600 shrink-0" />
            ) : (
              <Sparkles className="h-5 w-5 text-indigo-600 shrink-0" />
            )}
            <div className="text-xs font-bold leading-tight pr-4">{toastMessage}</div>
            <button
              onClick={() => setToastMessage(null)}
              className="p-1 rounded bg-black/5 hover:bg-black/10 text-slate-400 hover:text-slate-600 font-bold text-[10px] uppercase font-mono cursor-pointer"
            >
              Dismiss
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
