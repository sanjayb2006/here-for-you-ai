import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Link } from "react-router-dom";
import { ArrowLeft, Send } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import ChatHistory from "@/components/chat/ChatHistory";
import AnimatedBackground from "@/components/AnimatedBackground";
import { useOnboarding } from "@/hooks/useOnboarding";

type Message = { role: "user" | "assistant"; content: string };
type BotType = "friend" | "parent" | "therapist";

const botConfig = {
  friend: {
    name: "Caring Friend",
    greeting: "Hi there! 👋 I'm Wah, your mindspace companion. I'm here to listen and support you. How are you feeling today?",
    emoji: "💙",
    color: "from-secondary to-blue-400",
    accent: "border-secondary/40",
    desc: "I'm here to listen, no judgment",
  },
  parent: {
    name: "Loving Parent",
    greeting: "Hello sweetheart 💜 I'm here for you, just like a parent would be. You can share anything with me. How are you doing today?",
    emoji: "💛",
    color: "from-amber-500 to-orange-400",
    accent: "border-amber-500/40",
    desc: "You're safe here, always",
  },
  therapist: {
    name: "Friendly Therapist",
    greeting: "Welcome 🌿 I'm here to provide a safe, supportive space for you. Let's work through things together. What's on your mind today?",
    emoji: "💚",
    color: "from-emerald-500 to-teal-400",
    accent: "border-emerald-500/40",
    desc: "Let's work through this together",
  },
};

