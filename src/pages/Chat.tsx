import { SupportPanel, SupportLink } from "@/components/Support";
import { chatSupport, withholdReply, SupportRequired, type SupportKind } from "@/lib/support";
import { Dialog, DialogContent, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { AiGate } from "@/components/AiPermissions";
import { requestAi, aiErrorText } from "@/lib/request-ai";
import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Link, useLocation } from "react-router-dom";
import { History, ArrowLeft, Send } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import ChatHistory from "@/components/chat/ChatHistory";
import AnimatedBackground from "@/components/AnimatedBackground";

type Message = { role: "user" | "assistant"; content: string };
type BotType = "friend" | "parent" | "therapist";

const botConfig = {
  friend: {
    name: "Caring Friend",
    greeting: "Hi there! 👋 I'm WAH, an AI companion. I'm here to listen and support you. How are you feeling today?",
    emoji: "💙",
    color: "from-secondary to-blue-400",
    accent: "border-secondary/40",
    desc: "I'm here to listen, no judgment",
  },
  parent: {
    name: "Gentle Mentor",
    greeting: "Hi, I’m WAH, an AI companion. We can take this slowly. How are you doing today?",
    emoji: "💛",
    color: "from-amber-500 to-orange-400",
    accent: "border-amber-500/40",
    desc: "We can take this slowly",
  },
  therapist: {
    name: "Reflective Guide",
    greeting: "Welcome. I’m WAH, an AI companion. What would you like to reflect on?",
    emoji: "💚",
    color: "from-emerald-500 to-teal-400",
    accent: "border-emerald-500/40",
    desc: "Let's work through this together",
  },
};

