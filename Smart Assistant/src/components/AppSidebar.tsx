import { MessageSquare, LayoutDashboard, CheckSquare, FileText, Bot, ChevronLeft, Sparkles } from "lucide-react";
import { NavLink } from "@/components/NavLink";
import { useLocation } from "react-router-dom";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";

const navItems = [
  { title: "Chat", url: "/", icon: MessageSquare, color: "text-blue-400", description: "Talk to your AI" },
  { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard, color: "text-violet-400", description: "Life overview" },
  { title: "Tasks", url: "/tasks", icon: CheckSquare, color: "text-amber-400", description: "Bills & reminders" },
  { title: "Documents", url: "/documents", icon: FileText, color: "text-emerald-400", description: "Your files" },
];

export function AppSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const location = useLocation();

  return (
    <Sidebar collapsible="icon" className="border-r-0" style={{ background: "var(--gradient-sidebar)" }}>
      <SidebarHeader className="p-4 pb-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl shadow-lg" style={{ background: "var(--gradient-hero)" }}>
            <Sparkles className="h-5 w-5 text-sidebar-primary-foreground" />
          </div>
          {!collapsed && (
            <div className="animate-slide-in">
              <h2 className="text-sm font-bold text-sidebar-accent-foreground tracking-tight">Smart Assistant</h2>
              <p className="text-[11px] text-sidebar-foreground/60">AI-Powered Life Manager</p>
            </div>
          )}
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          {!collapsed && <SidebarGroupLabel className="text-sidebar-foreground/40 text-[10px] uppercase tracking-widest px-4 mb-1">Navigation</SidebarGroupLabel>}
          <SidebarGroupContent>
            <SidebarMenu className="space-y-1 px-2">
              {navItems.map((item) => {
                const isActive = item.url === "/" ? location.pathname === "/" : location.pathname.startsWith(item.url);
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild tooltip={item.title}>
                      <NavLink
                        to={item.url}
                        end={item.url === "/"}
                        className={`flex items-center gap-3 rounded-lg px-3 py-2.5 transition-all duration-200 ${isActive ? "nav-item-active bg-sidebar-accent text-sidebar-accent-foreground" : "text-sidebar-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground"}`}
                        activeClassName=""
                      >
                        <item.icon className={`h-4 w-4 shrink-0 ${isActive ? item.color : ""}`} />
                        {!collapsed && (
                          <div className="flex flex-col">
                            <span className="text-sm font-medium">{item.title}</span>
                            <span className="text-[10px] opacity-50">{item.description}</span>
                          </div>
                        )}
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Agent Status */}
        {!collapsed && (
          <SidebarGroup className="mt-6">
            <SidebarGroupLabel className="text-sidebar-foreground/40 text-[10px] uppercase tracking-widest px-4 mb-2">Active Agents</SidebarGroupLabel>
            <div className="px-4 space-y-2">
              {[
                { name: "Knowledge", color: "bg-blue-500" },
                { name: "Finance", color: "bg-emerald-500" },
                { name: "Planner", color: "bg-amber-500" },
                { name: "Health", color: "bg-rose-500" },
              ].map((agent) => (
                <div key={agent.name} className="flex items-center gap-2 text-[11px] text-sidebar-foreground/60">
                  <div className={`h-1.5 w-1.5 rounded-full ${agent.color} animate-pulse`} />
                  {agent.name}
                </div>
              ))}
            </div>
          </SidebarGroup>
        )}
      </SidebarContent>

      <SidebarFooter className="p-3">
        <SidebarTrigger className="w-full justify-center rounded-lg text-sidebar-foreground/50 hover:text-sidebar-accent-foreground hover:bg-sidebar-accent/50 transition-colors">
          <ChevronLeft className={`h-4 w-4 transition-transform duration-300 ${collapsed ? "rotate-180" : ""}`} />
        </SidebarTrigger>
      </SidebarFooter>
    </Sidebar>
  );
}
