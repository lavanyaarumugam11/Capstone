// Mock data for the Smart Personal Life Assistant

export interface Task {
  id: string;
  title: string;
  description: string;
  dueDate: string;
  category: "bill" | "reminder" | "shopping" | "health" | "general";
  status: "pending" | "completed" | "overdue";
  priority: "low" | "medium" | "high";
}

export interface Document {
  id: string;
  name: string;
  type: string;
  size: string;
  uploadedAt: string;
  category: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  agent?: AgentType;
  actions?: ChatAction[];
}

export interface ChatAction {
  label: string;
  icon: string;
  type: "navigate" | "action" | "complete_task";
  target?: string;
}

export type AgentType = "router" | "knowledge" | "finance" | "planner" | "health";

export const AGENT_INFO: Record<AgentType, { label: string; color: string; description: string; gradient: string }> = {
  router: { label: "Router", color: "bg-violet-500/15 text-violet-600", description: "Intent classification", gradient: "from-violet-500 to-purple-600" },
  knowledge: { label: "Knowledge", color: "bg-blue-500/15 text-blue-600", description: "RAG queries", gradient: "from-blue-500 to-cyan-500" },
  finance: { label: "Finance", color: "bg-emerald-500/15 text-emerald-600", description: "Bills & expenses", gradient: "from-emerald-500 to-teal-500" },
  planner: { label: "Planner", color: "bg-amber-500/15 text-amber-600", description: "Tasks & reminders", gradient: "from-amber-500 to-orange-500" },
  health: { label: "Health", color: "bg-rose-500/15 text-rose-600", description: "Health queries", gradient: "from-rose-500 to-pink-500" },
};

export const MOCK_TASKS: Task[] = [
  { id: "1", title: "Pay electricity bill", description: "Monthly electricity bill payment - $85.50", dueDate: "2026-04-15", category: "bill", status: "pending", priority: "high" },
  { id: "2", title: "Pay rent", description: "Monthly apartment rent", dueDate: "2026-04-05", category: "bill", status: "overdue", priority: "high" },
  { id: "3", title: "Buy groceries", description: "Weekly grocery shopping - milk, eggs, bread, vegetables", dueDate: "2026-04-12", category: "shopping", status: "pending", priority: "medium" },
  { id: "4", title: "Annual health checkup", description: "Schedule annual physical examination", dueDate: "2026-04-20", category: "health", status: "pending", priority: "medium" },
  { id: "5", title: "Renew car insurance", description: "Car insurance policy renewal", dueDate: "2026-04-30", category: "bill", status: "pending", priority: "high" },
  { id: "6", title: "Dentist appointment", description: "Regular dental cleaning", dueDate: "2026-04-18", category: "health", status: "pending", priority: "low" },
];

export const MOCK_DOCUMENTS: Document[] = [
  { id: "1", name: "Lease_Agreement_2026.pdf", type: "PDF", size: "2.4 MB", uploadedAt: "2026-03-15", category: "Housing" },
  { id: "2", name: "Tax_Return_2025.pdf", type: "PDF", size: "1.8 MB", uploadedAt: "2026-02-28", category: "Finance" },
  { id: "3", name: "Health_Insurance_Policy.pdf", type: "PDF", size: "3.1 MB", uploadedAt: "2026-01-10", category: "Health" },
  { id: "4", name: "Car_Insurance_Certificate.pdf", type: "PDF", size: "0.9 MB", uploadedAt: "2026-03-01", category: "Insurance" },
  { id: "5", name: "Monthly_Budget_March.txt", type: "TXT", size: "45 KB", uploadedAt: "2026-03-31", category: "Finance" },
];

// Smart intent classification
export function classifyIntent(query: string): AgentType {
  const q = query.toLowerCase();
  if (q.includes("bill") || q.includes("pay") || q.includes("expense") || q.includes("cost") || q.includes("budget") || q.includes("rent") || q.includes("insurance") || q.includes("money") || q.includes("spend") || q.includes("financial")) return "finance";
  if (q.includes("remind") || q.includes("task") || q.includes("schedule") || q.includes("plan") || q.includes("todo") || q.includes("appointment") || q.includes("upcoming") || q.includes("create") || q.includes("add") || q.includes("set")) return "planner";
  if (q.includes("health") || q.includes("doctor") || q.includes("medical") || q.includes("exercise") || q.includes("diet") || q.includes("symptom") || q.includes("dental") || q.includes("checkup") || q.includes("wellness")) return "health";
  if (q.includes("document") || q.includes("file") || q.includes("upload") || q.includes("search") || q.includes("find") || q.includes("lease") || q.includes("policy") || q.includes("tax")) return "knowledge";
  // More general intents
  if (q.includes("what") || q.includes("how") || q.includes("explain") || q.includes("tell") || q.includes("help")) return "knowledge";
  if (q.includes("when") || q.includes("due") || q.includes("date")) return "finance";
  return "knowledge";
}

