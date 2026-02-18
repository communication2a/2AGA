import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const GOOGLE_CLIENT_ID = Deno.env.get("GOOGLE_CLIENT_ID");
const GOOGLE_CLIENT_SECRET = Deno.env.get("GOOGLE_CLIENT_SECRET");

async function refreshAccessToken(refreshToken: string): Promise<string | null> {
  try {
    const response = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: GOOGLE_CLIENT_ID!,
        client_secret: GOOGLE_CLIENT_SECRET!,
        refresh_token: refreshToken,
        grant_type: "refresh_token",
      }),
    });

    const data = await response.json();
    if (data.access_token) {
      return data.access_token;
    }
    console.error("Failed to refresh token:", data);
    return null;
  } catch (error) {
    console.error("Error refreshing token:", error);
    return null;
  }
}

async function fetchSearchConsole(accessToken: string, endpoint: string, body?: object) {
  const response = await fetch(endpoint, {
    method: body ? "POST" : "GET",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) {
    const error = await response.text();
    console.error("Search Console API error:", error);
    throw new Error(`Search Console API error: ${response.status} - ${error}`);
  }

  return response.json();
}

function isTokenExpired(expiresAt?: string | null) {
  if (!expiresAt) return false;
  const expiry = new Date(expiresAt).getTime();
  if (Number.isNaN(expiry)) return false;
  return Date.now() >= expiry - 60_000;
}

async function getUserTokens(
  supabase: ReturnType<typeof createClient>,
  userId: string
) {
  const { data: profile, error } = await supabase
    .from("profiles")
    .select("google_access_token, google_refresh_token, google_token_expires_at")
    .eq("user_id", userId)
    .maybeSingle();
  if (error) {
    console.error("Error fetching user tokens:", error);
    return null;
  }
  return {
    accessToken: profile?.google_access_token || null,
    refreshToken: profile?.google_refresh_token || null,
    expiresAt: profile?.google_token_expires_at || null,
  };
}

async function getOwnerTokens(
  supabase: ReturnType<typeof createClient>,
  userId: string
) {
  const { data: membershipRows, error } = await supabase
    .from("site_members")
    .select("property_id")
    .eq("user_id", userId)
    .limit(1);
  if (error) {
    console.error("Error fetching membership:", error);
    return null;
  }
  const property = membershipRows?.[0]?.property_id;
  if (!property) {
    return null;
  }
  const { data: ownerRow, error: ownerError } = await supabase
    .from("site_members")
    .select("user_id")
    .eq("property_id", property)
    .eq("role", "owner")
    .maybeSingle();
  if (ownerError) {
    console.error("Error fetching owner:", ownerError);
    return null;
  }

  const ownerUserId = ownerRow?.user_id;
  if (!ownerUserId) {
    return null;
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("google_access_token, google_refresh_token, google_token_expires_at")
    .eq("user_id", ownerUserId)
    .maybeSingle();
  if (profileError) {
    console.error("Error fetching owner tokens:", profileError);
    return null;
  }

  return {
    accessToken: profile?.google_access_token || null,
    refreshToken: profile?.google_refresh_token || null,
    expiresAt: profile?.google_token_expires_at || null,
  };
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: "Missing authorization header" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const token = authHeader.replace(/^Bearer\s+/i, "");
    const { data: { user }, error: userError } = await supabase.auth.getUser(token);

    if (userError || !user) {
      console.error("Auth error:", userError);
      return new Response(
        JSON.stringify({
          error: "Invalid user token",
          details: userError?.message || null,
        }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const { action, siteUrl, startDate, endDate, accessToken, refreshToken } = await req.json();

    console.log(`Processing action: ${action} for user: ${user.id}`);

    let googleAccessToken = accessToken;
    let googleRefreshToken = refreshToken;
    let tokenSource = "request";

    if (!googleAccessToken || !googleRefreshToken) {
      const userTokens = await getUserTokens(supabase, user.id);
      googleAccessToken = googleAccessToken || userTokens?.accessToken || null;
      googleRefreshToken = googleRefreshToken || userTokens?.refreshToken || null;
      if (userTokens?.expiresAt && isTokenExpired(userTokens.expiresAt)) {
        googleAccessToken = null;
      }
      tokenSource = "profile";
    }

    if (googleRefreshToken && !googleAccessToken) {
      googleAccessToken = await refreshAccessToken(googleRefreshToken);
    }

    if (!googleAccessToken) {
      const ownerTokens = await getOwnerTokens(supabase, user.id);
      googleAccessToken = ownerTokens?.accessToken || null;
      googleRefreshToken = ownerTokens?.refreshToken || null;
      if (ownerTokens?.expiresAt && isTokenExpired(ownerTokens.expiresAt)) {
        googleAccessToken = null;
      }
      tokenSource = "owner";
      if (googleRefreshToken && !googleAccessToken) {
        googleAccessToken = await refreshAccessToken(googleRefreshToken);
      }
    }

    if (!googleAccessToken) {
      console.error("No valid Google token", {
        userId: user.id,
        tokenSource,
        hasAccessToken: Boolean(googleAccessToken),
        hasRefreshToken: Boolean(googleRefreshToken),
      });
      return new Response(
        JSON.stringify({
          error: "No valid Google access token",
          tokenSource,
          hasAccessToken: Boolean(googleAccessToken),
          hasRefreshToken: Boolean(googleRefreshToken),
        }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    let result;

    switch (action) {
      case "listSites":
        result = await fetchSearchConsole(
          googleAccessToken,
          "https://searchconsole.googleapis.com/webmasters/v3/sites"
        );
        break;

      case "getSearchAnalytics":
        if (!siteUrl) {
          return new Response(
            JSON.stringify({ error: "Site URL is required" }),
            { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        result = await fetchSearchConsole(
          googleAccessToken,
          `https://searchconsole.googleapis.com/webmasters/v3/sites/${encodeURIComponent(siteUrl)}/searchAnalytics/query`,
          {
            startDate: startDate || new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            endDate: endDate || new Date().toISOString().split('T')[0],
            dimensions: ["query"],
            rowLimit: 10,
          }
        );
        break;

      case "getSearchQueryPages":
        if (!siteUrl) {
          return new Response(
            JSON.stringify({ error: "Site URL is required" }),
            { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        result = await fetchSearchConsole(
          googleAccessToken,
          `https://searchconsole.googleapis.com/webmasters/v3/sites/${encodeURIComponent(siteUrl)}/searchAnalytics/query`,
          {
            startDate: startDate || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
            endDate: endDate || new Date().toISOString().split("T")[0],
            dimensions: ["query", "page"],
            rowLimit: 250,
          }
        );
        break;

      case "getSearchSummary":
        if (!siteUrl) {
          return new Response(
            JSON.stringify({ error: "Site URL is required" }),
            { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        result = await fetchSearchConsole(
          googleAccessToken,
          `https://searchconsole.googleapis.com/webmasters/v3/sites/${encodeURIComponent(siteUrl)}/searchAnalytics/query`,
          {
            startDate: startDate || new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            endDate: endDate || new Date().toISOString().split('T')[0],
            dimensions: [],
            rowLimit: 1,
          }
        );
        break;

      default:
        return new Response(
          JSON.stringify({ error: `Invalid action: ${action}` }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
    }

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("Edge function error:", error);
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
