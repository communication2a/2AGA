import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { BarChart3, ShieldCheck, Chrome } from "lucide-react";
import { toast } from "sonner";
import "@/lib/oauth-tokens"; // Import to trigger token extraction

const Auth = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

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
      const redirectUrl = window.location.origin;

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

  const handlePasswordSignIn = async () => {
    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        console.error("[Auth] Password sign in error:", error);
        toast.error("Identifiants invalides.");
      }
    } catch (error) {
      console.error("[Auth] Password sign in error:", error);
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
          className="absolute top-[-10%] left-1/4 w-[520px] h-[520px] opacity-40"
          style={{ background: "var(--gradient-glow)" }}
        />
        <div 
          className="absolute bottom-[-10%] right-1/4 w-[480px] h-[480px] opacity-20"
          style={{ 
            background: "radial-gradient(ellipse at center, hsl(262 83% 58% / 0.15) 0%, transparent 70%)" 
          }}
        />
        <div
          className="absolute inset-0 opacity-[0.08]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 20%, hsl(186 100% 50% / 0.5), transparent 40%), radial-gradient(circle at 80% 30%, hsl(262 83% 58% / 0.4), transparent 45%)",
          }}
        />
      </div>

      <div className="relative card-glass p-8 w-full max-w-md animate-scale-in">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 mb-4">
            <ShieldCheck className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-2xl font-bold text-foreground mb-2">
            Portail <span className="gradient-text">Admin</span>
          </h1>
          <p className="text-muted-foreground">
            Admin via Google. Membres via email et mot de passe fournis par l'administrateur.
          </p>
        </div>

        <div className="mt-6 space-y-3">
          <Button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="w-full h-12 gap-2"
          >
            <Chrome className="h-5 w-5" />
            {loading ? "Connexion..." : "Se connecter avec Google (admin)"}
          </Button>
          <div className="p-4 rounded-lg bg-muted/30 border border-border/50">
            <p className="text-xs text-muted-foreground text-center">
              L'acces est reserve a l'administrateur. Utilisez le compte Google autorise.
            </p>
          </div>
        </div>

        <div className="mt-6 border-t border-border/50 pt-6 space-y-3">
          <div className="text-sm font-semibold text-foreground">Connexion membre</div>
          <div className="space-y-2">
            <label className="text-xs text-muted-foreground" htmlFor="member-email">Email</label>
            <input
              id="member-email"
              className="w-full h-11 rounded-lg border border-border bg-background px-3 text-sm text-foreground"
              placeholder="email@exemple.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              disabled={loading}
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs text-muted-foreground" htmlFor="member-password">Mot de passe</label>
            <input
              id="member-password"
              type="password"
              className="w-full h-11 rounded-lg border border-border bg-background px-3 text-sm text-foreground"
              placeholder="Votre mot de passe"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              disabled={loading}
            />
          </div>
          <Button
            type="button"
            onClick={handlePasswordSignIn}
            disabled={loading || !email.trim() || password.length < 6}
            className="w-full h-11"
          >
            {loading ? "Connexion..." : "Se connecter"}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Auth;
