import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Link } from "react-router-dom";
import { ArrowLeft, Send, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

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
  const [botType, setBotType] = useState<BotType>("friend");
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: botConfig.friend.greeting,
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleBotChange = (newBotType: BotType) => {
    setBotType(newBotType);
    setMessages([
      {
        role: "assistant",
        content: botConfig[newBotType].greeting,
      },
    ]);
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput("");
    
    setMessages((prev) => [...prev, { role: "user", content: userMessage }]);
    setIsLoading(true);

    try {
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/wah-chat`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
          },
          body: JSON.stringify({
            messages: [...messages, { role: "user", content: userMessage }],
            botType,
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to get response");
      }

      const data = await response.json();
      
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.reply },
      ]);
    } catch (error) {
      console.error("Chat error:", error);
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
    <div className="h-screen flex flex-col bg-gradient-to-br from-background via-background to-muted/30">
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
            <p className="text-xs text-muted-foreground">
              Phase 1 Prototype - AI Companion for Mental Wellness
            </p>
          </div>
          <div className="w-24"></div>
        </div>
        
        {/* Bot Type Selector */}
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
    </div>
  );
};

export default Chat;