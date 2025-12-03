import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { MessageCircle, Info, TrendingUp } from "lucide-react";

const Home = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/30 flex flex-col items-center justify-center p-6">
      <div className="max-w-2xl w-full space-y-8 text-center">
        <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-1000">
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-primary via-primary-glow to-secondary bg-clip-text text-transparent">
            Wah – We Are Here
          </h1>
          <p className="text-xl text-muted-foreground italic">
            (Sample Prototype for Mini Project)
          </p>
          <p className="text-2xl text-foreground/80">
            Your Mindspace Companion 🌿
          </p>
        </div>

        <div className="flex flex-col gap-4 max-w-md mx-auto pt-8 animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-300">
          <Link to="/chat" className="w-full">
            <Button 
              size="lg" 
              className="w-full bg-gradient-to-r from-primary to-secondary hover:opacity-90 text-lg py-6 shadow-lg hover:shadow-xl transition-all duration-300"
            >
              <MessageCircle className="mr-2 h-5 w-5" />
              Start Chatting
            </Button>
          </Link>

          <Link to="/about" className="w-full">
            <Button 
              variant="outline" 
              size="lg" 
              className="w-full border-2 text-lg py-6 hover:bg-primary/5 transition-all duration-300"
            >
              <Info className="mr-2 h-5 w-5" />
              About Wah
            </Button>
          </Link>

          <Link to="/mood" className="w-full">
            <Button 
              variant="outline" 
              size="lg" 
              className="w-full border-2 text-lg py-6 hover:bg-primary/5 transition-all duration-300"
            >
              <TrendingUp className="mr-2 h-5 w-5" />
              Mood Tracker
            </Button>
          </Link>
        </div>

        <footer className="pt-12 text-sm text-muted-foreground animate-in fade-in duration-1000 delay-500">
          Developed by Sanjay and Bestin, CSE Mini Project 2025
        </footer>
      </div>
    </div>
  );
};

export default Home;