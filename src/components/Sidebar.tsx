import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  LayoutDashboard,
  CheckSquare,
  CalendarDays,
  Sparkles,
  TrendingUp,
  Settings as SettingsIcon,
  LogOut,
  Zap,
  PlusCircle,
  User,
  X,
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import { DashboardTab, User as UserType } from "../types";

interface SidebarProps {
  activeTab: DashboardTab;
  setActiveTab: (tab: DashboardTab) => void;
  user: UserType;
  onLogout: () => void;
  isOpenMobile?: boolean;
  onCloseMobile?: () => void;
  theme: "light" | "dark";
  setTheme: (theme: "light" | "dark") => void;
}

export default function Sidebar({
  activeTab,
  setActiveTab,
  user,
  onLogout,
  isOpenMobile = false,
  onCloseMobile,
  theme,
  setTheme
}: SidebarProps) {
  const [isCollapsed, setIsCollapsed] = useState<boolean>(() => {
    return localStorage.getItem("taskpilot_sidebar_collapsed") === "true";
  });

  const toggleCollapse = () => {
    const next = !isCollapsed;
    setIsCollapsed(next);
    localStorage.setItem("taskpilot_sidebar_collapsed", String(next));
  };

  const menuItems = [
    { id: "DASHBOARD" as DashboardTab, label: "Dashboard", icon: LayoutDashboard },
    { id: "ADD_TASK" as DashboardTab, label: "Add Task", icon: PlusCircle },
    { id: "TASKS" as DashboardTab, label: "Task Manager", icon: CheckSquare },
    { id: "SCHEDULE" as DashboardTab, label: "AI Schedules", icon: CalendarDays },
    { id: "COACH" as DashboardTab, label: "AI Coach Chat", icon: Sparkles },
    { id: "PROGRESS" as DashboardTab, label: "Progress Logs", icon: TrendingUp },
    { id: "PROFILE" as DashboardTab, label: "Profile", icon: User },
    { id: "SETTINGS" as DashboardTab, label: "Settings", icon: SettingsIcon }
  ];

  return (
    <>
      {/* Desktop Sidebar (Permanent, Collapsible) */}
      <motion.aside
        animate={{ width: isCollapsed ? 80 : 256 }}
        transition={{ type: "spring", damping: 20, stiffness: 150 }}
        className="hidden lg:flex bg-indigo-950 dark:bg-[#111827] border-r border-indigo-900/60 dark:border-slate-800/80 flex-col justify-between h-screen shrink-0 font-sans overflow-hidden relative"
      >
        {/* Brand Logo & Collapse Controller */}
        <div className={`p-6 border-b border-indigo-900/40 dark:border-slate-850 flex items-center justify-between gap-2.5 ${isCollapsed ? "flex-col px-4 py-6" : ""}`}>
          <div className="flex items-center gap-2.5 min-w-0">
            <motion.div
              whileHover={{ scale: 1.15, rotate: 15 }}
              whileTap={{ scale: 0.95 }}
              className="p-1.5 bg-purple-500 rounded-xl flex items-center justify-center shadow-lg shadow-purple-500/20 cursor-pointer shrink-0"
            >
              <Zap className="h-5 w-5 text-white animate-pulse" />
            </motion.div>
            {!isCollapsed && (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="flex flex-col min-w-0"
              >
                <span className="font-display font-extrabold text-sm tracking-wider text-white leading-none uppercase italic truncate">
                  TaskPilot
                </span>
                <span className="text-[10px] text-purple-300 font-mono mt-0.5 tracking-widest font-bold truncate">
                  AI COMPANION
                </span>
              </motion.div>
            )}
          </div>
          
          <button
            onClick={toggleCollapse}
            className={`p-1.5 rounded-lg bg-indigo-900/40 text-indigo-300 hover:text-white hover:bg-indigo-900/80 transition-all cursor-pointer shrink-0 ${isCollapsed ? "mt-4" : ""}`}
            title={isCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
          >
            {isCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>

        {/* Menu Options */}
        <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                id={`sidebar-tab-${item.id.toLowerCase()}`}
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center rounded-xl text-sm font-semibold transition-all relative group cursor-pointer ${
                  isCollapsed ? "justify-center p-3" : "gap-3 px-4 py-3"
                } ${
                  isActive
                    ? "text-white"
                    : "text-indigo-200/80 hover:text-white hover:bg-white/5"
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="active-nav-indicator"
                    className="absolute inset-0 bg-white/10 rounded-xl border-l-2 border-purple-400"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
                <Icon className={`h-4.5 w-4.5 z-10 ${isActive ? "text-purple-300" : "text-indigo-300 group-hover:text-indigo-100"}`} />
                {!isCollapsed && <span className="z-10 truncate">{item.label}</span>}
                
                {/* Collapsed Tooltip */}
                {isCollapsed && (
                  <div className="absolute left-16 bg-slate-950 text-white text-[10px] font-bold px-2.5 py-1.5 rounded-lg shadow-xl opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-150 z-50 whitespace-nowrap border border-slate-800">
                    {item.label}
                  </div>
                )}
              </button>
            );
          })}
        </nav>

        {/* User Status Profile */}
        <div className="p-4 border-t border-indigo-900/40 dark:border-slate-800 bg-indigo-950/80 dark:bg-[#111827] flex flex-col gap-4">
          {/* Theme Switch Segmented Control */}
          {isCollapsed ? (
            <button
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="w-10 h-10 rounded-xl bg-indigo-900/40 hover:bg-indigo-900/60 hover:text-white flex items-center justify-center text-sm transition-all border border-indigo-850 cursor-pointer mx-auto relative group shrink-0 text-indigo-300"
            >
              <span>{theme === "dark" ? "🌙" : "☀️"}</span>
              <div className="absolute left-16 bg-slate-950 text-white text-[10px] font-bold px-2.5 py-1.5 rounded-lg shadow-xl opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-150 z-50 whitespace-nowrap border border-slate-800">
                Theme: {theme === "dark" ? "Dark Mode" : "Light Mode"}
              </div>
            </button>
          ) : (
            <div className="p-1 bg-indigo-900/40 dark:bg-[#0d121f] rounded-xl border border-indigo-850 dark:border-slate-850/80 grid grid-cols-2 gap-1">
              <button
                id="sidebar-theme-light"
                onClick={() => setTheme("light")}
                className={`flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-semibold tracking-wide transition-all cursor-pointer ${
                  theme === "light"
                    ? "bg-purple-600 text-white shadow-sm shadow-purple-500/25"
                    : "text-indigo-300 hover:text-white hover:bg-white/5"
                }`}
              >
                <span>☀️</span> Light
              </button>
              <button
                id="sidebar-theme-dark"
                onClick={() => setTheme("dark")}
                className={`flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-semibold tracking-wide transition-all cursor-pointer ${
                  theme === "dark"
                    ? "bg-purple-600 text-white shadow-sm shadow-purple-500/25"
                    : "text-indigo-300 hover:text-white hover:bg-white/5"
                }`}
              >
                <span>🌙</span> Dark
              </button>
            </div>
          )}

          <div>
            {isCollapsed ? (
              <div className="flex flex-col items-center gap-3">
                <div
                  className="w-9 h-9 rounded-xl bg-purple-500 shadow-md shadow-purple-500/20 flex items-center justify-center font-display font-bold text-xs text-white relative group cursor-default shrink-0"
                >
                  {user.fullName ? user.fullName.split(" ").map(n => n[0]).join("").toUpperCase() : "U"}
                  
                  <div className="absolute left-16 bg-slate-950 text-white text-[10px] px-3 py-2 rounded-lg shadow-xl opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-150 z-50 whitespace-nowrap border border-slate-800 flex flex-col gap-0.5">
                    <span className="font-bold text-white">{user.fullName}</span>
                    <span className="text-[9px] font-mono text-slate-400">{user.email}</span>
                  </div>
                </div>

                <button
                  id="logout-btn-collapsed"
                  onClick={onLogout}
                  className="p-2.5 bg-indigo-900/50 hover:bg-rose-950/40 text-indigo-200/80 hover:text-rose-200 rounded-xl transition-colors border border-indigo-800/40 cursor-pointer relative group shrink-0"
                >
                  <LogOut className="h-4 w-4" />
                  <div className="absolute left-16 bg-slate-950 text-white text-[10px] font-bold px-2.5 py-1.5 rounded-lg shadow-xl opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-150 z-50 whitespace-nowrap border border-slate-800">
                    Log Out Session
                  </div>
                </button>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-3 mb-3 px-2">
                  <div className="w-9 h-9 rounded-xl bg-purple-500 shadow-md shadow-purple-500/20 flex items-center justify-center font-display font-bold text-xs text-white shrink-0">
                    {user.fullName ? user.fullName.split(" ").map(n => n[0]).join("").toUpperCase() : "U"}
                  </div>
                  <div className="flex-1 overflow-hidden">
                    <h4 className="text-xs font-bold text-white truncate">{user.fullName || "Loading..."}</h4>
                    <span className="text-[10px] text-indigo-300/60 font-mono block truncate">{user.email || ""}</span>
                  </div>
                </div>

                <button
                  id="logout-btn"
                  onClick={onLogout}
                  className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-indigo-900/50 hover:bg-rose-950/40 text-indigo-200/80 hover:text-rose-200 rounded-lg text-xs font-mono transition-colors border border-indigo-800/40 cursor-pointer font-semibold"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Log Out Session
                </button>
              </>
            )}
          </div>
        </div>
      </motion.aside>

      {/* Mobile Sidebar (Slide-out Overlay) */}
      <AnimatePresence>
        {isOpenMobile && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onCloseMobile}
              className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 lg:hidden"
            />

            {/* Panel */}
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed top-0 bottom-0 left-0 w-64 bg-indigo-950 dark:bg-[#111827] z-50 flex flex-col justify-between h-screen shrink-0 font-sans shadow-2xl lg:hidden"
            >
              <div>
                {/* Brand Logo & Close Button */}
                <div className="p-6 border-b border-indigo-900/40 dark:border-slate-800 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="p-1.5 bg-purple-500 rounded-xl flex items-center justify-center shadow-lg shadow-purple-500/20">
                      <Zap className="h-5 w-5 text-white" />
                    </div>
                    <div className="flex flex-col">
                      <span className="font-display font-extrabold text-sm tracking-wider text-white leading-none uppercase italic">
                        TaskPilot
                      </span>
                      <span className="text-[10px] text-purple-300 font-mono mt-0.5 tracking-widest font-bold">
                        AI COMPANION
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={onCloseMobile}
                    className="p-1.5 rounded-lg bg-indigo-900/40 text-indigo-300 hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {/* Menu Options */}
                <nav className="px-4 py-6 space-y-1.5">
                  {menuItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeTab === item.id;
                    return (
                      <button
                        id={`sidebar-tab-mobile-${item.id.toLowerCase()}`}
                        key={item.id}
                        onClick={() => {
                          setActiveTab(item.id);
                          if (onCloseMobile) onCloseMobile();
                        }}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all relative group cursor-pointer ${
                          isActive
                            ? "text-white"
                            : "text-indigo-200/80 hover:text-white hover:bg-white/5"
                        }`}
                      >
                        {isActive && (
                          <div className="absolute inset-0 bg-white/10 rounded-xl border-l-2 border-purple-400" />
                        )}
                        <Icon className={`h-4.5 w-4.5 z-10 ${isActive ? "text-purple-300" : "text-indigo-300 group-hover:text-indigo-100"}`} />
                        <span className="z-10">{item.label}</span>
                      </button>
                    );
                  })}
                </nav>
              </div>

              {/* User Status Profile */}
              <div className="p-4 border-t border-indigo-900/40 dark:border-slate-800 bg-indigo-950/80 dark:bg-[#111827] flex flex-col gap-4">
                {/* Theme Switch Segmented Control */}
                <div className="p-1 bg-indigo-900/40 dark:bg-[#0d121f] rounded-xl border border-indigo-850 dark:border-slate-850/80 grid grid-cols-2 gap-1">
                  <button
                    id="sidebar-theme-light-mobile"
                    onClick={() => setTheme("light")}
                    className={`flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-semibold tracking-wide transition-all cursor-pointer ${
                      theme === "light"
                        ? "bg-purple-600 text-white shadow-sm shadow-purple-500/25"
                        : "text-indigo-300 hover:text-white hover:bg-white/5"
                    }`}
                  >
                    <span>☀️</span> Light
                  </button>
                  <button
                    id="sidebar-theme-dark-mobile"
                    onClick={() => setTheme("dark")}
                    className={`flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-semibold tracking-wide transition-all cursor-pointer ${
                      theme === "dark"
                        ? "bg-purple-600 text-white shadow-sm shadow-purple-500/25"
                        : "text-indigo-300 hover:text-white hover:bg-white/5"
                    }`}
                  >
                    <span>🌙</span> Dark
                  </button>
                </div>

                <div>
                  <div className="flex items-center gap-3 mb-3 px-2">
                    <div className="w-9 h-9 rounded-xl bg-purple-500 shadow-md shadow-purple-500/20 flex items-center justify-center font-display font-bold text-xs text-white">
                      {user.fullName ? user.fullName.split(" ").map(n => n[0]).join("") : "U"}
                    </div>
                    <div className="flex-1 overflow-hidden">
                      <h4 className="text-xs font-bold text-white truncate">{user.fullName || "Loading..."}</h4>
                      <span className="text-[10px] text-indigo-300/60 font-mono block truncate">{user.email || ""}</span>
                    </div>
                  </div>

                  <button
                    id="logout-btn-mobile"
                    onClick={() => {
                      onLogout();
                      if (onCloseMobile) onCloseMobile();
                    }}
                    className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-indigo-900/50 hover:bg-rose-950/40 text-indigo-200/80 hover:text-rose-200 rounded-lg text-xs font-mono transition-colors border border-indigo-800/40 cursor-pointer font-semibold"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Log Out Session
                  </button>
                </div>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
