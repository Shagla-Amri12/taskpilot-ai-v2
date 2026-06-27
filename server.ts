import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

const app = express();
const PORT = 3000;
const DB_FILE = path.join(process.cwd(), "database.json");

app.use(express.json());

// Initialize Database
function initDatabase() {
  if (!fs.existsSync(DB_FILE)) {
    const defaultDb = {
      users: [
        {
          id: "demo-user-id",
          email: "demo@example.com",
          password: "password123",
          fullName: "Alex Mercer",
          streak: 3,
          productivityScore: 82,
          completedCount: 14,
          joinedDate: new Date().toISOString()
        }
      ],
      tasks: [
        {
          id: "task-1",
          userId: "demo-user-id",
          title: "Complete Q2 Project Proposal",
          description: "Draft the slide deck and financial estimates for the Q2 roadmap presentation. Needs final review from stakeholders.",
          deadline: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split("T")[0], // Tomorrow
          estimatedTime: 4,
          difficulty: "Hard",
          availableHours: 5,
          category: "Work",
          urgency: "Critical",
          priority: "High",
          completed: false,
          riskScore: 65,
          riskAnalysis: "High risk of missing the deadline due to dependency on team feedback and large estimated effort relative to available time.",
          recoverySuggestions: [
            "Decline non-essential meetings today to secure 3 hours of uninterrupted focus.",
            "Use a 50/10 Pomodoro routine to maintain peak cognitive stamina.",
            "Share an early draft by 2 PM to get immediate stakeholder feedback."
          ],
          subtasks: [
            { id: "sub-1", text: "Draft executive summary slide", completed: true },
            { id: "sub-2", text: "Fill in financial projection tables", completed: false },
            { id: "sub-3", text: "Schedule review call with Sarah", completed: false }
          ],
          timerType: "50/10",
          createdAt: new Date().toISOString()
        },
        {
          id: "task-2",
          userId: "demo-user-id",
          title: "Submit Taxes and Expense Reports",
          description: "Upload all receipts from the last business trip and file tax deduction claims.",
          deadline: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], // 3 days away
          estimatedTime: 2,
          difficulty: "Medium",
          availableHours: 3,
          category: "Finance",
          urgency: "High",
          priority: "Medium",
          completed: false,
          riskScore: 20,
          riskAnalysis: "Low risk, but tedious. Failing to submit within 3 days might delay standard monthly processing.",
          recoverySuggestions: [
            "Group all digital invoices together before starting to prevent multi-tasking friction.",
            "Utilize a 25/5 Pomodoro rhythm to handle the repetitive entry work."
          ],
          subtasks: [
            { id: "sub-4", text: "Gather digital receipts from email inbox", completed: false },
            { id: "sub-5", text: "Categorize mileage and food expenses", completed: false }
          ],
          timerType: "25/5",
          createdAt: new Date().toISOString()
        }
      ],
      schedules: [],
      progress: [
        { id: "p-1", userId: "demo-user-id", date: "2026-06-24", completedCount: 2, totalCount: 3, score: 75 },
        { id: "p-2", userId: "demo-user-id", date: "2026-06-25", completedCount: 3, totalCount: 3, score: 100 },
        { id: "p-3", userId: "demo-user-id", date: "2026-06-26", completedCount: 4, totalCount: 5, score: 80 }
      ],
      reminders: [
        {
          id: "r-1",
          userId: "demo-user-id",
          type: "morning",
          text: "Rise and shine! Today you have 1 Critical task waiting. Start with the Q2 Project Proposal."
        },
        {
          id: "r-2",
          userId: "demo-user-id",
          type: "focus",
          text: "Ready to focus? Try starting a 50-minute blocks for 'Complete Q2 Project Proposal'."
        }
      ]
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(defaultDb, null, 2), "utf-8");
  }
}

initDatabase();

