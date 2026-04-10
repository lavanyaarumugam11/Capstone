import { useState, useRef, useEffect } from "react";
import { Send, Paperclip, Bot, Sparkles, ArrowRight, DollarSign, Calendar, BookOpen, HeartPulse } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AgentBadge } from "@/components/AgentBadge";
import { TypingIndicator } from "@/components/TypingIndicator";
import { useApp } from "@/context/AppContext";
import { classifyIntent, generateResponse } from "@/lib/ai-engine";
import { type ChatMessage } from "@/lib/mock-data";
import { toast } from "@/hooks/use-toast";

const SUGGESTIONS = [
  { text: "When is my electricity bill due?", icon: DollarSign, css: "suggestion-finance", color: "text-emerald-500" },
  { text: "Remind me to pay rent on the 5th", icon: Calendar, css: "suggestion-planner", color: "text-amber-500" },
  { text: "What does my health insurance cover?", icon: HeartPulse, css: "suggestion-health", color: "text-rose-500" },
  { text: "Show my uploaded documents", icon: BookOpen, css: "suggestion-knowledge", color: "text-blue-500" },
  { text: "Add grocery shopping to my list", icon: Calendar, css: "suggestion-planner", color: "text-amber-500" },
  { text: "Show my upcoming tasks", icon: Calendar, css: "suggestion-planner", color: "text-violet-500" },
];