const Chat = () => {
  const { user } = useAuth();
  const { onboarding } = useOnboarding();

  const getInitialPersona = (): BotType => {
    if (onboarding?.chosen_persona && onboarding.chosen_persona in botConfig) {
      return onboarding.chosen_persona as BotType;
    }
    return "friend";
  };

  const getInitialGreeting = (type: BotType): string => {
    if (onboarding?.current_feeling) {
      const feeling = onboarding.current_feeling.toLowerCase();
      const name = botConfig[type].name;
      return `Hey, I heard you're feeling ${feeling} today. I'm ${name} — I'm here for you. Want to talk about what's going on? 💜`;
    }
    return botConfig[type].greeting;
  };

  const initialPersona = getInitialPersona();
  const [botType, setBotType] = useState<BotType>(initialPersona);
  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", content: getInitialGreeting(initialPersona) },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [isReadOnly, setIsReadOnly] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const scrollToBottom = () => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  useEffect(() => { scrollToBottom(); }, [messages]);

  const createSession = async (persona: BotType): Promise<string> => {
    const { data, error } = await supabase.from("chat_sessions").insert({ user_id: user!.id, persona }).select("id").single();
    if (error) throw error;
    return data.id;
  };

  const saveMessage = async (sid: string, role: string, content: string) => {
    await supabase.from("messages").insert({ session_id: sid, role, content });
  };

  const updateSessionTitle = async (sid: string, title: string) => {
    await supabase.from("chat_sessions").update({ title }).eq("id", sid);
  };

  const handleBotChange = (newBotType: BotType) => {
    setBotType(newBotType);
    setSessionId(null);
    setIsReadOnly(false);
    setMessages([{ role: "assistant", content: botConfig[newBotType].greeting }]);
  };

  const handleNewChat = () => {
    setSessionId(null);
    setIsReadOnly(false);
    setMessages([{ role: "assistant", content: botConfig[botType].greeting }]);
  };

  const handleSelectSession = async (sid: string) => {
    const { data: sessionData } = await supabase.from("chat_sessions").select("persona").eq("id", sid).single();
    const { data: msgs } = await supabase.from("messages").select("role, content").eq("session_id", sid).order("created_at", { ascending: true });
    if (sessionData) setBotType(sessionData.persona as BotType);
    setSessionId(sid);
    setIsReadOnly(true);
    setMessages((msgs as Message[]) || []);
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading || isReadOnly) return;
    const userMessage = input.trim();
    setInput("");

    let sid = sessionId;
    if (!sid) {
      try {
        sid = await createSession(botType);
        setSessionId(sid);
        await saveMessage(sid, "assistant", botConfig[botType].greeting);
      } catch {
        toast({ title: "Error", description: "Failed to start session", variant: "destructive" });
        return;
      }
    }

    setMessages((prev) => [...prev, { role: "user", content: userMessage }]);
    setIsLoading(true);
    await saveMessage(sid, "user", userMessage);

    if (messages.length <= 1) {
      const title = userMessage.length > 40 ? userMessage.slice(0, 40) + "…" : userMessage;
      updateSessionTitle(sid, title);
    }

    try {
      const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/wah-chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}` },
        body: JSON.stringify({ messages: [...messages, { role: "user", content: userMessage }], botType }),
      });
      if (!response.ok) throw new Error("Failed to get response");
      const data = await response.json();
      setMessages((prev) => [...prev, { role: "assistant", content: data.reply }]);
      await saveMessage(sid, "assistant", data.reply);
    } catch {
      toast({ title: "Connection Error", description: "I'm having trouble connecting right now. Please try again.", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  return (
    <div className="h-screen flex bg-background relative page-enter">
      <AnimatedBackground subtle />
      <ChatHistory currentSessionId={sessionId} onSelectSession={handleSelectSession} onNewChat={handleNewChat} />
      <div className="flex-1 flex flex-col min-w-0 relative z-10">
        {/* Header */}
        <div className="bg-card/60 backdrop-blur-md border-b border-border/50 p-4">
          <div className="max-w-4xl mx-auto flex items-center justify-between">
            <Link to="/"><Button variant="ghost" size="sm"><ArrowLeft className="mr-2 h-4 w-4" />Home</Button></Link>
            <div className="text-center flex-1">
              <h2 className="font-semibold text-lg bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                Chat with Wah 💜
              </h2>
              {isReadOnly && <p className="text-xs text-muted-foreground">Viewing past conversation</p>}
            </div>
            <div className="w-24" />
          </div>

          {!isReadOnly && (
            <div className="max-w-4xl mx-auto mt-3 flex gap-2 justify-center flex-wrap">
              {(Object.keys(botConfig) as BotType[]).map((type) => (
                <button
                  key={type}
                  onClick={() => handleBotChange(type)}
                  className={`float-card flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm transition-all ${
                    botType === type
                      ? `bg-gradient-to-r ${botConfig[type].color} text-primary-foreground border-transparent shadow-lg`
                      : `bg-card/60 ${botConfig[type].accent} hover:bg-card`
                  }`}
                >
                  <span className="text-lg">{botConfig[type].emoji}</span>
                  <div className="text-left">
                    <div className="font-medium text-xs">{botConfig[type].name}</div>
                    {botType === type && <div className="text-[10px] opacity-80">{botConfig[type].desc}</div>}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4">
          <div className="max-w-4xl mx-auto space-y-4">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex ${message.role === "user" ? "justify-end" : "justify-start"} animate-in fade-in slide-in-from-bottom-2 duration-500`}
              >
                <div className={`max-w-[80%] md:max-w-[70%] rounded-3xl px-5 py-3 ${
                  message.role === "user"
                    ? "bg-gradient-to-r from-primary to-secondary text-primary-foreground shadow-lg shadow-primary/20"
                    : "bg-card/80 backdrop-blur-sm border border-border/50 shadow-md"
                }`}>
                  <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start animate-in fade-in duration-500">
                <div className="bg-card/80 backdrop-blur-sm border border-border/50 rounded-3xl px-5 py-4 shadow-md">
                  <div className="flex items-center gap-1">
                    <span className="typing-dot" />
                    <span className="typing-dot" />
                    <span className="typing-dot" />
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Input */}
        {!isReadOnly && (
          <div className="bg-card/60 backdrop-blur-md border-t border-border/50 p-4">
            <div className="max-w-4xl mx-auto flex gap-3">
              <div className="flex-1 input-glow rounded-full">
                <Input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Share what's on your mind..."
                  className="rounded-full border-border/50 bg-background/50 px-5"
                  disabled={isLoading}
                />
              </div>
              <Button
                onClick={handleSend}
                disabled={!input.trim() || isLoading}
                size="icon"
                className="rounded-full bg-gradient-to-r from-primary to-secondary hover:opacity-90 shadow-lg shadow-primary/30 h-10 w-10"
              >
                <Send className="h-5 w-5" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Chat;
