import { useState, useEffect, createContext, useContext, ReactNode } from "react";
import { User, Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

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
        setSession(currentSession);
        setUser(currentSession?.user ?? null);
        setLoading(false);

        // Store provider tokens in database when available (only on initial OAuth)
        if (currentSession?.provider_token && currentSession.user) {
          // Use setTimeout to avoid deadlock with Supabase client
          setTimeout(() => {
            saveGoogleTokens(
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

async function saveGoogleTokens(
  userId: string,
  accessToken: string,
  refreshToken: string | null
) {
  try {
    const expiresAt = new Date(Date.now() + 3600 * 1000).toISOString(); // 1 hour from now
    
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
    } else {
      console.log("Google tokens saved successfully");
    }
  } catch (err) {
    console.error("Failed to save Google tokens:", err);
  }
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
