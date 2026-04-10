import React, { createContext, useContext, useState, useCallback } from "react";
import { type Task, type Document, MOCK_TASKS, MOCK_DOCUMENTS } from "@/lib/mock-data";
import { toast } from "@/hooks/use-toast";

interface AppState {
  tasks: Task[];
  documents: Document[];
  addTask: (task: Omit<Task, "id">) => Task;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  toggleTask: (id: string) => void;
  addDocument: (doc: Omit<Document, "id">) => Document;
  deleteDocument: (id: string) => void;
  getTasksByStatus: (status: Task["status"]) => Task[];
  getOverdueTasks: () => Task[];
  getPendingBills: () => Task[];
}

const AppContext = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [tasks, setTasks] = useState<Task[]>(MOCK_TASKS);
  const [documents, setDocuments] = useState<Document[]>(MOCK_DOCUMENTS);

  const addTask = useCallback((taskData: Omit<Task, "id">) => {
    const task: Task = { ...taskData, id: Date.now().toString() + Math.random().toString(36).slice(2) };
    setTasks((prev) => [task, ...prev]);
    toast({ title: "✅ Task created", description: task.title });
    return task;
  }, []);

  const updateTask = useCallback((id: string, updates: Partial<Task>) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...updates } : t)));
  }, []);

  const deleteTask = useCallback((id: string) => {
    setTasks((prev) => {
      const task = prev.find((t) => t.id === id);
      if (task) toast({ title: "🗑️ Task deleted", description: task.title });
      return prev.filter((t) => t.id !== id);
    });
  }, []);

  const toggleTask = useCallback((id: string) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        const newStatus = t.status === "completed" ? "pending" : "completed";
        toast({
          title: newStatus === "completed" ? "✅ Task completed!" : "🔄 Task reopened",
          description: t.title,
        });
        return { ...t, status: newStatus };
      })
    );
  }, []);

  const addDocument = useCallback((docData: Omit<Document, "id">) => {
    const doc: Document = { ...docData, id: Date.now().toString() + Math.random().toString(36).slice(2) };
    setDocuments((prev) => [doc, ...prev]);
    toast({ title: "📄 Document uploaded", description: doc.name });
    return doc;
  }, []);

  const deleteDocument = useCallback((id: string) => {
    setDocuments((prev) => {
      const doc = prev.find((d) => d.id === id);
      if (doc) toast({ title: "🗑️ Document removed", description: doc.name });
      return prev.filter((d) => d.id !== id);
    });
  }, []);

  const getTasksByStatus = useCallback((status: Task["status"]) => tasks.filter((t) => t.status === status), [tasks]);
  const getOverdueTasks = useCallback(() => tasks.filter((t) => t.status === "overdue"), [tasks]);
  const getPendingBills = useCallback(() => tasks.filter((t) => t.category === "bill" && t.status !== "completed"), [tasks]);

  return (
    <AppContext.Provider value={{ tasks, documents, addTask, updateTask, deleteTask, toggleTask, addDocument, deleteDocument, getTasksByStatus, getOverdueTasks, getPendingBills }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