export default function ChatPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const app = useApp();

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, isTyping]);

  const sendMessage = async (text: string) => {
    if (!text.trim()) return;
    const userMsg: ChatMessage = { id: Date.now().toString(), role: "user", content: text.trim(), timestamp: new Date() };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    await new Promise((r) => setTimeout(r, 600 + Math.random() * 800));

    const agent = classifyIntent(text);
    const response = generateResponse(text, agent, {
      tasks: app.tasks,
      documents: app.documents,
      addTask: app.addTask,
      toggleTask: app.toggleTask,
    });

    const aiMsg: ChatMessage = {
      id: (Date.now() + 1).toString(),
      role: "assistant",
      content: response.content,
      timestamp: new Date(),
      agent: response.agent,
      actions: response.actions,
    };
    setIsTyping(false);
    setMessages((prev) => [...prev, aiMsg]);
  };

  const handleAction = (action: { type: string; target?: string; label: string }) => {
    if (action.type === "navigate" && action.target) {
      navigate(action.target);
    } else if (action.type === "complete_task" && action.target) {
      app.toggleTask(action.target);
      toast({ title: "✅ Marked as completed!", description: "Task has been updated." });
      // Send a confirmation in chat
      const confirmMsg: ChatMessage = {
        id: Date.now().toString(),
        role: "assistant",
        content: `✅ Done! I've marked that task as **completed**. You can view all your tasks on the Tasks page.`,
        timestamp: new Date(),
        agent: "planner",
        actions: [{ label: "View Tasks", icon: "📋", type: "navigate", target: "/tasks" }],
      };
      setMessages((prev) => [...prev, confirmMsg]);
    } else if (action.type === "action") {
      if (action.label === "Add Another") {
        // Focus the input
        toast({ title: "💡 Tip", description: "Type your next reminder below!" });
      } else if (action.label === "Set Reminder") {
        sendMessage("Remind me about this 2 days before it's due");
      } else if (action.label === "Add Appointment") {
        sendMessage("Add a health appointment");
      }
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files?.length) return;
    Array.from(files).forEach((file) => {
      const ext = file.name.split(".").pop()?.toUpperCase() || "FILE";
      app.addDocument({
        name: file.name,
        type: ext,
        size: file.size > 1048576 ? `${(file.size / 1048576).toFixed(1)} MB` : `${(file.size / 1024).toFixed(0)} KB`,
        uploadedAt: new Date().toISOString().split("T")[0],
        category: "General",
      });
    });
    // Add chat message about the upload
    const uploadMsg: ChatMessage = {
      id: Date.now().toString(),
      role: "assistant",
      content: `📄 **${files.length} file(s) uploaded successfully!**\n\n${Array.from(files).map((f) => `• ${f.name}`).join("\n")}\n\nThe documents have been added to your library and are now searchable via RAG. You can ask me questions about them!`,
      timestamp: new Date(),
      agent: "knowledge",
      actions: [
        { label: "View Documents", icon: "📁", type: "navigate", target: "/documents" },
        { label: "Ask About Them", icon: "🔍", type: "action" },
      ],
    };
    setMessages((prev) => [...prev, uploadMsg]);
    e.target.value = "";
  };

  return (
    <div className="flex flex-col h-screen">
      {/* Hidden file input */}
      <input ref={fileInputRef} type="file" className="hidden" multiple accept=".pdf,.txt,.docx,.doc,.csv,.xlsx" onChange={handleFileUpload} />

      {/* Header */}
      <div className="border-b px-6 py-3.5 flex items-center gap-3 shrink-0 glass-card">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl" style={{ background: "var(--gradient-hero)" }}>
          <Sparkles className="h-4 w-4 text-primary-foreground" />
        </div>
        <div className="flex-1">
          <h1 className="text-sm font-bold">AI Chat</h1>
          <p className="text-[11px] text-muted-foreground">
            {app.tasks.length} tasks • {app.documents.length} documents • 4 agents active
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          {["bg-blue-500", "bg-emerald-500", "bg-amber-500", "bg-rose-500"].map((c, i) => (
            <div key={i} className={`h-2 w-2 rounded-full ${c} animate-pulse`} style={{ animationDelay: `${i * 0.3}s` }} />
          ))}
        </div>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-6 py-6 space-y-5">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full gap-8 animate-fade-in">
            <div className="relative">
              <div className="flex h-20 w-20 items-center justify-center rounded-2xl" style={{ background: "var(--gradient-hero)" }}>
                <Bot className="h-10 w-10 text-primary-foreground" />
              </div>
              <div className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-success flex items-center justify-center">
                <span className="text-[10px] text-success-foreground font-bold">AI</span>
              </div>
            </div>
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-bold">
                <span className="gradient-text">How can I help you today?</span>
              </h2>
              <p className="text-sm text-muted-foreground max-w-md">
                I manage your bills, tasks, documents, and health. Try saying <strong>"Remind me to..."</strong> and I'll create a task!
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-w-2xl w-full">
              {SUGGESTIONS.map((s) => (
                <button key={s.text} onClick={() => sendMessage(s.text)} className={`suggestion-card ${s.css} text-left group`}>
                  <div className="flex items-start gap-3">
                    <s.icon className={`h-5 w-5 ${s.color} shrink-0 mt-0.5`} />
                    <span className="text-sm leading-snug">{s.text}</span>
                  </div>
                  <ArrowRight className="absolute bottom-3 right-3 h-3.5 w-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"} animate-fade-in`}>
            <div className={`max-w-[80%] ${msg.role === "user" ? "chat-bubble-user" : "chat-bubble-ai"}`}>
              {msg.agent && (
                <div className="mb-2.5">
                  <AgentBadge agent={msg.agent} />
                </div>
              )}
              <div className="whitespace-pre-wrap text-sm leading-relaxed">{msg.content}</div>
              {msg.actions && msg.actions.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t border-border/50">
                  {msg.actions.map((action, i) => (
                    <button
                      key={i}
                      onClick={() => handleAction(action)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 hover:scale-105 active:scale-95 ${
                        action.type === "complete_task"
                          ? "bg-success/15 text-success hover:bg-success/25"
                          : action.type === "navigate"
                          ? "bg-primary/10 text-primary hover:bg-primary/20"
                          : "bg-muted text-muted-foreground hover:bg-muted/80"
                      }`}
                    >
                      <span>{action.icon}</span>
                      {action.label}
                    </button>
                  ))}
                </div>
              )}
              <div className={`text-[10px] mt-2 ${msg.role === "user" ? "text-primary-foreground/50" : "text-muted-foreground"}`}>
                {msg.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
              </div>
            </div>
          </div>
        ))}

        {isTyping && (
          <div className="flex justify-start animate-fade-in">
            <div className="chat-bubble-ai">
              <TypingIndicator />
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <div className="border-t px-6 py-4 shrink-0 glass-card">
        <form onSubmit={(e) => { e.preventDefault(); sendMessage(input); }} className="flex gap-2 max-w-3xl mx-auto">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="shrink-0 text-muted-foreground hover:text-primary transition-colors"
            onClick={() => fileInputRef.current?.click()}
            title="Upload documents"
          >
            <Paperclip className="h-4 w-4" />
          </Button>
          <div className="flex-1">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder='Try "Remind me to pay rent on the 5th"...'
              className="rounded-xl border-muted focus:border-primary transition-colors"
              disabled={isTyping}
            />
          </div>
          <Button type="submit" size="icon" disabled={!input.trim() || isTyping} className="shrink-0 rounded-xl" style={input.trim() ? { background: "var(--gradient-hero)" } : {}}>
            <Send className="h-4 w-4" />
          </Button>
        </form>
        <p className="text-[10px] text-center text-muted-foreground mt-2">
          📎 Upload files • 💬 Chat creates real tasks • 🤖 4 agents route your queries
        </p>
      </div>
    </div>
  );
}