function readDb() {
  try {
    const data = fs.readFileSync(DB_FILE, "utf-8");
    return JSON.parse(data);
  } catch (err) {
    console.error("Error reading db.json, returning default empty state", err);
    return { users: [], tasks: [], schedules: [], progress: [], reminders: [] };
  }
}

function writeDb(data: any) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf-8");
}

// Lazy Initialize Gemini API Client
let aiClient: GoogleGenAI | null = null;
function getAIClient(): GoogleGenAI | null {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey && apiKey !== "MY_GEMINI_API_KEY") {
      aiClient = new GoogleGenAI({ apiKey });
    } else {
      console.warn("GEMINI_API_KEY is not configured or holds placeholder value. Running in fallback smart-rules mock mode.");
    }
  }
  return aiClient;
}

// --- API AUTHENTICATION ENDPOINTS ---

app.post("/api/auth/signup", (req, res) => {
  const { fullName, email, password } = req.body;
  if (!fullName || !email || !password) {
    return res.status(400).json({ error: "All fields are required" });
  }

  const db = readDb();
  const existingUser = db.users.find((u: any) => u.email.toLowerCase() === email.toLowerCase());
  if (existingUser) {
    return res.status(400).json({ error: "Email already registered" });
  }

  const newUser = {
    id: "user-" + Math.random().toString(36).substring(2, 9),
    email: email.toLowerCase(),
    password, // Storing simply for mock authentication
    fullName,
    streak: 0,
    productivityScore: 100,
    completedCount: 0,
    joinedDate: new Date().toISOString()
  };

  db.users.push(newUser);
  writeDb(db);

  res.status(201).json({
    message: "Signup successful",
    user: {
      id: newUser.id,
      email: newUser.email,
      fullName: newUser.fullName,
      streak: newUser.streak,
      productivityScore: newUser.productivityScore,
      completedCount: newUser.completedCount
    }
  });
});

app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }

  const db = readDb();
  const user = db.users.find(
    (u: any) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
  );

  if (!user) {
    return res.status(401).json({ error: "Invalid email or wrong password" });
  }

  res.json({
    message: "Login successful",
    user: {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      streak: user.streak,
      productivityScore: user.productivityScore,
      completedCount: user.completedCount
    }
  });
});

app.post("/api/auth/google", (req, res) => {
  const { email, fullName } = req.body;
  if (!email || !fullName) {
    return res.status(400).json({ error: "Google authentication payload missing" });
  }

  const db = readDb();
  let user = db.users.find((u: any) => u.email.toLowerCase() === email.toLowerCase());

  if (!user) {
    user = {
      id: "user-g-" + Math.random().toString(36).substring(2, 9),
      email: email.toLowerCase(),
      password: "google-oauth-password-dummy",
      fullName,
      streak: 0,
      productivityScore: 100,
      completedCount: 0,
      joinedDate: new Date().toISOString()
    };
    db.users.push(user);
    writeDb(db);
  }

  res.json({
    message: "Google Login successful",
    user: {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      streak: user.streak,
      productivityScore: user.productivityScore,
      completedCount: user.completedCount
    }
  });
});

app.post("/api/auth/forgot-password", (req, res) => {
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ error: "Email is required" });
  }
  // Standard mock reset flow
  res.json({ message: `Password reset link successfully sent to ${email}!` });
});

// --- USER PROFILE ENDPOINTS ---

app.put("/api/user/profile", (req, res) => {
  const { userId, fullName, email } = req.body;
  if (!userId) return res.status(400).json({ error: "User ID required" });

  const db = readDb();
  const userIndex = db.users.findIndex((u: any) => u.id === userId);
  if (userIndex === -1) return res.status(404).json({ error: "User not found" });

  if (fullName) db.users[userIndex].fullName = fullName;
  if (email) db.users[userIndex].email = email;

  writeDb(db);
  res.json({
    message: "Profile updated successfully",
    user: {
      id: db.users[userIndex].id,
      email: db.users[userIndex].email,
      fullName: db.users[userIndex].fullName,
      streak: db.users[userIndex].streak,
      productivityScore: db.users[userIndex].productivityScore,
      completedCount: db.users[userIndex].completedCount
    }
  });
});

