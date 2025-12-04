import { useState, useEffect, createContext, useContext, ReactNode } from "react";
import { User, Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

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
    // Check for provider tokens in URL hash (from OAuth callback)
    const extractTokensFromHash = () => {
      const hash = window.location.hash.substring(1);
      if (!hash) return null;
      
      const params = new URLSearchParams(hash);
      const providerToken = params.get("provider_token");
      const providerRefreshToken = params.get("provider_refresh_token");
      
      if (providerToken) {
        console.log("Found provider tokens in URL hash");
        // Clear hash from URL
        window.history.replaceState(null, "", window.location.pathname);
        return { providerToken, providerRefreshToken };
      }
      return null;
    };

    const hashTokens = extractTokensFromHash();

    // Set up auth state listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, currentSession) => {
        console.log("Auth event:", event);
        
        setSession(currentSession);
        setUser(currentSession?.user ?? null);
        setLoading(false);

        // Store provider tokens on SIGNED_IN event
        if (event === "SIGNED_IN" && currentSession?.user) {
          // Try session tokens first, then hash tokens
          const accessToken = currentSession.provider_token || hashTokens?.providerToken;
          const refreshToken = currentSession.provider_refresh_token || hashTokens?.providerRefreshToken;
          
          if (accessToken) {
            console.log("OAuth sign-in detected, saving tokens...");
            setTimeout(() => {
              saveGoogleTokensWithRetry(
                currentSession.user.id,
                accessToken,
                refreshToken || null
              );
            }, 0);
          }
        }
      }
    );

    // THEN check for existing session
    supabase.auth.getSession().then(({ data: { session: existingSession } }) => {
      setSession(existingSession);
      setUser(existingSession?.user ?? null);
      setLoading(false);
      
      // If we have hash tokens and a session but no SIGNED_IN event fired yet
      if (hashTokens && existingSession?.user) {
        console.log("Session exists with hash tokens, saving...");
        saveGoogleTokensWithRetry(
          existingSession.user.id,
          hashTokens.providerToken,
          hashTokens.providerRefreshToken || null
        );
      }
    });

    return () => subscription.unsubscribe();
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

async function saveGoogleTokensWithRetry(
  userId: string,
  accessToken: string,
  refreshToken: string | null,
  retries = 3
) {
  const expiresAt = new Date(Date.now() + 3600 * 1000).toISOString(); // 1 hour from now
  
  for (let attempt = 0; attempt < retries; attempt++) {
    try {
      // Wait a bit for profile to be created by trigger
      if (attempt > 0) {
        await new Promise(resolve => setTimeout(resolve, 500 * attempt));
      }
      
      const { error } = await supabase
        .from("profiles")
        .update({
          google_access_token: accessToken,
          google_refresh_token: refreshToken,
          google_token_expires_at: expiresAt,
        })
        .eq("user_id", userId);

      if (error) {
        console.error(`Attempt ${attempt + 1}: Error saving Google tokens:`, error);
        if (attempt === retries - 1) {
          toast.error("Не удалось сохранить токены Google");
        }
      } else {
        console.log("Google tokens saved successfully!");
        toast.success("Подключено к Google Analytics");
        return;
      }
    } catch (err) {
      console.error(`Attempt ${attempt + 1}: Failed to save Google tokens:`, err);
    }
  }
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
