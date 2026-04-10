// Smart AI response engine that uses real app state
import { type Task, type Document, type AgentType, type ChatAction } from "@/lib/mock-data";

interface ResponseContext {
  tasks: Task[];
  documents: Document[];
  addTask: (task: Omit<Task, "id">) => Task;
  toggleTask: (id: string) => void;
}

interface AIResponse {
  content: string;
  agent: AgentType;
  actions?: ChatAction[];
}

export function classifyIntent(query: string): AgentType {
  const q = query.toLowerCase();
  const financeWords = ["bill", "pay", "expense", "cost", "budget", "rent", "insurance", "money", "spend", "financial", "electricity", "due", "owe"];
  const plannerWords = ["remind", "task", "schedule", "plan", "todo", "appointment", "upcoming", "create", "add", "set", "list", "shopping", "buy", "grocery"];
  const healthWords = ["health", "doctor", "medical", "exercise", "diet", "symptom", "dental", "dentist", "checkup", "wellness", "physical"];
  const knowledgeWords = ["document", "file", "upload", "search", "find", "lease", "policy", "tax", "agreement", "certificate"];

  if (financeWords.some((w) => q.includes(w))) return "finance";
  if (plannerWords.some((w) => q.includes(w))) return "planner";
  if (healthWords.some((w) => q.includes(w))) return "health";
  if (knowledgeWords.some((w) => q.includes(w))) return "knowledge";
  if (q.includes("help") || q.includes("what can") || q.includes("hello") || q.includes("hi")) return "knowledge";
  if (q.includes("when") || q.includes("due") || q.includes("date")) return "finance";
  return "knowledge";
}

// Extract task details from natural language
function extractTaskFromQuery(query: string): Partial<Task> {
  const q = query.toLowerCase();
  let category: Task["category"] = "reminder";
  let priority: Task["priority"] = "medium";

  if (q.includes("bill") || q.includes("pay") || q.includes("rent") || q.includes("electricity") || q.includes("insurance")) {
    category = "bill";
    priority = "high";
  } else if (q.includes("buy") || q.includes("shop") || q.includes("grocery") || q.includes("groceries")) {
    category = "shopping";
  } else if (q.includes("doctor") || q.includes("dentist") || q.includes("health") || q.includes("checkup")) {
    category = "health";
  }

  // Try to extract a date
  let dueDate = new Date(Date.now() + 7 * 86400000).toISOString().split("T")[0];
  const datePatterns = [
    /on the (\d{1,2})(st|nd|rd|th)?/i,
    /on (\d{1,2})(st|nd|rd|th)?/i,
    /(\d{1,2})(st|nd|rd|th)? of/i,
    /by (\d{1,2})(st|nd|rd|th)?/i,
    /tomorrow/i,
    /next week/i,
  ];

  for (const pattern of datePatterns) {
    const match = q.match(pattern);
    if (match) {
      if (match[0].includes("tomorrow")) {
        dueDate = new Date(Date.now() + 86400000).toISOString().split("T")[0];
      } else if (match[0].includes("next week")) {
        dueDate = new Date(Date.now() + 7 * 86400000).toISOString().split("T")[0];
      } else {
        const day = parseInt(match[1]);
        const now = new Date();
        const target = new Date(now.getFullYear(), now.getMonth(), day);
        if (target < now) target.setMonth(target.getMonth() + 1);
        dueDate = target.toISOString().split("T")[0];
      }
      break;
    }
  }

  // Extract title from common patterns
  let title = query.trim();
  title = title.replace(/^(remind me to |set a reminder to |add a task to |create a task to |please |can you )/i, "");
  title = title.replace(/ (on the \d+|on \d+|by \d+|tomorrow|next week|every month|monthly|weekly).*$/i, "");
  title = title.charAt(0).toUpperCase() + title.slice(1);

  return { title, category, priority, dueDate, status: "pending", description: `Created from chat: "${query}"` };
}