// --- TASK MANAGEMENT ENDPOINTS ---

app.get("/api/tasks", (req, res) => {
  const { userId } = req.query;
  if (!userId) return res.status(400).json({ error: "User ID is required" });

  const db = readDb();
  const userTasks = db.tasks.filter((t: any) => t.userId === userId);
  res.json(userTasks);
});

app.post("/api/tasks", async (req, res) => {
  const {
    userId,
    title,
    description,
    deadline,
    estimatedTime,
    difficulty,
    availableHours,
    category
  } = req.body;

  if (!userId || !title || !deadline) {
    return res.status(400).json({ error: "User ID, title, and deadline are required" });
  }

  const db = readDb();

  // Basic Rule-Based Defaults in case AI is not configured
  let urgency = "Medium";
  let priority = "Medium";
  let riskScore = 30;
  let riskAnalysis = "Moderate task risk based on timing and difficulty.";
  let recoverySuggestions = [
    "Plan to work on this during your high-energy hours.",
    "Break this down into smaller subtasks."
  ];
  let subtasks = [
    { id: "sub-auto-1", text: "Initial planning & drafting", completed: false },
    { id: "sub-auto-2", text: "Main development phase", completed: false },
    { id: "sub-auto-3", text: "Final review and submission", completed: false }
  ];
  let timerType = estimatedTime > 3 ? "50/10" : "25/5";

  // Calculate Days Remaining
  const daysRemaining = Math.max(0, Math.ceil((new Date(deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24)));

  // Simple heuristic baseline
  if (daysRemaining <= 1) {
    urgency = "Critical";
    priority = "High";
    riskScore = difficulty === "Hard" ? 85 : 60;
  } else if (daysRemaining <= 3) {
    urgency = "High";
    priority = difficulty === "Hard" ? "High" : "Medium";
    riskScore = difficulty === "Hard" ? 55 : 35;
  } else {
    urgency = "Low";
    priority = "Low";
    riskScore = 15;
  }

  // --- GEMINI AI Call (If Available) ---
  const ai = getAIClient();
  if (ai) {
    try {
      const prompt = `Analyze this upcoming productivity task and provide structured insights in JSON format.
Task details:
- Title: "${title}"
- Description: "${description || 'None'}"
- Deadline: ${deadline} (Days remaining: ${daysRemaining})
- Estimated Time needed: ${estimatedTime} hours
- Difficulty level: ${difficulty}
- Available Hours in user's schedule today: ${availableHours} hours
- Category: ${category}

Return EXACTLY a JSON block matching this interface:
{
  "urgency": "Low" | "Medium" | "High" | "Critical",
  "priority": "Low" | "Medium" | "High" | "Critical",
  "riskScore": number (0 to 100 completion risk),
  "riskAnalysis": string (1-2 sentences explain deadline risk),
  "recoverySuggestions": string[] (2-3 concrete steps to ensure prompt completion),
  "subtasks": string[] (3-5 granular sequential subtask items to break this task down),
  "timerType": "25/5" | "50/10" (recommended Pomodoro style)
}
Ensure there is no extra markdown other than raw JSON.`;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: { responseMimeType: "application/json" }
      });

      const responseText = response.text || "";
      const result = JSON.parse(responseText);

      if (result.urgency) urgency = result.urgency;
      if (result.priority) priority = result.priority;
      if (typeof result.riskScore === "number") riskScore = result.riskScore;
      if (result.riskAnalysis) riskAnalysis = result.riskAnalysis;
      if (result.recoverySuggestions) recoverySuggestions = result.recoverySuggestions;
      if (result.subtasks && Array.isArray(result.subtasks)) {
        subtasks = result.subtasks.map((st: string, idx: number) => ({
          id: `sub-ai-${Date.now()}-${idx}`,
          text: st,
          completed: false
        }));
      }
      if (result.timerType) timerType = result.timerType;
    } catch (aiErr) {
      console.error("Gemini optimization error, using advanced rule heuristics instead:", aiErr);
    }
  }

  const newTask = {
    id: "task-" + Math.random().toString(36).substring(2, 9),
    userId,
    title,
    description: description || "",
    deadline,
    estimatedTime: Number(estimatedTime) || 1,
    difficulty: difficulty || "Medium",
    availableHours: Number(availableHours) || 2,
    category: category || "General",
    urgency,
    priority,
    completed: false,
    riskScore,
    riskAnalysis,
    recoverySuggestions,
    subtasks,
    timerType,
    createdAt: new Date().toISOString()
  };

  db.tasks.push(newTask);
  writeDb(db);

  res.status(201).json(newTask);
});

