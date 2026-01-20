import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

type TokenInfo = {
  accessToken: string | null;
  expiresAt: string | null;
  userId: string | null;
};

function isTokenExpired(expiresAt?: string | null) {
  if (!expiresAt) return false;
  const expiry = new Date(expiresAt).getTime();
  if (Number.isNaN(expiry)) return false;
  return Date.now() >= expiry - 60_000;
}

async function getUserInstagramToken(
  supabase: ReturnType<typeof createClient>,
  userId: string
): Promise<TokenInfo | null> {
  const { data: profile, error } = await supabase
    .from("profiles")
    .select("instagram_access_token, instagram_token_expires_at, instagram_user_id")
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    console.error("Error fetching Instagram tokens:", error);
    return null;
  }

  return {
    accessToken: profile?.instagram_access_token || null,
    expiresAt: profile?.instagram_token_expires_at || null,
    userId: profile?.instagram_user_id || null,
  };
}

async function getOwnerInstagramToken(
  supabase: ReturnType<typeof createClient>,
  userId: string,
  propertyId?: string
): Promise<TokenInfo | null> {
  let ownerUserId: string | null = null;

  if (propertyId) {
    const { data: ownerRow, error } = await supabase
      .from("site_members")
      .select("user_id")
      .eq("property_id", propertyId)
      .eq("role", "owner")
      .maybeSingle();
    if (error) {
      console.error("Error fetching owner:", error);
      return null;
    }
    ownerUserId = ownerRow?.user_id || null;
  }

  if (!ownerUserId) {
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
    ownerUserId = ownerRow?.user_id || null;
  }

  if (!ownerUserId) {
    return null;
  }

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("instagram_access_token, instagram_token_expires_at, instagram_user_id")
    .eq("user_id", ownerUserId)
    .maybeSingle();

  if (error) {
    console.error("Error fetching owner Instagram tokens:", error);
    return null;
  }

  return {
    accessToken: profile?.instagram_access_token || null,
    expiresAt: profile?.instagram_token_expires_at || null,
    userId: profile?.instagram_user_id || null,
  };
}

async function fetchJson(url: string) {
  const response = await fetch(url);
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.error?.message || "Meta API error");
  }
  return data;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Missing authorization header" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const token = authHeader.replace(/^Bearer\s+/i, "");
    const { data: { user }, error: userError } = await supabase.auth.getUser(token);

    if (userError || !user) {
      return new Response(
        JSON.stringify({ error: "Invalid user token", details: userError?.message || null }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const { startDate, endDate, propertyId } = await req.json();

    let tokenInfo = await getUserInstagramToken(supabase, user.id);
    if (!tokenInfo?.accessToken || !tokenInfo?.userId || isTokenExpired(tokenInfo.expiresAt)) {
      tokenInfo = await getOwnerInstagramToken(supabase, user.id, propertyId);
    }

    if (!tokenInfo?.accessToken || !tokenInfo?.userId) {
      return new Response(JSON.stringify({ error: "No Instagram token available" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const accessToken = tokenInfo.accessToken;
    const igUserId = tokenInfo.userId;

    const profileData = await fetchJson(
      `https://graph.facebook.com/v19.0/${igUserId}?fields=username,followers_count,media_count&access_token=${encodeURIComponent(accessToken)}`
    );

    const insightsMetrics = [
      "impressions",
      "reach",
      "profile_views",
      "website_clicks",
    ];

    const insightsData = await fetchJson(
      `https://graph.facebook.com/v19.0/${igUserId}/insights?metric=${insightsMetrics.join(",")}` +
        `&period=day&since=${encodeURIComponent(startDate || "7daysAgo")}` +
        `&until=${encodeURIComponent(endDate || "today")}` +
        `&access_token=${encodeURIComponent(accessToken)}`
    );

    const metricTotals = new Map<string, number>();
    for (const item of insightsData?.data || []) {
      const total = (item.values || []).reduce((sum: number, row: { value?: number }) => sum + Number(row.value || 0), 0);
      metricTotals.set(item.name, total);
    }

    const mediaData = await fetchJson(
      `https://graph.facebook.com/v19.0/${igUserId}/media?fields=id,media_type,timestamp&limit=50&access_token=${encodeURIComponent(accessToken)}`
    );

    const media = mediaData?.data || [];
    const posts = media.filter((item: { media_type: string }) => item.media_type !== "STORY");
    const stories = media.filter((item: { media_type: string }) => item.media_type === "STORY");

    return new Response(
      JSON.stringify({
        username: profileData?.username || null,
        followers: Number(profileData?.followers_count || 0),
        mediaCount: Number(profileData?.media_count || 0),
        reach: metricTotals.get("reach") || 0,
        impressions: metricTotals.get("impressions") || 0,
        profileViews: metricTotals.get("profile_views") || 0,
        websiteClicks: metricTotals.get("website_clicks") || 0,
        postsCount: posts.length,
        storiesCount: stories.length,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error("Edge function error:", error);
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