const Chat = () => {
  const { user } = useAuth();
  const requested = useLocation().state?.persona;
  const initial: BotType = requested === "parent" || requested === "therapist" ? requested : "friend";
  const [botType, setBotType] = useState<BotType>(initial);
  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", content: botConfig[initial].greeting },
  ]);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [support, setSupport] = useState<SupportKind | null>(null);
  const [localChat, setLocalChat] = useState(false);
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
    const { error } = await supabase.from("messages").insert({ session_id: sid, role, content });
    if (error) throw error;
  };

  const updateSessionTitle = async (sid: string, title: string) => {
    await supabase.from("chat_sessions").update({ title }).eq("id", sid);
  };

  const handleBotChange = (newBotType: BotType) => {
    if (isLoading) return;
    setSupport(null);
    setInput("");
    setBotType(newBotType);
    setSessionId(null);
    setIsReadOnly(false);
    setMessages([{ role: "assistant", content: botConfig[newBotType].greeting }]);
  };

  const handleNewChat = () => {
    if (isLoading) return;
    setSupport(null);
    setHistoryOpen(false);
    setInput("");
    setSessionId(null);
    setIsReadOnly(false);
    setMessages([{ role: "assistant", content: botConfig[botType].greeting }]);
  };

  const handleSelectSession = async (sid: string) => {
    if (isLoading) return;
    setSupport(null);
    setHistoryOpen(false);
    setIsLoading(true);
    try {
      const [session, history] = await Promise.all([
        supabase.from("chat_sessions").select("persona").eq("id", sid).single(),
        supabase.from("messages").select("role, content").eq("session_id", sid).order("created_at", { ascending: true }),
      ]);
      if (session.error || history.error || !session.data) throw new Error();
      const persona = session.data.persona;
      setBotType(persona === "parent" || persona === "therapist" ? persona : "friend");
      setSessionId(sid);
      setIsReadOnly(true);
      setInput("");
      setMessages(((history.data as Message[]) || []).map(message =>
        message.role === "assistant" && withholdReply(message.content)
          ? { ...message, content: "WAH hid this earlier AI reply because it may be unreliable." }
          : message));
    } catch {
      toast({ title: "Could not load this conversation.", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading || isReadOnly || !user) return;
    const userMessage = input.trim();
    const kind = chatSupport(userMessage, messages, support);
    setSupport(kind);
    setLocalChat(Boolean(kind));
    if (kind) {
      setInput("");
      return;
    }
    setIsLoading(true);
    let sid = sessionId;
    let saved = false;
    try {
      if (!sid) {
        sid = await createSession(botType);
        setSessionId(sid);
        await saveMessage(sid, "assistant", botConfig[botType].greeting);
      }
      await saveMessage(sid, "user", userMessage);
      saved = true;
      setInput("");
      const next: Message[] = [...messages, { role: "user", content: userMessage }];
      setMessages(next);
      if (messages.length <= 1) void updateSessionTitle(sid, "Chat · " + new Date().toLocaleString());
      const reply = await requestAi(user.id, "chat", botType, next);
      setMessages([...next, { role: "assistant", content: reply }]);
      const { error } = await supabase.from("messages").insert({ session_id: sid, role: "assistant", content: reply });
      if (error) toast({ title: "The reply could not be saved.", variant: "destructive" });
    } catch (e) {
      if (e instanceof SupportRequired) {
        setSupport(e.kind);
        return;
      }
      toast({ title: saved ? "Message saved" : "Message not saved",
        description: saved ? aiErrorText(e) : "Please try again.", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  return (
    <div className="h-[100dvh] flex bg-background relative page-enter">
      <AnimatedBackground subtle />
      <div className="hidden md:flex">
        <ChatHistory currentSessionId={sessionId} onSelectSession={handleSelectSession} onNewChat={handleNewChat} />
      </div>
      <div className="flex-1 flex flex-col min-w-0 relative z-10">
        {/* Header */}
        <div className="bg-card/60 backdrop-blur-md border-b border-border/50 p-3 md:p-4">
          <div className="max-w-4xl mx-auto flex flex-wrap items-center justify-between">
            <Link to="/" aria-label="Home"><Button variant="ghost" size="sm"><ArrowLeft className="mr-2 h-4 w-4" /><span className="hidden sm:inline">Home</span></Button></Link>
            <Dialog open={historyOpen} onOpenChange={setHistoryOpen}>
              <DialogTrigger asChild>
                <Button className="md:hidden" variant="ghost" size="icon" disabled={isLoading} aria-label="Chat history">
                  <History className="h-5 w-5" />
                </Button>
              </DialogTrigger>
              <DialogContent className="w-[94vw] max-h-[85dvh] overflow-y-auto">
                <DialogTitle>Chat history</DialogTitle>
                <DialogDescription>Choose a conversation to read it.</DialogDescription>
                <ChatHistory currentSessionId={sessionId} onSelectSession={handleSelectSession} onNewChat={handleNewChat} />
              </DialogContent>
            </Dialog>
            <div className="text-center flex-1">
              <h2 className="font-semibold text-base md:text-lg bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                WAH · AI chat
              </h2>
              {isReadOnly && <p className="text-xs text-muted-foreground">Viewing past conversation</p>}
            </div>
            <SupportLink />
            <Button variant="ghost" size="sm" onClick={handleNewChat} disabled={isLoading}>New chat</Button>
          </div>

          {!isReadOnly && (
            <div className="max-w-4xl mx-auto mt-2 md:mt-3 flex gap-1.5 md:gap-2 justify-center flex-wrap">
              {(Object.keys(botConfig) as BotType[]).map((type) => (
                <button
                  key={type}
                  onClick={() => handleBotChange(type)}
                  className={`flex items-center gap-1.5 md:gap-2 px-3 md:px-4 py-1.5 md:py-2.5 rounded-full md:rounded-xl border text-xs md:text-sm transition-all ${
                    botType === type
                      ? `bg-gradient-to-r ${botConfig[type].color} text-primary-foreground border-transparent shadow-lg`
                      : `bg-card/60 ${botConfig[type].accent} hover:bg-card`
                  }`}
                >
                  <span className="text-sm md:text-lg">{botConfig[type].emoji}</span>
                  <span className="font-medium md:hidden">{botConfig[type].name}</span>
                  <div className="text-left hidden md:block">
                    <div className="font-medium text-xs">{botConfig[type].name}</div>
                    {botType === type && <div className="text-[10px] opacity-80">{botConfig[type].desc}</div>}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-3 md:p-4">
          <div className="max-w-4xl mx-auto space-y-3 md:space-y-4">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex ${message.role === "user" ? "justify-end" : "justify-start"} animate-in fade-in slide-in-from-bottom-2 duration-500`}
              >
                <div className={`max-w-[80%] md:max-w-[70%] rounded-2xl md:rounded-3xl px-4 md:px-5 py-2.5 md:py-3 ${
                  message.role === "user"
                    ? "bg-gradient-to-r from-primary to-secondary text-primary-foreground shadow-lg shadow-primary/20"
                    : "bg-card/80 backdrop-blur-sm border border-border/50 shadow-md"
                }`}>
                  <p className="text-sm leading-relaxed whitespace-pre-wrap break-words overflow-hidden">{message.content}</p>
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start animate-in fade-in duration-500">
                <div className="bg-card/80 backdrop-blur-sm border border-border/50 rounded-2xl md:rounded-3xl px-4 md:px-5 py-3 md:py-4 shadow-md">
                  <div className="flex items-center gap-1">
                    <span className="typing-dot" />
                    <span className="typing-dot" />
                    <span className="typing-dot" />
                  </div>
                </div>
              </div>
            )}
            {support && <SupportPanel kind={support} onChange={setSupport} localChat={localChat} />}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Input */}
        {!isReadOnly && (
          <AiGate scope="chat">
          <div className="bg-card/60 backdrop-blur-md border-t border-border/50 p-3 md:p-4">
            <div className="max-w-4xl mx-auto flex gap-2 md:gap-3">
              <div className="flex-1 min-w-0 input-glow rounded-full">
                <Input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyPress}
                  maxLength={8000}
                  aria-label="Chat message"
                  placeholder="Share what's on your mind..."
                  className="rounded-full border-border/50 bg-background/50 px-4 md:px-5"
                  disabled={isLoading}
                />
              </div>
              <Button
                aria-label="Send chat message"
                onClick={handleSend}
                disabled={!input.trim() || isLoading}
                size="icon"
                className="rounded-full bg-gradient-to-r from-primary to-secondary hover:opacity-90 shadow-lg shadow-primary/30 h-10 w-10 flex-shrink-0"
              >
                <Send className="h-5 w-5" />
              </Button>
            </div>
          </div>
          </AiGate>
        )}
      </div>
    </div>
  );
};

export default Chat;