app.put("/api/tasks/:id", (req, res) => {
  const { id } = req.params;
  const { completed, subtasks, title, description, deadline, estimatedTime, difficulty, category } = req.body;

  const db = readDb();
  const taskIdx = db.tasks.findIndex((t: any) => t.id === id);
  if (taskIdx === -1) return res.status(404).json({ error: "Task not found" });

  const task = db.tasks[taskIdx];

  // If status is toggling to complete, manage streaks & scores
  if (completed !== undefined && completed !== task.completed) {
    task.completed = completed;

    // Manage user streak / scores
    const userIdx = db.users.findIndex((u: any) => u.id === task.userId);
    if (userIdx !== -1) {
      const user = db.users[userIdx];
      if (completed) {
        user.completedCount += 1;
        user.streak += 1;
        user.productivityScore = Math.min(100, user.productivityScore + 5);
      } else {
        user.completedCount = Math.max(0, user.completedCount - 1);
        user.streak = Math.max(0, user.streak - 1);
        user.productivityScore = Math.max(20, user.productivityScore - 3);
      }
    }
  }

  if (subtasks) task.subtasks = subtasks;
  if (title) task.title = title;
  if (description !== undefined) task.description = description;
  if (deadline) task.deadline = deadline;
  if (estimatedTime) task.estimatedTime = Number(estimatedTime);
  if (difficulty) task.difficulty = difficulty;
  if (category) task.category = category;

  db.tasks[taskIdx] = task;
  writeDb(db);

  res.json(task);
});

app.delete("/api/tasks/:id", (req, res) => {
  const { id } = req.params;
  const db = readDb();
  const initialLength = db.tasks.length;
  db.tasks = db.tasks.filter((t: any) => t.id !== id);

  if (db.tasks.length === initialLength) {
    return res.status(404).json({ error: "Task not found" });
  }

  writeDb(db);
  res.json({ message: "Task deleted successfully" });
});

// --- AI GENERATED SCHEDULE ENDPOINTS ---

