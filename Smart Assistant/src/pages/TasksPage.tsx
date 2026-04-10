import { useState, useRef } from "react";
import { Plus, Check, Trash2, Calendar, Sparkles, Edit2, X, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { type Task } from "@/lib/mock-data";
import { useApp } from "@/context/AppContext";

const CATEGORY_OPTIONS = ["bill", "reminder", "shopping", "health", "general"] as const;
const PRIORITY_OPTIONS = ["low", "medium", "high"] as const;

const CATEGORY_COLORS: Record<string, { bg: string; text: string; emoji: string }> = {
  bill: { bg: "bg-emerald-500/10", text: "text-emerald-600", emoji: "💰" },
  reminder: { bg: "bg-blue-500/10", text: "text-blue-600", emoji: "🔔" },
  shopping: { bg: "bg-violet-500/10", text: "text-violet-600", emoji: "🛒" },
  health: { bg: "bg-rose-500/10", text: "text-rose-600", emoji: "🏥" },
  general: { bg: "bg-slate-500/10", text: "text-slate-600", emoji: "📌" },
};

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

export default function TasksPage() {
  const { tasks, addTask, deleteTask, toggleTask, updateTask } = useApp();
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState<Task["category"]>("general");
  const [newPriority, setNewPriority] = useState<Task["priority"]>("medium");
  const [newDueDate, setNewDueDate] = useState(new Date(Date.now() + 7 * 86400000).toISOString().split("T")[0]);
  const [filter, setFilter] = useState<string>("all");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const handleAdd = () => {
    if (!newTitle.trim()) return;
    addTask({
      title: newTitle.trim(),
      description: "",
      dueDate: newDueDate,
      category: newCategory,
      status: "pending",
      priority: newPriority,
    });
    setNewTitle("");
    inputRef.current?.focus();
  };

  const startEdit = (task: Task) => {
    setEditingId(task.id);
    setEditTitle(task.title);
  };

  const saveEdit = (id: string) => {
    if (editTitle.trim()) {
      updateTask(id, { title: editTitle.trim() });
    }
    setEditingId(null);
  };

  const filtered = filter === "all" ? tasks : tasks.filter((t) => t.status === filter);

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Sparkles className="h-6 w-6 text-amber-500" />
          <span className="gradient-text">Tasks</span>
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          {tasks.length} total • {tasks.filter(t => t.status === "pending").length} pending • {tasks.filter(t => t.status === "overdue").length} overdue
        </p>
      </div>

      {/* Add task */}
      <Card className="overflow-hidden">
        <div className="h-1 bg-gradient-to-r from-amber-500 to-orange-500" />
        <CardContent className="p-4">
          <div className="flex flex-wrap gap-2">
            <Input ref={inputRef} value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder="What needs to be done?"
              className="flex-1 min-w-[200px] rounded-xl" onKeyDown={(e) => e.key === "Enter" && handleAdd()} />
            <Input type="date" value={newDueDate} onChange={(e) => setNewDueDate(e.target.value)} className="w-[150px] rounded-xl" />
            <Select value={newCategory} onValueChange={(v) => setNewCategory(v as Task["category"])}>
              <SelectTrigger className="w-[130px] rounded-xl"><SelectValue /></SelectTrigger>
              <SelectContent>{CATEGORY_OPTIONS.map((c) => <SelectItem key={c} value={c}><span className="flex items-center gap-2">{CATEGORY_COLORS[c].emoji} {c}</span></SelectItem>)}</SelectContent>
            </Select>
            <Select value={newPriority} onValueChange={(v) => setNewPriority(v as Task["priority"])}>
              <SelectTrigger className="w-[110px] rounded-xl"><SelectValue /></SelectTrigger>
              <SelectContent>{PRIORITY_OPTIONS.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent>
            </Select>
            <Button onClick={handleAdd} disabled={!newTitle.trim()} className="rounded-xl" style={{ background: "var(--gradient-hero)" }}>
              <Plus className="h-4 w-4 mr-1" /> Add Task
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Filter */}
      <div className="flex gap-2 flex-wrap">
        {[
          { key: "all", label: "All", count: tasks.length },
          { key: "pending", label: "Pending", count: tasks.filter(t => t.status === "pending").length },
          { key: "completed", label: "Completed", count: tasks.filter(t => t.status === "completed").length },
          { key: "overdue", label: "Overdue", count: tasks.filter(t => t.status === "overdue").length },
        ].map((f) => (
          <Button key={f.key} variant={filter === f.key ? "default" : "outline"} size="sm" onClick={() => setFilter(f.key)}
            className="rounded-xl" style={filter === f.key ? { background: "var(--gradient-hero)" } : {}}>
            {f.label}
            <span className={`ml-1.5 text-[10px] px-1.5 py-0.5 rounded-full ${filter === f.key ? "bg-primary-foreground/20" : "bg-muted"}`}>{f.count}</span>
          </Button>
        ))}
      </div>

      {/* Task list */}
      <div className="space-y-2">
        {filtered.map((task, i) => {
          const cat = CATEGORY_COLORS[task.category];
          const isEditing = editingId === task.id;
          return (
            <Card key={task.id} className={`animate-fade-in transition-all hover:shadow-sm ${task.status === "completed" ? "opacity-60" : ""}`} style={{ animationDelay: `${i * 0.03}s` }}>
              <CardContent className="p-4 flex items-center gap-3">
                <button className="shrink-0" onClick={() => toggleTask(task.id)}>
                  <div className={`h-6 w-6 rounded-full border-2 flex items-center justify-center transition-all ${task.status === "completed" ? "bg-emerald-500 border-emerald-500 scale-110" : "border-muted-foreground/30 hover:border-primary hover:scale-110"}`}>
                    {task.status === "completed" && <Check className="h-3.5 w-3.5 text-primary-foreground" />}
                  </div>
                </button>
                <div className={`h-8 w-8 rounded-lg ${cat.bg} flex items-center justify-center shrink-0`}>
                  <span className="text-sm">{cat.emoji}</span>
                </div>
                <div className="flex-1 min-w-0">
                  {isEditing ? (
                    <div className="flex items-center gap-2">
                      <Input value={editTitle} onChange={(e) => setEditTitle(e.target.value)} className="h-7 text-sm rounded-lg"
                        onKeyDown={(e) => { if (e.key === "Enter") saveEdit(task.id); if (e.key === "Escape") setEditingId(null); }}
                        autoFocus />
                      <Button size="icon" variant="ghost" className="h-6 w-6" onClick={() => saveEdit(task.id)}><Save className="h-3 w-3" /></Button>
                      <Button size="icon" variant="ghost" className="h-6 w-6" onClick={() => setEditingId(null)}><X className="h-3 w-3" /></Button>
                    </div>
                  ) : (
                    <>
                      <p className={`text-sm font-medium ${task.status === "completed" ? "line-through text-muted-foreground" : ""}`}>{task.title}</p>
                      <div className="flex items-center gap-2 mt-0.5 text-xs text-muted-foreground">
                        <Calendar className="h-3 w-3" />
                        {new Date(task.dueDate).toLocaleDateString()}
                        {task.description && <span>• {task.description.slice(0, 40)}</span>}
                      </div>
                    </>
                  )}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Badge variant="outline" className={`${PRIORITY_STYLES[task.priority]} rounded-lg`}>{task.priority}</Badge>
                  <Badge variant="secondary" className={`${STATUS_STYLES[task.status]} rounded-lg`}>{task.status}</Badge>
                  {!isEditing && (
                    <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-primary h-8 w-8" onClick={() => startEdit(task)}>
                      <Edit2 className="h-3.5 w-3.5" />
                    </Button>
                  )}
                  <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-destructive h-8 w-8" onClick={() => deleteTask(task.id)}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
        {filtered.length === 0 && (
          <div className="text-center py-16 text-muted-foreground">
            <p className="text-lg mb-2">🎉</p>
            <p className="font-medium">No tasks here!</p>
            <p className="text-sm">Add a new task above or tell the AI to create one for you.</p>
          </div>
        )}
      </div>
    </div>
  );
}
