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
    // Set up auth state listener FIRST
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, currentSession) => {
        console.log("Auth event:", event, "Has provider_token:", !!currentSession?.provider_token);
        
        setSession(currentSession);
        setUser(currentSession?.user ?? null);
        setLoading(false);

        // Store provider tokens in database when available (on SIGNED_IN from OAuth)
        if (event === "SIGNED_IN" && currentSession?.provider_token && currentSession.user) {
          console.log("OAuth sign-in detected, saving tokens...");
          // Use setTimeout to avoid deadlock with Supabase client
          setTimeout(() => {
            saveGoogleTokensWithRetry(
              currentSession.user.id,
              currentSession.provider_token!,
              currentSession.provider_refresh_token || null
            );
          }, 0);
        }
      }
    );

    // THEN check for existing session
    supabase.auth.getSession().then(({ data: { session: existingSession } }) => {
      setSession(existingSession);
      setUser(existingSession?.user ?? null);
      setLoading(false);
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