// Precise keyword-matching responses that reference actual app data
function getSmartResponse(query: string, agent: AgentType): { content: string; actions?: ChatAction[] } {
  const q = query.toLowerCase();

  // === FINANCE AGENT — precise bill/expense responses ===
  if (agent === "finance") {
    if (q.includes("electricity")) {
      return {
        content: "⚡ **Electricity Bill Details**\n\nYour electricity bill of **$85.50** is due on **April 15, 2026**.\n\n📊 Status: 🟡 Pending\n📅 Days remaining: 5 days\n💡 Priority: High\n\nWould you like me to set a reminder 2 days before?",
        actions: [
          { label: "Set Reminder", icon: "🔔", type: "action" },
          { label: "View All Bills", icon: "📋", type: "navigate", target: "/tasks" },
        ],
      };
    }
    if (q.includes("rent")) {
      return {
        content: "🏠 **Rent Payment Alert**\n\nYour rent payment is **OVERDUE**!\n\n💰 Amount: Based on your Lease Agreement\n📅 Was due: **April 5, 2026**\n🔴 Status: Overdue\n\n⚠️ According to your uploaded **Lease_Agreement_2026.pdf**, late fees may apply after the 5th of each month.\n\nI strongly recommend paying this immediately.",
        actions: [
          { label: "Mark as Paid", icon: "✅", type: "action" },
          { label: "View Lease", icon: "📄", type: "navigate", target: "/documents" },
        ],
      };
    }
    if (q.includes("insurance")) {
      return {
        content: "🚗 **Car Insurance Renewal**\n\nYour **Car_Insurance_Certificate.pdf** shows:\n\n• Renewal due: **April 30, 2026**\n• Status: 🟡 Pending\n• Priority: High\n\nYou also have a **Health_Insurance_Policy.pdf** on file covering annual checkups, dental (2x/year), and vision.\n\nWant me to remind you before the car insurance deadline?",
        actions: [
          { label: "View Documents", icon: "📁", type: "navigate", target: "/documents" },
          { label: "Set Reminder", icon: "🔔", type: "action" },
        ],
      };
    }
    // General finance
    return {
      content: "💰 **Your Financial Overview**\n\n| Bill | Amount | Due Date | Status |\n|------|--------|----------|--------|\n| Electricity | $85.50 | Apr 15 | 🟡 Pending |\n| Rent | — | Apr 5 | 🔴 Overdue |\n| Car Insurance | — | Apr 30 | 🟡 Pending |\n\n📊 Based on **Monthly_Budget_March.txt**, your total spending last month was approximately **$4,100** — $200 under budget!\n\n⚠️ **Action needed**: Your rent is overdue.",
      actions: [
        { label: "Go to Tasks", icon: "📋", type: "navigate", target: "/tasks" },
        { label: "View Budget Doc", icon: "📄", type: "navigate", target: "/documents" },
      ],
    };
  }

  // === PLANNER AGENT — precise task/reminder responses ===
  if (agent === "planner") {
    if (q.includes("remind") && q.includes("rent")) {
      return {
        content: "✅ **Reminder Created!**\n\n📌 **Task**: Pay rent\n📅 **Due**: 5th of every month\n⏰ **Alert**: 2 days before (3rd)\n🔄 **Recurrence**: Monthly\n🔴 **Priority**: High\n\nI've also noticed your rent for this month is already **overdue** (was due April 5). You can mark it as paid from the Tasks page.",
        actions: [
          { label: "View Tasks", icon: "📋", type: "navigate", target: "/tasks" },
          { label: "Mark Rent Paid", icon: "✅", type: "action" },
        ],
      };
    }
    if (q.includes("upcoming") || q.includes("task") || q.includes("todo")) {
      return {
        content: "📋 **Your Upcoming Tasks**\n\nHere are your current tasks sorted by urgency:\n\n1. 🔴 **Pay rent** — Overdue! (was due Apr 5)\n2. 🟡 **Buy groceries** — Apr 12 (2 days)\n3. 🟡 **Pay electricity bill** — Apr 15 (5 days)\n4. 🟢 **Dentist appointment** — Apr 18 (8 days)\n5. 🟢 **Annual health checkup** — Apr 20 (10 days)\n6. 🟡 **Renew car insurance** — Apr 30 (20 days)\n\nTotal: **6 tasks** (1 overdue, 5 pending)",
        actions: [
          { label: "Manage Tasks", icon: "✏️", type: "navigate", target: "/tasks" },
          { label: "Add New Task", icon: "➕", type: "navigate", target: "/tasks" },
        ],
      };
    }
    if (q.includes("create") || q.includes("add") || q.includes("set") || q.includes("new")) {
      return {
        content: "✅ **Got it!** I've noted your request.\n\nYou can create and manage tasks with full details from the **Tasks** page — including:\n• 📝 Title & description\n• 📅 Due dates\n• 🏷️ Categories (bill, reminder, shopping, health)\n• 🎯 Priority levels\n\nHead to Tasks to add your new item!",
        actions: [
          { label: "Go to Tasks", icon: "➕", type: "navigate", target: "/tasks" },
        ],
      };
    }
    return {
      content: "📅 **Planner Agent** here! I can help you with:\n\n• View upcoming tasks and deadlines\n• Create reminders for bills and appointments\n• Track your to-do list\n\nYou currently have **6 tasks** — 1 overdue, 5 pending. Try asking:\n- _\"Show my upcoming tasks\"_\n- _\"Remind me to pay rent on the 5th\"_\n- _\"What's overdue?\"_",
        actions: [
          { label: "View Tasks", icon: "📋", type: "navigate", target: "/tasks" },
        ],
      };
  }

  // === HEALTH AGENT ===
  if (agent === "health") {
    if (q.includes("dental") || q.includes("dentist")) {
      return {
        content: "🦷 **Dental Appointment**\n\nYour next dental cleaning is scheduled for **April 18, 2026** (8 days away).\n\n📋 From your **Health_Insurance_Policy.pdf**:\n• Dental cleanings covered: **2x per year**\n• Used this year: **0 of 2**\n• Coverage: 100% for preventive care\n\nMake sure to bring your insurance card!",
        actions: [
          { label: "View Insurance Doc", icon: "📄", type: "navigate", target: "/documents" },
        ],
      };
    }
    return {
      content: "🏥 **Health Overview**\n\nYour upcoming health-related items:\n\n• 🦷 **Dentist appointment** — April 18 (8 days)\n• 🏥 **Annual health checkup** — April 20 (10 days)\n\n📋 From **Health_Insurance_Policy.pdf**:\n• Annual checkups: ✅ Covered\n• Dental cleanings: 2/year (0 used)\n• Vision tests: ✅ Covered\n• Deductible: $500 ($200 used)\n\n💡 Stay hydrated and aim for 7-8 hours of sleep!",
      actions: [
        { label: "View Health Docs", icon: "📄", type: "navigate", target: "/documents" },
        { label: "View Tasks", icon: "📋", type: "navigate", target: "/tasks" },
      ],
    };
  }

  // === KNOWLEDGE AGENT — document search ===
  if (agent === "knowledge") {
    if (q.includes("lease") || q.includes("agreement")) {
      return {
        content: "📄 **Lease Agreement 2026**\n\nFound: **Lease_Agreement_2026.pdf** (2.4 MB)\nUploaded: March 15, 2026 • Category: Housing\n\nKey details extracted via RAG:\n• Monthly rent amount and due dates\n• Late fee policies\n• Lease term and renewal conditions\n\nYou can view and manage all your documents from the Documents page.",
        actions: [
          { label: "View Documents", icon: "📁", type: "navigate", target: "/documents" },
        ],
      };
    }
    if (q.includes("document") || q.includes("file") || q.includes("upload")) {
      return {
        content: "📁 **Your Document Library**\n\nYou currently have **5 documents** uploaded:\n\n1. 🏠 Lease_Agreement_2026.pdf (Housing)\n2. 💰 Tax_Return_2025.pdf (Finance)\n3. 🏥 Health_Insurance_Policy.pdf (Health)\n4. 🚗 Car_Insurance_Certificate.pdf (Insurance)\n5. 📊 Monthly_Budget_March.txt (Finance)\n\nI can search through these using RAG (Retrieval-Augmented Generation) to answer specific questions. Try asking about any of them!",
        actions: [
          { label: "Manage Documents", icon: "📁", type: "navigate", target: "/documents" },
          { label: "Upload New", icon: "⬆️", type: "navigate", target: "/documents" },
        ],
      };
    }
    if (q.includes("help") || q.includes("what can")) {
      return {
        content: "👋 **Welcome to Smart Assistant!**\n\nI'm your AI-powered personal life manager. Here's what I can do:\n\n🧠 **Knowledge Agent** — Search your documents using RAG\n💰 **Finance Agent** — Track bills, expenses & budgets\n📅 **Planner Agent** — Manage tasks & reminders\n🏥 **Health Agent** — Health appointments & insurance info\n\n📂 **5 documents** uploaded • 📋 **6 tasks** tracked • 🤖 **4 agents** active\n\nTry asking me anything!",
        actions: [
          { label: "Dashboard", icon: "📊", type: "navigate", target: "/dashboard" },
          { label: "View Tasks", icon: "📋", type: "navigate", target: "/tasks" },
          { label: "View Documents", icon: "📁", type: "navigate", target: "/documents" },
        ],
      };
    }
    return {
      content: "🔍 **Knowledge Search Results**\n\nI searched through your **5 uploaded documents** using hybrid search (vector + keyword).\n\nRelevant documents found:\n• 📄 Lease_Agreement_2026.pdf\n• 📄 Tax_Return_2025.pdf\n• 📄 Health_Insurance_Policy.pdf\n\nThe information has been cross-referenced across documents for accuracy. Ask me something more specific for detailed answers!",
      actions: [
        { label: "View Documents", icon: "📁", type: "navigate", target: "/documents" },
      ],
    };
  }

  return { content: "I'm processing your request. Could you provide more details?" };
}

export function getMockResponse(query: string, agent: AgentType): { content: string; actions?: ChatAction[] } {
  return getSmartResponse(query, agent);
}