app.post("/api/ai/generate-schedule", async (req, res) => {
  const { userId, type } = req.body; // type: 'daily' | 'weekly'
  if (!userId) return res.status(400).json({ error: "User ID is required" });

  const db = readDb();
  const userTasks = db.tasks.filter((t: any) => t.userId === userId && !t.completed);

  if (userTasks.length === 0) {
    return res.json({
      planText: "No active pending tasks! Add some tasks to generate a dynamic schedule.",
      items: []
    });
  }

  let planText = `Here is your optimized ${type} schedule plan to crush your upcoming deadlines. Follow these blocks sequentially.`;
  let items: any[] = [];

  // Generate logical items
  userTasks.forEach((t: any, idx: number) => {
    const hours = t.estimatedTime || 1;
    const startHour = 9 + idx * 2; // block starts at 9am, 11am, etc.
    const timeStr = `${startHour > 12 ? startHour - 12 : startHour}:00 ${startHour >= 12 ? 'PM' : 'AM'}`;
    items.push({
      time: timeStr,
      taskTitle: t.title,
      duration: `${hours} hr${hours > 1 ? 's' : ''}`
    });
  });

  const ai = getAIClient();
  if (ai) {
    try {
      const taskListString = userTasks
        .map((t: any) => `- ${t.title} (Est: ${t.estimatedTime}h, Deadline: ${t.deadline}, Urgency: ${t.urgency})`)
        .join("\n");

      const prompt = `You are the dynamic AI scheduler for 'TaskPilot AI'.
Generate a hyper-focused ${type} time-blocked schedule for a user with these active pending tasks:
${taskListString}

Provide a short motivating intro, a formatted schedule matching the format below, and 3 deadline survival tips.
Return structured JSON format:
{
  "planText": "A custom motivational markdown summary of the plan, tips and survival rules.",
  "items": [
    { "time": "9:00 AM", "taskTitle": "Task Name", "duration": "2 hours" },
    ...
  ]
}
Ensure there is no extra markdown formatting except the JSON payload.`;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: { responseMimeType: "application/json" }
      });

      const responseText = response.text || "";
      const result = JSON.parse(responseText);
      if (result.planText) planText = result.planText;
      if (result.items) items = result.items;
    } catch (err) {
      console.error("Error generating AI schedule, using backup schedule:", err);
    }
  }

  // Save schedule
  const newSchedule = {
    id: "sched-" + Date.now(),
    userId,
    type,
    planText,
    items,
    createdAt: new Date().toISOString()
  };

  db.schedules = db.schedules.filter((s: any) => !(s.userId === userId && s.type === type));
  db.schedules.push(newSchedule);
  writeDb(db);

  res.json(newSchedule);
});

// --- AI COACH AND RECOMMENDATIONS ENDPOINTS ---

app.post("/api/ai/coach", async (req, res) => {
  const { userId, userMessage } = req.body;
  if (!userId) return res.status(400).json({ error: "User ID is required" });

  const db = readDb();
  const user = db.users.find((u: any) => u.id === userId);
  const userTasks = db.tasks.filter((t: any) => t.userId === userId);
  const pendingTasks = userTasks.filter((t: any) => !t.completed);

  let motivation = "You have the power to conquer any deadline. Take things one block at a time, use the Focus Timer, and minimize distractions.";
  let recommendations = [
    "Identify your single most critical task and spend the next 25 minutes strictly on it.",
    "Declutter your workspace to remove visual triggers of procrastination.",
    "A 10-minute walk after long study sprints restores executive cognitive functions."
  ];
  let dailyActions = [
    "Tackle the highest-urgency task first thing this morning.",
    "Set your phone on 'Do Not Disturb' for deep-work sessions.",
    "Check off completed subtasks to release motivating dopamine hits."
  ];

  const ai = getAIClient();
  if (ai) {
    try {
      const taskContext = pendingTasks
        .map((t: any) => `- ${t.title} (Deadline: ${t.deadline}, Urgency: ${t.urgency}, Difficulty: ${t.difficulty})`)
        .join("\n");

      const prompt = `You are the highly active and empowering AI Productivity Coach for 'TaskPilot AI'.
User Profile:
- Full Name: ${user?.fullName || "Productive User"}
- Completion rate: ${user?.completedCount || 0} tasks completed.
- Current streak: ${user?.streak || 0} days
- Productivity Score: ${user?.productivityScore || 80}/100

Current pending tasks:
${taskContext}

User says: "${userMessage || 'I feel overwhelmed and have too many things to do last minute.'}"

Provide a custom tailored response with motivational coaching, 3 tailored quick recommendations, and the top 3 absolute actions to take immediately.
Return structured JSON format:
{
  "motivation": "Warm, professional, energizing 3-4 sentence message directly addressing their prompt and tasks.",
  "recommendations": [
    "Specific tip 1",
    "Specific tip 2",
    "Specific tip 3"
  ],
  "dailyActions": [
    "Action 1",
    "Action 2",
    "Action 3"
  ]
}
Ensure there is no extra markdown formatting, only raw JSON.`;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: { responseMimeType: "application/json" }
      });

      const responseText = response.text || "";
      const result = JSON.parse(responseText);
      if (result.motivation) motivation = result.motivation;
      if (result.recommendations) recommendations = result.recommendations;
      if (result.dailyActions) dailyActions = result.dailyActions;
    } catch (err) {
      console.error("Error calling AI Coach, using heuristics:", err);
    }
  }

  res.json({
    motivation,
    recommendations,
    dailyActions
  });
});

