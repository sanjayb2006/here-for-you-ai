import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { MessageCircle, Plus, ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { format, isToday, isYesterday, isThisWeek } from "date-fns";

interface ChatSession {
  id: string;
  persona: string;
  title: string | null;
  created_at: string;
}

interface ChatHistoryProps {
  currentSessionId: string | null;
  onSelectSession: (sessionId: string) => void;
  onNewChat: () => void;
}

const personaEmoji: Record<string, string> = {
  friend: "🤗",
  parent: "🤱",
  therapist: "🧘",
};

const groupSessions = (sessions: ChatSession[]) => {
  const groups: { label: string; sessions: ChatSession[] }[] = [
    { label: "Today", sessions: [] },
    { label: "Yesterday", sessions: [] },
    { label: "This Week", sessions: [] },
    { label: "Earlier", sessions: [] },
  ];

  sessions.forEach((s) => {
    const date = new Date(s.created_at);
    if (isToday(date)) groups[0].sessions.push(s);
    else if (isYesterday(date)) groups[1].sessions.push(s);
    else if (isThisWeek(date)) groups[2].sessions.push(s);
    else groups[3].sessions.push(s);
  });

  return groups.filter((g) => g.sessions.length > 0);
};

const ChatHistory = ({ currentSessionId, onSelectSession, onNewChat }: ChatHistoryProps) => {
  const { user } = useAuth();
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    if (user) fetchSessions();
  }, [user]);

  const fetchSessions = async () => {
    const { data } = await supabase
      .from("chat_sessions")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(50);
    setSessions((data as ChatSession[]) || []);
    setLoading(false);
  };

  // Refresh when currentSessionId changes (new session created)
  useEffect(() => {
    if (currentSessionId && user) fetchSessions();
  }, [currentSessionId]);

  if (collapsed) {
    return (
      <div className="flex flex-col items-center py-3 px-1 border-r border-border bg-card/50 gap-2">
        <Button variant="ghost" size="icon" onClick={() => setCollapsed(false)}>
          <ChevronRight className="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="icon" onClick={onNewChat}>
          <Plus className="h-4 w-4" />
        </Button>
      </div>
    );
  }

  const grouped = groupSessions(sessions);

  return (
    <div className="w-64 flex flex-col border-r border-border bg-card/50">
      <div className="p-3 flex items-center justify-between border-b border-border">
        <span className="text-sm font-medium text-foreground">History</span>
        <div className="flex gap-1">
          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={onNewChat}>
            <Plus className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setCollapsed(true)}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
        </div>
      </div>
      <ScrollArea className="flex-1">
        {loading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
          </div>
        ) : sessions.length === 0 ? (
          <p className="text-xs text-muted-foreground text-center py-8">No conversations yet</p>
        ) : (
          <div className="p-2 space-y-3">
            {grouped.map((group) => (
              <div key={group.label}>
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground px-2 mb-1">
                  {group.label}
                </p>
                {group.sessions.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => onSelectSession(s.id)}
                    className={`w-full text-left px-2 py-1.5 rounded-lg text-xs transition-colors ${
                      currentSessionId === s.id
                        ? "bg-primary/15 text-primary"
                        : "hover:bg-muted text-foreground"
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <span>{personaEmoji[s.persona] || "💬"}</span>
                      <span className="truncate flex-1">
                        {s.title || "New chat"}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            ))}
          </div>
        )}
      </ScrollArea>
    </div>
  );
};

export default ChatHistory;
