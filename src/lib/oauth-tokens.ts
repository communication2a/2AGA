import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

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
    const expiresAt = new Date(Date.now() + 3600 * 1000).toISOString();
    
    const { data, error } = await supabase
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
      toast.error("Ошибка сохранения токенов: " + error.message);
      tokensSaved = false;
      return false;
    }
    
    console.log("[oauth-tokens] Tokens saved successfully:", data);
    toast.success("Подключено к Google Analytics");
    return true;
  } catch (err) {
    console.error("[oauth-tokens] Failed to save tokens:", err);
    toast.error("Не удалось сохранить токены");
    tokensSaved = false;
    return false;
  }
}

export function hasStoredTokens(): boolean {
  return !!sessionStorage.getItem("google_provider_token");
}
