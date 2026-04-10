import { useState, useRef } from "react";
import { Upload, FileText, Trash2, Search, Sparkles, FolderOpen, Download, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useApp } from "@/context/AppContext";
import { toast } from "@/hooks/use-toast";

const CATEGORY_COLORS: Record<string, { gradient: string; icon: string }> = {
  Housing: { gradient: "from-blue-500 to-cyan-500", icon: "🏠" },
  Finance: { gradient: "from-emerald-500 to-teal-500", icon: "💰" },
  Health: { gradient: "from-rose-500 to-pink-500", icon: "🏥" },
  Insurance: { gradient: "from-amber-500 to-orange-500", icon: "🛡️" },
  General: { gradient: "from-violet-500 to-purple-500", icon: "📁" },
};

export default function DocumentsPage() {
  const { documents, addDocument, deleteDocument } = useApp();
  const [search, setSearch] = useState("");
  const [dragOver, setDragOver] = useState(false);
  const [previewDoc, setPreviewDoc] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filtered = documents.filter((d) =>
    d.name.toLowerCase().includes(search.toLowerCase()) ||
    d.category.toLowerCase().includes(search.toLowerCase())
  );

  const handleFiles = (files: FileList | null) => {
    if (!files?.length) return;
    Array.from(files).forEach((file) => {
      const ext = file.name.split(".").pop()?.toUpperCase() || "FILE";
      addDocument({
        name: file.name,
        type: ext,
        size: file.size > 1048576 ? `${(file.size / 1048576).toFixed(1)} MB` : `${(file.size / 1024).toFixed(0)} KB`,
        uploadedAt: new Date().toISOString().split("T")[0],
        category: "General",
      });
    });
  };

  const handleDownload = (doc: { name: string }) => {
    // Create a mock text file for download to simulate the feature
    const blob = new Blob([`This is a simulated download of: ${doc.name}\n\nIn a real application, this would download the actual document from Azure Blob Storage.`], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = doc.name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast({ title: "📥 Download started", description: doc.name });
  };

  const handlePreview = (doc: { name: string; id: string }) => {
    setPreviewDoc(previewDoc === doc.id ? null : doc.id);
    toast({ title: "👁️ Preview", description: `Viewing ${doc.name}` });
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-6">
      {/* Hidden file input */}
      <input ref={fileInputRef} type="file" className="hidden" multiple accept=".pdf,.txt,.docx,.doc,.csv,.xlsx,.png,.jpg" onChange={(e) => { handleFiles(e.target.files); e.target.value = ""; }} />

      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Sparkles className="h-6 w-6 text-violet-500" />
          <span className="gradient-text">Documents</span>
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          {documents.length} files uploaded • AI-searchable via RAG pipeline
        </p>
      </div>

      {/* Upload zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => { e.preventDefault(); setDragOver(false); handleFiles(e.dataTransfer.files); }}
        className={`relative overflow-hidden border-2 border-dashed rounded-2xl p-10 text-center transition-all cursor-pointer group ${dragOver ? "border-primary bg-primary/5 scale-[1.01]" : "border-border hover:border-primary/50"}`}
        onClick={() => fileInputRef.current?.click()}
      >
        <div className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity`} style={{ background: "linear-gradient(135deg, hsl(217 91% 60% / 0.03), hsl(262 83% 58% / 0.03))" }} />
        <div className="relative">
          <div className="h-14 w-14 rounded-2xl mx-auto mb-4 flex items-center justify-center" style={{ background: "var(--gradient-hero)" }}>
            <Upload className="h-6 w-6 text-primary-foreground" />
          </div>
          <p className="text-sm font-semibold">Drop files here or click to upload</p>
          <p className="text-xs text-muted-foreground mt-1">PDF, TXT, DOCX, CSV, images • Processed via RAG pipeline</p>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search documents by name or category..." className="pl-10 rounded-xl" />
      </div>

      {/* Stats */}
      <div className="flex gap-4 text-sm">
        <span className="text-muted-foreground"><strong className="text-foreground">{documents.length}</strong> documents</span>
        <span className="text-muted-foreground">•</span>
        <span className="text-muted-foreground"><strong className="text-foreground">{new Set(documents.map(d => d.category)).size}</strong> categories</span>
        <span className="text-muted-foreground">•</span>
        <span className="text-muted-foreground"><strong className="text-foreground">{filtered.length}</strong> shown</span>
      </div>

      {/* Document list */}
      <div className="space-y-2">
        {filtered.map((doc, i) => {
          const cat = CATEGORY_COLORS[doc.category] || CATEGORY_COLORS.General;
          const isPreview = previewDoc === doc.id;
          return (
            <div key={doc.id}>
              <Card className={`animate-fade-in overflow-hidden hover:shadow-sm transition-all group ${isPreview ? "ring-2 ring-primary/30" : ""}`} style={{ animationDelay: `${i * 0.05}s` }}>
                <CardContent className="p-4 flex items-center gap-4">
                  <div className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${cat.gradient} shrink-0 shadow-sm`}>
                    <span className="text-lg">{cat.icon}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate group-hover:text-primary transition-colors">{doc.name}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{doc.size} • Uploaded {new Date(doc.uploadedAt).toLocaleDateString()}</p>
                  </div>
                  <Badge className={`bg-gradient-to-r ${cat.gradient} text-primary-foreground border-0 rounded-lg`}>{doc.category}</Badge>
                  <Badge variant="outline" className="rounded-lg">{doc.type}</Badge>
                  <div className="flex items-center gap-1 shrink-0">
                    <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-primary h-8 w-8" onClick={() => handlePreview(doc)} title="Preview">
                      <Eye className="h-3.5 w-3.5" />
                    </Button>
                    <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-primary h-8 w-8" onClick={() => handleDownload(doc)} title="Download">
                      <Download className="h-3.5 w-3.5" />
                    </Button>
                    <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-destructive h-8 w-8" onClick={() => deleteDocument(doc.id)} title="Delete">
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
              {isPreview && (
                <div className="mx-4 mt-1 mb-2 p-4 rounded-xl bg-muted/50 border text-sm animate-fade-in">
                  <p className="font-medium mb-2">📄 Document Preview — {doc.name}</p>
                  <p className="text-muted-foreground text-xs">
                    {doc.category === "Housing" && "This lease agreement outlines the terms and conditions of your rental property, including monthly rent amount, due dates, late fee policies, maintenance responsibilities, and lease renewal options."}
                    {doc.category === "Finance" && "This financial document contains your income details, deductions, tax credits, and filing information. It includes W-2 forms, 1099 statements, and itemized deductions."}
                    {doc.category === "Health" && "This health insurance policy details your coverage including annual checkups, dental cleanings (2x/year), vision tests, deductible ($500), and copay information."}
                    {doc.category === "Insurance" && "This insurance certificate confirms your active coverage, premium details, policy number, and coverage limits. It includes roadside assistance and comprehensive coverage."}
                    {doc.category === "General" && "This document has been uploaded and indexed in the RAG pipeline. You can ask the AI assistant questions about its contents."}
                  </p>
                  <Button variant="ghost" size="sm" className="mt-2 text-xs" onClick={() => setPreviewDoc(null)}>Close preview</Button>
                </div>
              )}
            </div>
          );
        })}
        {filtered.length === 0 && (
          <div className="text-center py-16 text-muted-foreground">
            <FolderOpen className="h-12 w-12 mx-auto mb-3 text-muted-foreground/50" />
            <p className="font-medium">No documents found</p>
            <p className="text-sm">Upload a file or adjust your search.</p>
          </div>
        )}
      </div>
    </div>
  );
}