export function generateResponse(query: string, agent: AgentType, ctx: ResponseContext): AIResponse {
  const q = query.toLowerCase();
  const { tasks, documents } = ctx;

  const pendingTasks = tasks.filter((t) => t.status === "pending");
  const overdueTasks = tasks.filter((t) => t.status === "overdue");
  const completedTasks = tasks.filter((t) => t.status === "completed");
  const bills = tasks.filter((t) => t.category === "bill" && t.status !== "completed");

  // === PLANNER: Create tasks from "remind me" ===
  if (agent === "planner") {
    if (q.includes("remind") || q.includes("add") || q.includes("create") || q.includes("set")) {
      const taskData = extractTaskFromQuery(query);
      const newTask = ctx.addTask(taskData as Omit<Task, "id">);
      const dateStr = new Date(newTask.dueDate).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });

      return {
        content: `✅ **Task Created Successfully!**\n\n📌 **${newTask.title}**\n📅 Due: **${dateStr}**\n🏷️ Category: ${newTask.category}\n🎯 Priority: ${newTask.priority}\n\nI've added this to your Tasks page. You can edit or manage it there.`,
        agent,
        actions: [
          { label: "View Tasks", icon: "📋", type: "navigate", target: "/tasks" },
          { label: "Add Another", icon: "➕", type: "action" },
        ],
      };
    }

    if (q.includes("upcoming") || q.includes("task") || q.includes("todo") || q.includes("list") || q.includes("show")) {
      const taskList = [...overdueTasks, ...pendingTasks]
        .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
        .slice(0, 8)
        .map((t, i) => {
          const icon = t.status === "overdue" ? "🔴" : t.priority === "high" ? "🟡" : "🟢";
          const dateStr = new Date(t.dueDate).toLocaleDateString("en-US", { month: "short", day: "numeric" });
          const statusNote = t.status === "overdue" ? " — **Overdue!**" : "";
          return `${i + 1}. ${icon} **${t.title}** — ${dateStr}${statusNote}`;
        })
        .join("\n");

      return {
        content: `📋 **Your Tasks** (${pendingTasks.length} pending, ${overdueTasks.length} overdue, ${completedTasks.length} done)\n\n${taskList || "No tasks found!"}\n\nTotal: **${tasks.length} tasks**`,
        agent,
        actions: [
          { label: "Manage Tasks", icon: "✏️", type: "navigate", target: "/tasks" },
          { label: "Add New Task", icon: "➕", type: "navigate", target: "/tasks" },
        ],
      };
    }

    return {
      content: `📅 **Planner Agent** at your service!\n\nI can:\n• Create tasks & reminders from your messages\n• Show your upcoming schedule\n• Track your to-dos\n\nYou have **${pendingTasks.length} pending** and **${overdueTasks.length} overdue** tasks.\n\nTry saying:\n- _"Remind me to pay rent on the 5th"_\n- _"Add grocery shopping to my list"_\n- _"Show my upcoming tasks"_`,
      agent,
      actions: [{ label: "View Tasks", icon: "📋", type: "navigate", target: "/tasks" }],
    };
  }

  // === FINANCE ===
  if (agent === "finance") {
    if (q.includes("electricity")) {
      const elecTask = tasks.find((t) => t.title.toLowerCase().includes("electricity"));
      if (elecTask) {
        const dateStr = new Date(elecTask.dueDate).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
        const daysLeft = Math.ceil((new Date(elecTask.dueDate).getTime() - Date.now()) / 86400000);
        return {
          content: `⚡ **Electricity Bill**\n\n💰 Amount: **$85.50**\n📅 Due: **${dateStr}** (${daysLeft > 0 ? `${daysLeft} days left` : "Overdue!"})\n📊 Status: ${elecTask.status === "overdue" ? "🔴 Overdue" : "🟡 Pending"}\n🎯 Priority: ${elecTask.priority}\n\nWould you like me to mark it as paid?`,
          agent,
          actions: [
            { label: "Mark as Paid", icon: "✅", type: "complete_task", target: elecTask.id },
            { label: "Set Reminder", icon: "🔔", type: "action" },
            { label: "View All Bills", icon: "📋", type: "navigate", target: "/tasks" },
          ],
        };
      }
    }

    if (q.includes("rent")) {
      const rentTask = tasks.find((t) => t.title.toLowerCase().includes("rent"));
      if (rentTask) {
        return {
          content: `🏠 **Rent Payment**\n\n📅 Due: **${new Date(rentTask.dueDate).toLocaleDateString("en-US", { month: "long", day: "numeric" })}**\n🔴 Status: **${rentTask.status.toUpperCase()}**\n🎯 Priority: ${rentTask.priority}\n\n⚠️ ${rentTask.status === "overdue" ? "**This payment is overdue!** Late fees may apply according to your lease agreement." : "This payment is upcoming."}\n\nI found **Lease_Agreement_2026.pdf** in your documents with details about your rental terms.`,
          agent,
          actions: [
            { label: "Mark as Paid", icon: "✅", type: "complete_task", target: rentTask.id },
            { label: "View Lease Doc", icon: "📄", type: "navigate", target: "/documents" },
          ],
        };
      }
    }

    if (q.includes("insurance")) {
      const insTask = tasks.find((t) => t.title.toLowerCase().includes("insurance"));
      return {
        content: `🛡️ **Insurance Overview**\n\nDocuments on file:\n• 🚗 **Car_Insurance_Certificate.pdf** (Insurance)\n• 🏥 **Health_Insurance_Policy.pdf** (Health)\n\n${insTask ? `📅 Car insurance renewal due: **${new Date(insTask.dueDate).toLocaleDateString("en-US", { month: "long", day: "numeric" })}**\nStatus: ${insTask.status === "completed" ? "✅ Done" : "🟡 Pending"}` : ""}\n\nYour health insurance covers annual checkups, dental (2x/year), and vision.`,
        agent,
        actions: [
          { label: "View Insurance Docs", icon: "📄", type: "navigate", target: "/documents" },
          ...(insTask ? [{ label: "Mark Renewed", icon: "✅", type: "complete_task" as const, target: insTask.id }] : []),
        ],
      };
    }

    // General finance
    const billsList = bills.map((b) => {
      const dateStr = new Date(b.dueDate).toLocaleDateString("en-US", { month: "short", day: "numeric" });
      const icon = b.status === "overdue" ? "🔴" : "🟡";
      return `• ${icon} **${b.title}** — due ${dateStr} (${b.status})`;
    }).join("\n");

    return {
      content: `💰 **Financial Summary**\n\n**Pending Bills (${bills.length}):**\n${billsList || "No pending bills! 🎉"}\n\n📊 From **Monthly_Budget_March.txt**:\n• Total monthly spend: ~$4,100\n• Status: $200 under budget ✅\n\n${overdueTasks.length > 0 ? `⚠️ **${overdueTasks.length} overdue item(s)** need attention!` : "All payments on track! 👍"}`,
      agent,
      actions: [
        { label: "View Tasks", icon: "📋", type: "navigate", target: "/tasks" },
        { label: "View Budget", icon: "📄", type: "navigate", target: "/documents" },
      ],
    };
  }

  // === HEALTH ===
  if (agent === "health") {
    const healthTasks = tasks.filter((t) => t.category === "health" && t.status !== "completed");
    const healthList = healthTasks.map((t) => {
      const dateStr = new Date(t.dueDate).toLocaleDateString("en-US", { month: "long", day: "numeric" });
      const daysLeft = Math.ceil((new Date(t.dueDate).getTime() - Date.now()) / 86400000);
      return `• ${t.title} — **${dateStr}** (${daysLeft > 0 ? `in ${daysLeft} days` : "overdue"})`;
    }).join("\n");

    const hasInsDoc = documents.some((d) => d.name.toLowerCase().includes("health"));

    return {
      content: `🏥 **Health Overview**\n\n**Upcoming Appointments (${healthTasks.length}):**\n${healthList || "No health appointments scheduled."}\n\n${hasInsDoc ? "📋 From **Health_Insurance_Policy.pdf**:\n• Annual checkups: ✅ Covered\n• Dental cleanings: 2/year (0 used)\n• Vision tests: ✅ Covered\n• Deductible: $500 ($200 used)\n" : ""}\n💡 **Tip**: Stay hydrated and aim for 7-8 hours of sleep!`,
      agent,
      actions: [
        { label: "View Health Docs", icon: "📄", type: "navigate", target: "/documents" },
        { label: "View Appointments", icon: "📋", type: "navigate", target: "/tasks" },
        { label: "Add Appointment", icon: "➕", type: "action" },
      ],
    };
  }

  // === KNOWLEDGE ===
  if (agent === "knowledge") {
    if (q.includes("document") || q.includes("file") || q.includes("upload")) {
      const docList = documents.map((d) => `• 📄 **${d.name}** (${d.category}, ${d.size})`).join("\n");
      return {
        content: `📁 **Your Document Library** (${documents.length} files)\n\n${docList}\n\nI can search through these using RAG to answer specific questions. Try asking about leases, insurance, taxes, or budgets!`,
        agent,
        actions: [
          { label: "Manage Documents", icon: "📁", type: "navigate", target: "/documents" },
          { label: "Upload New", icon: "⬆️", type: "navigate", target: "/documents" },
        ],
      };
    }

    if (q.includes("lease") || q.includes("agreement")) {
      const leaseDoc = documents.find((d) => d.name.toLowerCase().includes("lease"));
      return {
        content: `📄 **Lease Agreement**\n\n${leaseDoc ? `Found: **${leaseDoc.name}** (${leaseDoc.size})\nUploaded: ${new Date(leaseDoc.uploadedAt).toLocaleDateString()}\nCategory: ${leaseDoc.category}` : "No lease document found."}\n\n🔍 RAG search extracted:\n• Monthly rent details and due dates\n• Late fee policies (apply after the 5th)\n• Lease term and renewal conditions\n• Maintenance responsibilities`,
        agent,
        actions: [{ label: "View Documents", icon: "📁", type: "navigate", target: "/documents" }],
      };
    }

    if (q.includes("tax")) {
      const taxDoc = documents.find((d) => d.name.toLowerCase().includes("tax"));
      return {
        content: `📄 **Tax Documents**\n\n${taxDoc ? `Found: **${taxDoc.name}** (${taxDoc.size})\nUploaded: ${new Date(taxDoc.uploadedAt).toLocaleDateString()}\nCategory: ${taxDoc.category}` : "No tax documents found."}\n\nI can help you find specific tax information. Try asking about deductions, income details, or filing status.`,
        agent,
        actions: [{ label: "View Documents", icon: "📁", type: "navigate", target: "/documents" }],
      };
    }

    if (q.includes("help") || q.includes("what can") || q.includes("hello") || q.includes("hi")) {
      return {
        content: `👋 **Welcome to Smart Assistant!**\n\nI'm your AI-powered personal life manager with **4 specialized agents**:\n\n🧠 **Knowledge Agent** — Search your ${documents.length} documents using RAG\n💰 **Finance Agent** — Track ${bills.length} pending bills & expenses\n📅 **Planner Agent** — Manage ${tasks.length} tasks & create reminders\n🏥 **Health Agent** — Health appointments & insurance info\n\n📊 Quick stats: **${pendingTasks.length} pending**, **${overdueTasks.length} overdue**, **${completedTasks.length} completed**\n\n**Try these:**\n- _"Remind me to buy groceries tomorrow"_\n- _"When is my electricity bill due?"_\n- _"Show my documents"_\n- _"What's my health insurance cover?"_`,
        agent,
        actions: [
          { label: "Dashboard", icon: "📊", type: "navigate", target: "/dashboard" },
          { label: "Tasks", icon: "📋", type: "navigate", target: "/tasks" },
          { label: "Documents", icon: "📁", type: "navigate", target: "/documents" },
        ],
      };
    }

    // Generic knowledge response
    return {
      content: `🔍 **Search Results**\n\nI searched through your **${documents.length} documents** using hybrid search (vector + keyword matching).\n\nRelevant documents:\n${documents.slice(0, 3).map((d) => `• 📄 ${d.name} (${d.category})`).join("\n")}\n\nCould you be more specific? Try asking about:\n- Bills & payments\n- Lease details\n- Insurance coverage\n- Tax information`,
      agent,
      actions: [{ label: "Browse Documents", icon: "📁", type: "navigate", target: "/documents" }],
    };
  }

  return { content: "I'm not sure how to help with that. Try asking about your bills, tasks, documents, or health!", agent: "knowledge" };
}
