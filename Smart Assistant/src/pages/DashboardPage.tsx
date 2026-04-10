import { CheckSquare, FileText, AlertTriangle, DollarSign, TrendingUp, Calendar, Sparkles, ArrowUpRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useApp } from "@/context/AppContext";

const PRIORITY_STYLES: Record<string, string> = {
  high: "bg-rose-500/10 text-rose-600 border-rose-200",
  medium: "bg-amber-500/10 text-amber-600 border-amber-200",
  low: "bg-slate-500/10 text-slate-500 border-slate-200",
};

const STATUS_STYLES: Record<string, string> = {
  pending: "bg-blue-500/10 text-blue-600",
  overdue: "bg-rose-500/10 text-rose-600",
  completed: "bg-emerald-500/10 text-emerald-600",
};

export default function DashboardPage() {
  const navigate = useNavigate();
  const { tasks, documents } = useApp();

  const pendingCount = tasks.filter(t => t.status === "pending").length;
  const overdueCount = tasks.filter(t => t.status === "overdue").length;
  const completedCount = tasks.filter(t => t.status === "completed").length;

  const stats = [
    { label: "Pending Tasks", value: String(pendingCount), icon: CheckSquare, color: "from-blue-500 to-cyan-500", bgColor: "bg-blue-500/10", iconColor: "text-blue-500", trend: `${completedCount} completed` },
    { label: "Documents", value: String(documents.length), icon: FileText, color: "from-violet-500 to-purple-500", bgColor: "bg-violet-500/10", iconColor: "text-violet-500", trend: "Searchable via RAG" },
    { label: "Overdue", value: String(overdueCount), icon: AlertTriangle, color: "from-rose-500 to-pink-500", bgColor: "bg-rose-500/10", iconColor: "text-rose-500", trend: overdueCount > 0 ? "Needs attention!" : "All clear ✅" },
    { label: "Total Tasks", value: String(tasks.length), icon: DollarSign, color: "from-emerald-500 to-teal-500", bgColor: "bg-emerald-500/10", iconColor: "text-emerald-500", trend: "Managed by AI" },
  ];

  const upcomingTasks = tasks.filter((t) => t.status !== "completed").sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()).slice(0, 5);
  const recentDocs = documents.slice(0, 4);

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-primary" />
            <span className="gradient-text">Dashboard</span>
          </h1>
          <p className="text-sm text-muted-foreground mt-1">Welcome back! Here's your life at a glance.</p>
        </div>
        <Button onClick={() => navigate("/")} className="rounded-xl" style={{ background: "var(--gradient-hero)" }}>
          <Sparkles className="h-4 w-4 mr-2" /> Ask AI
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s, i) => (
          <Card key={s.label} className="animate-fade-in overflow-hidden relative group hover:shadow-md transition-shadow cursor-pointer" style={{ animationDelay: `${i * 0.1}s` }}
            onClick={() => navigate(s.label.includes("Document") ? "/documents" : "/tasks")}>
            <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${s.color}`} />
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm text-muted-foreground font-medium">{s.label}</span>
                <div className={`h-8 w-8 rounded-lg ${s.bgColor} flex items-center justify-center`}>
                  <s.icon className={`h-4 w-4 ${s.iconColor}`} />
                </div>
              </div>
              <div className="text-2xl font-bold">{s.value}</div>
              <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                <TrendingUp className="h-3 w-3 text-emerald-500" /> {s.trend}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upcoming Tasks */}
        <Card className="overflow-hidden">
          <div className="h-1 bg-gradient-to-r from-amber-500 to-orange-500" />
          <CardHeader className="pb-3 flex-row items-center justify-between">
            <CardTitle className="text-base flex items-center gap-2">
              <Calendar className="h-4 w-4 text-amber-500" /> Upcoming Tasks
            </CardTitle>
            <Button variant="ghost" size="sm" className="text-xs text-primary" onClick={() => navigate("/tasks")}>
              View all <ArrowUpRight className="h-3 w-3 ml-1" />
            </Button>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {upcomingTasks.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">No upcoming tasks 🎉</p>
            ) : upcomingTasks.map((task) => (
              <div key={task.id} className="flex items-center justify-between p-3 rounded-xl border bg-card hover:bg-muted/50 transition-colors group cursor-pointer" onClick={() => navigate("/tasks")}>
                <div className="space-y-0.5">
                  <p className="text-sm font-medium group-hover:text-primary transition-colors">{task.title}</p>
                  <p className="text-xs text-muted-foreground">Due: {new Date(task.dueDate).toLocaleDateString()}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className={PRIORITY_STYLES[task.priority]}>{task.priority}</Badge>
                  <Badge variant="secondary" className={STATUS_STYLES[task.status]}>{task.status}</Badge>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Recent Documents */}
        <Card className="overflow-hidden">
          <div className="h-1 bg-gradient-to-r from-violet-500 to-purple-500" />
          <CardHeader className="pb-3 flex-row items-center justify-between">
            <CardTitle className="text-base flex items-center gap-2">
              <FileText className="h-4 w-4 text-violet-500" /> Recent Documents
            </CardTitle>
            <Button variant="ghost" size="sm" className="text-xs text-primary" onClick={() => navigate("/documents")}>
              View all <ArrowUpRight className="h-3 w-3 ml-1" />
            </Button>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {recentDocs.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">No documents uploaded yet</p>
            ) : recentDocs.map((doc) => (
              <div key={doc.id} className="flex items-center justify-between p-3 rounded-xl border bg-card hover:bg-muted/50 transition-colors group cursor-pointer" onClick={() => navigate("/documents")}>
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-violet-500/10">
                    <FileText className="h-4 w-4 text-violet-500" />
                  </div>
                  <div>
                    <p className="text-sm font-medium group-hover:text-primary transition-colors">{doc.name}</p>
                    <p className="text-xs text-muted-foreground">{doc.size} • {doc.category}</p>
                  </div>
                </div>
                <span className="text-xs text-muted-foreground">{new Date(doc.uploadedAt).toLocaleDateString()}</span>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Agent Activity */}
        <Card className="lg:col-span-2 overflow-hidden">
          <div className="h-1 animated-gradient-border" />
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary" /> AI Agent Activity
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                { name: "Knowledge", icon: "🧠", color: "from-blue-500 to-cyan-500", desc: `${documents.length} docs indexed` },
                { name: "Finance", icon: "💰", color: "from-emerald-500 to-teal-500", desc: `${tasks.filter(t => t.category === "bill").length} bills tracked` },
                { name: "Planner", icon: "📅", color: "from-amber-500 to-orange-500", desc: `${tasks.length} tasks managed` },
                { name: "Health", icon: "🏥", color: "from-rose-500 to-pink-500", desc: `${tasks.filter(t => t.category === "health").length} appointments` },
              ].map((agent) => (
                <div key={agent.name} className="relative overflow-hidden rounded-xl border p-4 hover:shadow-md transition-all cursor-pointer group" onClick={() => navigate("/")}>
                  <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${agent.color}`} />
                  <div className="text-2xl mb-2">{agent.icon}</div>
                  <p className="text-sm font-semibold group-hover:text-primary transition-colors">{agent.name}</p>
                  <p className="text-[11px] text-muted-foreground">{agent.desc}</p>
                  <div className="absolute top-3 right-3 h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
