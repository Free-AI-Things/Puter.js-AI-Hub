import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Brain, Sparkles, Zap } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const Auth = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // Check if already authenticated
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      // @ts-ignore - Puter types
      if (window.puter && window.puter.auth) {
        // @ts-ignore
        const user = await window.puter.auth.getUser();
        if (user) {
          navigate("/chat");
        }
      }
    } catch (error) {
      console.error("Auth check failed:", error);
    }
  };

  const handleSignIn = async () => {
    setIsLoading(true);
    try {
      // @ts-ignore - Puter types
      if (!window.puter) {
        toast({
          title: "Error",
          description: "Puter SDK not loaded. Please refresh the page.",
          variant: "destructive",
        });
        return;
      }

      // @ts-ignore
      await window.puter.auth.signIn();
      
      // After successful sign in, navigate to chat
      navigate("/chat");
    } catch (error: any) {
      console.error("Sign in failed:", error);
      toast({
        title: "Sign In Failed",
        description: error.message || "Failed to sign in. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-secondary/5 to-background p-4">
      {/* Animated background orbs */}
      <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-primary/10 rounded-full blur-3xl animate-float" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent/10 rounded-full blur-3xl animate-float" style={{ animationDelay: '1.5s' }} />
      
      <Card className="w-full max-w-md p-8 space-y-6 relative z-10 border-2">
        <div className="text-center space-y-4">
          <div className="flex justify-center">
            <div className="w-20 h-20 rounded-2xl bg-gradient-primary flex items-center justify-center shadow-glow">
              <Brain className="w-10 h-10 text-white" />
            </div>
          </div>
          
          <div className="space-y-2">
            <h1 className="text-4xl font-bold bg-gradient-primary bg-clip-text text-transparent">
              AI Chat
            </h1>
            <p className="text-muted-foreground text-lg">
              Access 500+ AI models in one place
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-3">
            {[
              { icon: Brain, text: "500+ AI Models", subtext: "OpenAI, Anthropic, Google & more" },
              { icon: Sparkles, text: "Image Analysis", subtext: "Upload and analyze images" },
              { icon: Zap, text: "Real-time Streaming", subtext: "Fast, responsive conversations" },
            ].map((feature, i) => (
              <div
                key={i}
                className="flex items-center gap-3 p-3 rounded-lg bg-card/50 border border-border/50 hover:border-primary/50 transition-all"
              >
                <div className="w-10 h-10 rounded-lg bg-gradient-primary flex items-center justify-center">
                  <feature.icon className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1 text-left">
                  <div className="font-medium text-sm">{feature.text}</div>
                  <div className="text-xs text-muted-foreground">{feature.subtext}</div>
                </div>
              </div>
            ))}
          </div>

          <Button
            onClick={handleSignIn}
            disabled={isLoading}
            className="w-full text-lg py-6 shadow-glow hover:shadow-glow hover:scale-105 transition-all"
            size="lg"
          >
            {isLoading ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                Signing In...
              </>
            ) : (
              <>
                <Brain className="mr-2" />
                Sign In with Puter
              </>
            )}
          </Button>

          <p className="text-xs text-center text-muted-foreground">
            By signing in, you agree to our Terms of Service and Privacy Policy
          </p>
        </div>

        <div className="pt-4 border-t border-border">
          <p className="text-xs text-center text-muted-foreground">
            Powered by <a href="https://puter.com" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">Puter.js</a>
            {" • "}
            <a href="https://github.com/maruf009sultan" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
              Built by maruf009sultan
            </a>
          </p>
        </div>
      </Card>
    </div>
  );
};

export default Auth;
