import { SupportLink } from "@/components/Support";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { ArrowLeft, Heart, Brain, Sparkles } from "lucide-react";

const About = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/30 p-6">
      <div className="max-w-3xl mx-auto space-y-8 py-8">
        <Link to="/">
          <Button variant="ghost" className="mb-4">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Home
          </Button>
        </Link>

        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-1000">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-primary via-primary-glow to-secondary bg-clip-text text-transparent">
            About Wah – We Are Here
          </h1>

          <div className="bg-card rounded-2xl p-8 shadow-lg border border-border space-y-6">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-gradient-to-br from-primary/20 to-secondary/20 rounded-xl">
                <Heart className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h2 className="text-xl font-semibold mb-2">What is Wah?</h2>
                <p className="text-muted-foreground leading-relaxed">
                  Wah – We Are Here is a mental wellness chatbot built as a prototype for a mini project. 
                  It provides emotional support and friendly conversation to help you navigate your thoughts 
                  and feelings at your own pace.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="p-3 bg-gradient-to-br from-primary/20 to-secondary/20 rounded-xl">
                <Brain className="h-6 w-6 text-secondary" />
              </div>
              <div>
                <h2 className="text-xl font-semibold mb-2">Current Features (Phase 1)</h2>
                <p className="text-muted-foreground leading-relaxed">
                  In this prototype phase, Wah offers empathetic conversation powered by AI. 
                  The chatbot is designed to listen, understand, and respond with warmth and care, 
                  using a style you choose. AI can make mistakes.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="p-3 bg-gradient-to-br from-primary/20 to-secondary/20 rounded-xl">
                <Sparkles className="h-6 w-6 text-accent" />
              </div>
              <div>
                <h2 className="text-xl font-semibold mb-2">Future Enhancements</h2>
                <p className="text-muted-foreground leading-relaxed">
                  In later phases, we plan to integrate:
                </p>
                <ul className="list-disc list-inside text-muted-foreground mt-2 space-y-1">
                  <li>NLP-based sentiment analysis to better understand your emotions</li>
                  <li>CBT (Cognitive Behavioral Therapy) techniques and exercises</li>
                  <li>Mood tracking and insights over time</li>
                  <li>Personalized wellness recommendations</li>
                </ul>
              </div>
            </div>

            <div className="pt-4 border-t border-border">
              <SupportLink />
              <p className="text-sm text-muted-foreground italic">
                💜 Remember: Wah is here to support you, but it's not a replacement for professional 
                mental health care. If you're experiencing a crisis, please reach out to a mental health 
                professional or crisis helpline.
              </p>
            </div>
          </div>

          <div className="text-center pt-4">
            <Link to="/chat">
              <Button 
                size="lg" 
                className="bg-gradient-to-r from-primary to-secondary hover:opacity-90"
              >
                Start Chatting with Wah
              </Button>
            </Link>
          </div>
        </div>

        <footer className="text-center text-sm text-muted-foreground pt-8">
          Wah – We Are Here © 2025
        </footer>
      </div>
    </div>
  );
};

export default About;