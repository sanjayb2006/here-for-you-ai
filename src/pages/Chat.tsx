import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Link } from "react-router-dom";
import { ArrowLeft, Send, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import ChatHistory from "@/components/chat/ChatHistory";

type Message = {
  role: "user" | "assistant";
  content: string;
};

type BotType = "friend" | "parent" | "therapist";

const botConfig = {
  friend: {
    name: "Caring Friend",
    greeting: "Hi there! 👋 I'm Wah, your mindspace companion. I'm here to listen and support you. How are you feeling today?",
    emoji: "🤗"
  },
  parent: {
    name: "Loving Parent",
    greeting: "Hello sweetheart 💜 I'm here for you, just like a parent would be. You can share anything with me. How are you doing today?",
    emoji: "🤱"
  },
  therapist: {
    name: "Friendly Therapist",
    greeting: "Welcome 🌿 I'm here to provide a safe, supportive space for you. Let's work through things together. What's on your mind today?",
    emoji: "🧘"
  }
};

const Chat = () => {
  const { user } = useAuth();
  const [botType, setBotType] = useState<BotType>("friend");
  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", content: botConfig.friend.greeting },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [isReadOnly, setIsReadOnly] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const createSession = async (persona: BotType): Promise<string> => {
    const { data, error } = await supabase
      .from("chat_sessions")
      .insert({ user_id: user!.id, persona })
      .select("id")
      .single();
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
    setMessages([
      { role: "assistant", content: botConfig[newBotType].greeting },
    ]);
  };

  const handleNewChat = () => {
    setSessionId(null);
    setIsReadOnly(false);
    setMessages([
      { role: "assistant", content: botConfig[botType].greeting },
    ]);
  };

  const handleSelectSession = async (sid: string) => {
    // Load messages for this session
    const { data: sessionData } = await supabase
      .from("chat_sessions")
      .select("persona")
      .eq("id", sid)
      .single();

    const { data: msgs } = await supabase
      .from("messages")
      .select("role, content")
      .eq("session_id", sid)
      .order("created_at", { ascending: true });

    if (sessionData) {
      setBotType(sessionData.persona as BotType);
    }
    setSessionId(sid);
    setIsReadOnly(true);
    setMessages((msgs as Message[]) || []);
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading || isReadOnly) return;

    const userMessage = input.trim();
    setInput("");

    // Create session on first user message
    let sid = sessionId;
    if (!sid) {
      try {
        sid = await createSession(botType);
        setSessionId(sid);
        // Save greeting
        await saveMessage(sid, "assistant", botConfig[botType].greeting);
      } catch {
        toast({ title: "Error", description: "Failed to start session", variant: "destructive" });
        return;
      }
    }

    setMessages((prev) => [...prev, { role: "user", content: userMessage }]);
    setIsLoading(true);

    // Save user message
    await saveMessage(sid, "user", userMessage);

    // Auto-generate title from first user message
    if (messages.length <= 1) {
      const title = userMessage.length > 40 ? userMessage.slice(0, 40) + "…" : userMessage;
      updateSessionTitle(sid, title);
    }

    try {
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/wah-chat`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
          },
          body: JSON.stringify({
            messages: [...messages, { role: "user", content: userMessage }],
            botType,
          }),
        }
      );

      if (!response.ok) throw new Error("Failed to get response");

      const data = await response.json();
      setMessages((prev) => [...prev, { role: "assistant", content: data.reply }]);
      await saveMessage(sid, "assistant", data.reply);
    } catch {
      toast({
        title: "Connection Error",
        description: "I'm having trouble connecting right now. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="h-screen flex bg-gradient-to-br from-background via-background to-muted/30">
      <ChatHistory
        currentSessionId={sessionId}
        onSelectSession={handleSelectSession}
        onNewChat={handleNewChat}
      />
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <div className="bg-card/80 backdrop-blur-sm border-b border-border p-4 shadow-sm">
          <div className="max-w-4xl mx-auto flex items-center justify-between">
            <Link to="/">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Home
              </Button>
            </Link>
            <div className="text-center flex-1">
              <h2 className="font-semibold text-lg bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                Chat with Wah 💜
              </h2>
              {isReadOnly && (
                <p className="text-xs text-muted-foreground">Viewing past conversation</p>
              )}
            </div>
            <div className="w-24"></div>
          </div>

          {!isReadOnly && (
            <div className="max-w-4xl mx-auto mt-3 flex gap-2 justify-center">
              {(Object.keys(botConfig) as BotType[]).map((type) => (
                <Button
                  key={type}
                  variant={botType === type ? "default" : "outline"}
                  size="sm"
                  onClick={() => handleBotChange(type)}
                  className="rounded-full text-xs"
                >
                  {botConfig[type].emoji} {botConfig[type].name}
                </Button>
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
                className={`flex ${
                  message.role === "user" ? "justify-end" : "justify-start"
                } animate-in fade-in slide-in-from-bottom-2 duration-500`}
              >
                <div
                  className={`max-w-[80%] md:max-w-[70%] rounded-2xl px-4 py-3 ${
                    message.role === "user"
                      ? "bg-gradient-to-r from-primary to-secondary text-primary-foreground ml-auto shadow-md"
                      : "bg-card border border-border shadow-sm"
                  }`}
                >
                  <p className="text-sm leading-relaxed whitespace-pre-wrap">
                    {message.content}
                  </p>
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start animate-in fade-in duration-500">
                <div className="bg-card border border-border rounded-2xl px-4 py-3 shadow-sm">
                  <Loader2 className="h-5 w-5 animate-spin text-primary" />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Input */}
        {!isReadOnly && (
          <div className="bg-card/80 backdrop-blur-sm border-t border-border p-4 shadow-sm">
            <div className="max-w-4xl mx-auto flex gap-2">
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Share what's on your mind..."
                className="flex-1 rounded-full border-2 focus-visible:ring-primary"
                disabled={isLoading}
              />
              <Button
                onClick={handleSend}
                disabled={!input.trim() || isLoading}
                size="icon"
                className="rounded-full bg-gradient-to-r from-primary to-secondary hover:opacity-90 shadow-md"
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
