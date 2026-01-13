import { toast } from "sonner";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

// Extract tokens from hash IMMEDIATELY at module load
const extractAndStoreTokens = () => {
  const hash = window.location.hash;
  if (!hash || hash.length < 2) return;
  
  const hashParams = new URLSearchParams(hash.substring(1));
  const providerToken = hashParams.get("provider_token");
  const providerRefreshToken = hashParams.get("provider_refresh_token");
  
  if (providerToken) {
    console.log("[oauth-tokens] Extracted provider tokens from URL hash");
    sessionStorage.setItem("google_provider_token", providerToken);
    if (providerRefreshToken) {
      sessionStorage.setItem("google_provider_refresh_token", providerRefreshToken);
    }
  }
};

// The Supabase client is registered lazily so that this module can run
// before Supabase processes the OAuth hash.
let supabaseClient: SupabaseClient<Database> | null = null;

export function registerSupabaseClient(client: SupabaseClient<Database>) {
  supabaseClient = client;
}

// Run immediately when this module is imported
extractAndStoreTokens();

let tokensSaved = false;

export async function saveGoogleTokensIfNeeded(userId: string): Promise<boolean> {
  if (tokensSaved) return false;
  
  const storedAccessToken = sessionStorage.getItem("google_provider_token");
  const storedRefreshToken = sessionStorage.getItem("google_provider_refresh_token");
  
  if (!storedAccessToken) return false;
  
  tokensSaved = true;
  console.log("[oauth-tokens] Saving Google tokens to database for user:", userId);
  
  try {
    if (!supabaseClient) {
      console.warn("[oauth-tokens] Supabase client not registered yet");
      tokensSaved = false;
      return false;
    }

    const expiresAt = new Date(Date.now() + 3600 * 1000).toISOString();
    
    const { data, error } = await supabaseClient
      .from("profiles")
      .update({
        google_access_token: storedAccessToken,
        google_refresh_token: storedRefreshToken,
        google_token_expires_at: expiresAt,
      })
      .eq("user_id", userId)
      .select();

    // Clear stored tokens
    sessionStorage.removeItem("google_provider_token");
    sessionStorage.removeItem("google_provider_refresh_token");

    if (error) {
      console.error("[oauth-tokens] Error saving tokens:", error);
      toast.error("Erreur d'enregistrement des jetons : " + error.message);
      tokensSaved = false;
      return false;
    }
    
    console.log("[oauth-tokens] Tokens saved successfully:", data);
    toast.success("Connecte a Google Analytics");
    return true;
  } catch (err) {
    console.error("[oauth-tokens] Failed to save tokens:", err);
    toast.error("Impossible d'enregistrer les jetons");
    tokensSaved = false;
    return false;
  }
}

export function hasStoredTokens(): boolean {
  return !!sessionStorage.getItem("google_provider_token");
}

let hashCleared = false;

export function clearOAuthHash(): void {
  if (hashCleared) return;
  if (!window.location.hash) return;

  if (window.history && window.history.replaceState) {
    window.history.replaceState(null, document.title, window.location.pathname + window.location.search);
  } else {
    window.location.hash = "";
  }
  hashCleared = true;
}
