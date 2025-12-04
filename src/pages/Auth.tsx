import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { BarChart3, Chrome } from "lucide-react";
import { toast } from "sonner";

const Auth = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Handle OAuth callback - extract tokens from URL hash
    const handleOAuthCallback = async () => {
      const hashParams = new URLSearchParams(window.location.hash.substring(1));
      const accessToken = hashParams.get("provider_token");
      const refreshToken = hashParams.get("provider_refresh_token");
      
      if (accessToken) {
        console.log("Provider tokens found in URL, saving...");
        // Wait for session to be established
        const { data: { session } } = await supabase.auth.getSession();
        
        if (session?.user) {
          await saveGoogleTokens(session.user.id, accessToken, refreshToken);
        }
      }
    };

    // Check if already logged in
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log("Auth event:", event, "Session:", !!session);
      
      if (event === "SIGNED_IN" && session) {
        // Try to get provider token from session
        if (session.provider_token) {
          console.log("Provider token from session, saving...");
          await saveGoogleTokens(
            session.user.id,
            session.provider_token,
            session.provider_refresh_token || null
          );
        }
        navigate("/");
      }
    });

    // Check URL hash first
    handleOAuthCallback();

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
      const redirectUrl = `${window.location.origin}/`;
      
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: redirectUrl,
          scopes: "https://www.googleapis.com/auth/analytics.readonly",
          queryParams: {
            access_type: "offline",
            prompt: "consent",
          },
        },
      });

      if (error) {
        console.error("OAuth error:", error);
        toast.error("Ошибка авторизации: " + error.message);
      }
    } catch (error) {
      console.error("Sign in error:", error);
      toast.error("Произошла ошибка при входе");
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
            Analytics <span className="gradient-text">Dashboard</span>
          </h1>
          <p className="text-muted-foreground">
            Войдите через Google для доступа к вашим данным Analytics
          </p>
        </div>

        <Button
          onClick={handleGoogleSignIn}
          disabled={loading}
          className="w-full h-12 bg-secondary hover:bg-secondary/80 text-foreground border border-border gap-3"
        >
          <Chrome className="h-5 w-5" />
          {loading ? "Подключение..." : "Войти через Google"}
        </Button>

        <div className="mt-6 p-4 rounded-lg bg-muted/30 border border-border/50">
          <p className="text-xs text-muted-foreground text-center">
            При входе запрашивается доступ к Google Analytics (только чтение).
            Ваши данные защищены и хранятся безопасно.
          </p>
        </div>

        <div className="mt-6 text-center">
          <p className="text-xs text-muted-foreground">
            Нужна помощь?{" "}
            <a 
              href="https://support.google.com/analytics" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              Документация Google Analytics
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};

async function saveGoogleTokens(
  userId: string,
  accessToken: string,
  refreshToken: string | null
) {
  try {
    const expiresAt = new Date(Date.now() + 3600 * 1000).toISOString();
    
    const { error } = await supabase
      .from("profiles")
      .update({
        google_access_token: accessToken,
        google_refresh_token: refreshToken,
        google_token_expires_at: expiresAt,
      })
      .eq("user_id", userId);

    if (error) {
      console.error("Error saving Google tokens:", error);
      toast.error("Ошибка сохранения токенов");
    } else {
      console.log("Google tokens saved successfully");
      toast.success("Токены Google сохранены");
    }
  } catch (err) {
    console.error("Failed to save Google tokens:", err);
  }
}

export default Auth;
