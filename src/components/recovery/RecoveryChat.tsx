import { useState, useRef, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Send, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AddictionType } from "@/lib/recovery-data";

interface Message {
  role: "user" | "assistant";
  content: string;
}

interface RecoveryChatProps {
  addictionType: AddictionType;
  accentText: string;
  borderColor: string;
  emergencyMode?: boolean;
}

const RecoveryChat = ({ addictionType, accentText, borderColor, emergencyMode = false }: RecoveryChatProps) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const { user } = useAuth();

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Auto-resize textarea
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    const lineHeight = 24;
    const maxHeight = lineHeight * 4;
    el.style.height = `${Math.min(el.scrollHeight, maxHeight)}px`;
  }, [input]);

  // Send emergency message automatically
  useEffect(() => {
    if (emergencyMode && messages.length === 0) {
      const emergencyMsg = "I'm about to relapse. I need help right now.";
      sendWithContent(emergencyMsg);
    }
  }, [emergencyMode]);

  const sendWithContent = async (content: string) => {
    if (!content.trim() || loading || !user) return;

    const userMsg: Message = { role: "user", content: content.trim() };
    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setLoading(true);

    try {
      let currentSessionId = sessionId;
      if (!currentSessionId) {
        const { data: session } = await supabase
          .from('recovery_chat_sessions')
          .insert({
            user_id: user.id,
            addiction_type: addictionType,
            title: content.trim().slice(0, 50),
          } as any)
          .select()
          .single();
        if (session) {
          currentSessionId = session.id;
          setSessionId(session.id);
        }
      }

      if (currentSessionId) {
        await supabase.from('recovery_messages').insert({
          session_id: currentSessionId,
          role: 'user',
          content: content.trim(),
        } as any);
      }

      const { data, error } = await supabase.functions.invoke('recovery-chat', {
        body: {
          messages: updatedMessages.map(m => ({ role: m.role, content: m.content })),
          addictionType,
        },
      });

      if (error) throw error;

      const assistantMsg: Message = { role: "assistant", content: data.reply };
      setMessages(prev => [...prev, assistantMsg]);

      if (currentSessionId) {
        await supabase.from('recovery_messages').insert({
          session_id: currentSessionId,
          role: 'assistant',
          content: data.reply,
        } as any);
      }
    } catch {
      setMessages(prev => [...prev, { role: "assistant", content: "I'm having trouble connecting right now 💜 Please try again." }]);
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = async () => {
    await sendWithContent(input);
    setInput("");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className={`bg-card/60 backdrop-blur-sm border ${borderColor} rounded-2xl flex flex-col h-[400px]`}>
      <div className="p-4 border-b border-border/30">
        <h3 className={`font-semibold ${accentText} text-sm`}>
          {emergencyMode ? "🚨 Emergency Support" : "Recovery Companion"}
        </h3>
        <p className="text-xs text-muted-foreground">Your safe space to talk</p>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.length === 0 && !emergencyMode && (
          <p className="text-sm text-muted-foreground text-center py-8">
            Hey, I'm here for you. Say anything — no judgment, ever 💜
          </p>
        )}
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm whitespace-pre-wrap break-words overflow-hidden shadow-sm ${
              msg.role === 'user'
                ? 'bg-primary text-primary-foreground rounded-br-md'
                : 'bg-muted/40 text-foreground rounded-bl-md'
            }`}>
              {msg.content}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-muted/40 rounded-2xl rounded-bl-md px-4 py-3 flex gap-1">
              <span className="typing-dot" />
              <span className="typing-dot" style={{ animationDelay: "0.15s" }} />
              <span className="typing-dot" style={{ animationDelay: "0.3s" }} />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-3 border-t border-border/30">
        <form
          onSubmit={e => { e.preventDefault(); sendMessage(); }}
          className="flex gap-2 items-end"
        >
          <textarea
            ref={textareaRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type your message..."
            className="flex-1 bg-background/50 border border-border/50 rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-ring min-h-[40px] max-h-[96px] overflow-y-auto"
            disabled={loading}
            rows={1}
          />
          <Button type="submit" size="icon" disabled={loading || !input.trim()} className="flex-shrink-0">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          </Button>
        </form>
      </div>
    </div>
  );
};

export default RecoveryChat;
