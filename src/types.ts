export interface User {
  id: string;
  email: string;
  fullName: string;
  streak: number;
  productivityScore: number;
  completedCount: number;
}

export interface Subtask {
  id: string;
  text: string;
  completed: boolean;
}

export interface Task {
  id: string;
  userId: string;
  title: string;
  description: string;
  deadline: string;
  estimatedTime: number;
  difficulty: "Easy" | "Medium" | "Hard";
  availableHours: number;
  category: string;
  urgency: "Low" | "Medium" | "High" | "Critical";
  priority: "Low" | "Medium" | "High" | "Critical";
  completed: boolean;
  riskScore: number;
  riskAnalysis: string;
  recoverySuggestions: string[];
  subtasks: Subtask[];
  timerType: "25/5" | "50/10";
  createdAt: string;
}

export interface ScheduleItem {
  time: string;
  taskTitle: string;
  duration: string;
}

export interface Schedule {
  id: string;
  userId: string;
  type: "daily" | "weekly";
  planText: string;
  items: ScheduleItem[];
  createdAt: string;
}

export interface Reminder {
  id: string;
  type: "morning" | "focus" | "deadline";
  text: string;
}

export interface DashboardData {
  user: User;
  todayProgress: {
    total: number;
    completed: number;
    percentage: number;
  };
  upcomingDeadlines: Task[];
  reminders: Reminder[];
  activeSchedule: Schedule | null;
}

export interface AnalyticsData {
  total: number;
  completed: number;
  pending: number;
  weeklyAnalytics: {
    name: string;
    Completed: number;
    Total: number;
    Efficiency: number;
  }[];
}

export type AuthScreen = "SPLASH" | "LOGIN" | "SIGNUP" | "FORGOT_PASSWORD";
export type DashboardTab = "DASHBOARD" | "ADD_TASK" | "TASKS" | "SCHEDULE" | "COACH" | "PROGRESS" | "PROFILE" | "SETTINGS";
