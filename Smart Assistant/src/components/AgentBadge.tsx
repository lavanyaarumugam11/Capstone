import { AGENT_INFO, type AgentType } from "@/lib/mock-data";
import { Brain, BookOpen, DollarSign, Calendar, HeartPulse } from "lucide-react";

const AGENT_ICONS: Record<AgentType, React.ElementType> = {
  router: Brain,
  knowledge: BookOpen,
  finance: DollarSign,
  planner: Calendar,
  health: HeartPulse,
};

export function AgentBadge({ agent }: { agent: AgentType }) {
  const info = AGENT_INFO[agent];
  const Icon = AGENT_ICONS[agent];
  return (
    <span className={`agent-badge ${info.color} border`}>
      <span className={`h-1.5 w-1.5 rounded-full bg-gradient-to-r ${info.gradient}`} />
      <Icon className="h-3 w-3" />
      {info.label} Agent
    </span>
  );
}
