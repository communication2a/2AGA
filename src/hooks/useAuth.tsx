import { useState, useEffect, createContext, useContext, ReactNode } from "react";
import { User, Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { saveGoogleTokensIfNeeded, registerSupabaseClient, clearOAuthHash } from "@/lib/oauth-tokens";

// Register Supabase client for the token saver once, as early as this module loads
registerSupabaseClient(supabase);

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadingTimeout = window.setTimeout(() => {
      setLoading(false);
    }, 3000);

    const handleOAuthRedirect = async () => {
      const url = new URL(window.location.href);
      const code = url.searchParams.get("code");
      const state = url.searchParams.get("state");
      const error = url.searchParams.get("error");
      const errorDescription = url.searchParams.get("error_description");

      if (error) {
        console.error("[useAuth] OAuth error:", error, errorDescription);
        return;
      }

      if (!code) return;
      if (state === "instagram") {
        // Instagram OAuth code is handled by /instagram callback, not Supabase.
        return;
      }

      try {
        const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);
        if (exchangeError) {
          console.error("[useAuth] Code exchange error:", exchangeError);
        }
      } finally {
        url.searchParams.delete("code");
        url.searchParams.delete("state");
        url.searchParams.delete("error");
        url.searchParams.delete("error_description");
        window.history.replaceState(null, document.title, url.toString());
      }
    };

    handleOAuthRedirect();

    // Set up auth state listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, currentSession) => {
        console.log("[useAuth] Auth event:", event, "Session:", !!currentSession);
        
        setSession(currentSession);
        setUser(currentSession?.user ?? null);
        setLoading(false);

        // Try to save tokens when user signs in
        if (currentSession?.user) {
          clearOAuthHash();
          // First try provider_token from session
          if (currentSession.provider_token) {
            console.log("[useAuth] Found provider_token in session, saving...");
            const expiresAt = new Date(Date.now() + 3600 * 1000).toISOString();

            setTimeout(async () => {
              const { data: existingProfile } = await supabase
                .from("profiles")
                .select("google_refresh_token")
                .eq("user_id", currentSession.user.id)
                .maybeSingle();

              const refreshToken =
                currentSession.provider_refresh_token || existingProfile?.google_refresh_token || null;

              const { error } = await supabase
                .from("profiles")
                .update({
                  google_access_token: currentSession.provider_token,
                  google_refresh_token: refreshToken,
                  google_token_expires_at: expiresAt,
                })
                .eq("user_id", currentSession.user.id);
              
              if (error) {
                console.error("[useAuth] Error saving session tokens:", error);
              } else {
                console.log("[useAuth] Session tokens saved successfully");
              }
            }, 0);
          } else {
            // Try stored tokens from hash
            setTimeout(() => {
              saveGoogleTokensIfNeeded(currentSession.user.id);
            }, 0);
          }
        }
      }
    );

    // Check for existing session
    supabase.auth
      .getSession()
      .then(async ({ data: { session: existingSession } }) => {
        setSession(existingSession);
        setUser(existingSession?.user ?? null);
        setLoading(false);
        
        // Try to save any stored tokens
        if (existingSession?.user) {
          clearOAuthHash();
          saveGoogleTokensIfNeeded(existingSession.user.id);
        }
      })
      .catch((error) => {
        console.error("[useAuth] getSession error:", error);
        setLoading(false);
      });

    return () => {
      window.clearTimeout(loadingTimeout);
      subscription.unsubscribe();
    };
  }, []);

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  return (
    <AuthContext.Provider value={{ user, session, loading, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