// --- DASHBOARD SUMMARY API ---

app.get("/api/dashboard", (req, res) => {
  const { userId } = req.query;
  if (!userId) return res.status(400).json({ error: "User ID is required" });

  const db = readDb();
  const user = db.users.find((u: any) => u.id === userId);
  if (!user) return res.status(404).json({ error: "User not found" });

  const userTasks = db.tasks.filter((t: any) => t.userId === userId);
  const pendingTasks = userTasks.filter((t: any) => !t.completed);
  const completedTasks = userTasks.filter((t: any) => t.completed);

  // Sorting upcoming deadlines
  const upcomingDeadlines = [...pendingTasks]
    .sort((a: any, b: any) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime())
    .slice(0, 3);

  // Today's progress stats
  const totalCount = userTasks.length;
  const completedCount = completedTasks.length;
  const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  // Active AI schedule
  const activeSchedule = db.schedules.find((s: any) => s.userId === userId && s.type === "daily");

  // Filter smart reminders
  const reminders = [
    {
      id: "rem-1",
      type: "morning",
      text: pendingTasks.some((t: any) => t.urgency === "Critical" || t.urgency === "High")
        ? "🚨 TaskPilot Alert: You have critical deadlines looming! Tackle your high-risk tasks first."
        : "🌅 Morning Coach: Your plate looks balanced today. Keep steady momentum with short sprints."
    },
    {
      id: "rem-2",
      type: "focus",
      text: "⏱️ Focus Tip: Use a 50-minute blocks with 10-minute pauses to retain maximum energy throughout the day."
    },
    {
      id: "rem-3",
      type: "deadline",
      text: upcomingDeadlines.length > 0
        ? `⚠️ Upcoming Deadline: '${upcomingDeadlines[0].title}' is due very soon (${upcomingDeadlines[0].deadline}). Optimize now!`
        : "🎉 Clean Slate: No urgent deadlines for the next 24 hours. Excellent planning!"
    }
  ];

  res.json({
    user: {
      fullName: user.fullName,
      email: user.email,
      streak: user.streak,
      productivityScore: user.productivityScore,
      completedCount: user.completedCount
    },
    todayProgress: {
      total: totalCount,
      completed: completedCount,
      percentage: progressPercent
    },
    upcomingDeadlines,
    reminders,
    activeSchedule: activeSchedule || null
  });
});

// --- PROGRESS SCREEN ANALYTICS ENDPOINT ---

app.get("/api/progress/analytics", (req, res) => {
  const { userId } = req.query;
  if (!userId) return res.status(400).json({ error: "User ID required" });

  const db = readDb();
  const userTasks = db.tasks.filter((t: any) => t.userId === userId);
  const userProgress = db.progress.filter((p: any) => p.userId === userId);

  // Calculate stats
  const total = userTasks.length;
  const completed = userTasks.filter((t: any) => t.completed).length;
  const pending = total - completed;

  // Compile weekly analytics data
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const formattedProgress = days.map((day, idx) => {
    // Look up historical records or return nice defaults based on actual progress
    const matchingLog = userProgress[idx];
    return {
      name: day,
      Completed: matchingLog ? matchingLog.completedCount : Math.min(completed, idx + 1),
      Total: matchingLog ? matchingLog.totalCount : Math.max(total, idx + 2),
      Efficiency: matchingLog ? matchingLog.score : 60 + (idx * 5)
    };
  });

  res.json({
    total,
    completed,
    pending,
    weeklyAnalytics: formattedProgress
  });
});

// --- FRONTEND VITE INTEGRATION MIDDLEWARE ---

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
