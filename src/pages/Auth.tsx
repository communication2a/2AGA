import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { BarChart3, Chrome } from "lucide-react";
import { toast } from "sonner";

// Extract tokens from hash IMMEDIATELY before any React/Supabase code runs
const extractTokensFromHash = () => {
  const hash = window.location.hash;
  if (!hash || hash.length < 2) return null;
  
  const hashParams = new URLSearchParams(hash.substring(1));
  const providerToken = hashParams.get("provider_token");
  const providerRefreshToken = hashParams.get("provider_refresh_token");
  
  if (providerToken) {
    console.log("Extracted provider tokens from URL hash");
    return { providerToken, providerRefreshToken };
  }
  return null;
};

// Extract ONCE at module load time, before Supabase processes the hash
const initialHashTokens = extractTokensFromHash();

const Auth = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const tokensSavedRef = useRef(false);

  useEffect(() => {
    // Store tokens from initial extraction
    if (initialHashTokens && !sessionStorage.getItem("google_provider_token")) {
      console.log("Storing initial hash tokens to sessionStorage");
      sessionStorage.setItem("google_provider_token", initialHashTokens.providerToken);
      if (initialHashTokens.providerRefreshToken) {
        sessionStorage.setItem("google_provider_refresh_token", initialHashTokens.providerRefreshToken);
      }
    }

    const saveTokensIfNeeded = async (userId: string) => {
      if (tokensSavedRef.current) return;
      
      const storedAccessToken = sessionStorage.getItem("google_provider_token");
      const storedRefreshToken = sessionStorage.getItem("google_provider_refresh_token");
      
      if (storedAccessToken) {
        tokensSavedRef.current = true;
        console.log("Saving Google tokens to database...");
        await saveGoogleTokens(userId, storedAccessToken, storedRefreshToken);
        sessionStorage.removeItem("google_provider_token");
        sessionStorage.removeItem("google_provider_refresh_token");
      }
    };

    // Auth state listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log("Auth.tsx - Auth event:", event, "Session:", !!session);
      
      if (session) {
        // Try session provider_token first
        if (session.provider_token && !tokensSavedRef.current) {
          tokensSavedRef.current = true;
          console.log("Saving provider_token from session...");
          await saveGoogleTokens(
            session.user.id, 
            session.provider_token, 
            session.provider_refresh_token || null
          );
        } else {
          // Try stored tokens
          await saveTokensIfNeeded(session.user.id);
        }
        
        navigate("/");
      }
    });

    // Check for existing session
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (session) {
        await saveTokensIfNeeded(session.user.id);
        navigate("/");
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  const handleGoogleSignIn = async () => {
    setLoading(true);
    try {
      const redirectUrl = `${window.location.origin}/auth`;
      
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
    
    console.log("Attempting to save tokens for user:", userId);
    
    const { data, error } = await supabase
      .from("profiles")
      .update({
        google_access_token: accessToken,
        google_refresh_token: refreshToken,
        google_token_expires_at: expiresAt,
      })
      .eq("user_id", userId)
      .select();

    if (error) {
      console.error("Error saving Google tokens:", error);
      toast.error("Ошибка сохранения токенов: " + error.message);
    } else {
      console.log("Google tokens saved successfully:", data);
      toast.success("Подключено к Google Analytics");
    }
  } catch (err) {
    console.error("Failed to save Google tokens:", err);
    toast.error("Не удалось сохранить токены");
  }
}

export default Auth;
