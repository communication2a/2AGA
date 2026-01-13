import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { BarChart3, Chrome } from "lucide-react";
import { toast } from "sonner";
import "@/lib/oauth-tokens"; // Import to trigger token extraction

const Auth = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Check if already logged in
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      console.log("[Auth] Auth event:", event, "Session:", !!session);
      
      if (session) {
        navigate("/");
      }
    });

    // Check for existing session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        navigate("/");
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  const handleGoogleSignIn = async () => {
    setLoading(true);
    try {
      // Use current origin for redirect
      const redirectUrl = window.location.origin;
      
      console.log("[Auth] Starting Google OAuth, redirect to:", redirectUrl);
      
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: redirectUrl,
          scopes: "https://www.googleapis.com/auth/analytics.readonly https://www.googleapis.com/auth/webmasters.readonly",
          queryParams: {
            access_type: "offline",
            prompt: "consent",
          },
        },
      });
      
      if (error) {
        console.error("[Auth] OAuth error:", error);
        toast.error("Erreur d'authentification : " + error.message);
      }
    } catch (error) {
      console.error("[Auth] Sign in error:", error);
      toast.error("Une erreur est survenue lors de la connexion");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      {/* Background effects */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div 
          className="absolute top-1/4 left-1/4 w-[600px] h-[600px] opacity-30"
          style={{ background: "var(--gradient-glow)" }}
        />
        <div 
          className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] opacity-20"
          style={{ 
            background: "radial-gradient(ellipse at center, hsl(262 83% 58% / 0.15) 0%, transparent 70%)" 
          }}
        />
      </div>

      <div className="relative card-glass p-8 w-full max-w-md animate-scale-in">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 mb-4">
            <BarChart3 className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-2xl font-bold text-foreground mb-2">
            Tableau de bord <span className="gradient-text">Analytics</span>
          </h1>
          <p className="text-muted-foreground">
            Connectez-vous avec Google pour acceder a vos donnees Analytics et Search Console
          </p>
        </div>

        <Button
          onClick={handleGoogleSignIn}
          disabled={loading}
          className="w-full h-12 bg-secondary hover:bg-secondary/80 text-foreground border border-border gap-3"
        >
          <Chrome className="h-5 w-5" />
          {loading ? "Connexion..." : "Se connecter avec Google"}
        </Button>

        <div className="mt-6 p-4 rounded-lg bg-muted/30 border border-border/50">
          <p className="text-xs text-muted-foreground text-center">
            L'acces a Google Analytics et Search Console est demande (lecture seule).
            Vos donnees sont protegees et conservees en securite.
          </p>
        </div>

        <div className="mt-6 text-center">
          <p className="text-xs text-muted-foreground">
            Besoin d'aide ?{" "}
            <a 
              href="https://support.google.com/analytics" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              Documentation Google Analytics
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Auth;
