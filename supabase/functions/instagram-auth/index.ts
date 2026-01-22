import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const META_APP_ID = Deno.env.get("META_APP_ID");
const META_APP_SECRET = Deno.env.get("META_APP_SECRET");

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

    const { code, redirectUri } = await req.json();
    if (!code || !redirectUri) {
      return new Response(JSON.stringify({ error: "Missing code or redirectUri" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (!META_APP_ID || !META_APP_SECRET) {
      return new Response(JSON.stringify({ error: "Missing Meta app credentials" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const shortTokenData = await fetchJson(
      `https://graph.facebook.com/v19.0/oauth/access_token?client_id=${META_APP_ID}` +
        `&redirect_uri=${encodeURIComponent(redirectUri)}` +
        `&client_secret=${META_APP_SECRET}` +
        `&code=${encodeURIComponent(code)}`
    );

    const shortToken = shortTokenData.access_token as string;
    const longTokenData = await fetchJson(
      `https://graph.facebook.com/v19.0/oauth/access_token?grant_type=fb_exchange_token` +
        `&client_id=${META_APP_ID}` +
        `&client_secret=${META_APP_SECRET}` +
        `&fb_exchange_token=${encodeURIComponent(shortToken)}`
    );

    const longToken = longTokenData.access_token as string;
    const expiresIn = Number(longTokenData.expires_in || 0);
    const expiresAt = new Date(Date.now() + Math.max(expiresIn - 300, 0) * 1000).toISOString();

    const pagesData = await fetchJson(
      `https://graph.facebook.com/v19.0/me/accounts?access_token=${encodeURIComponent(longToken)}`
    );

    const pages = pagesData?.data || [];
    let igAccount = null;
    let pageId = null;
    let igUserId = null;
    let igUsername = null;
    const checkedPages: Array<{ id: string; name?: string; hasInstagram: boolean }> = [];

    for (const page of pages) {
      const pageInfo = await fetchJson(
        `https://graph.facebook.com/v19.0/${page.id}?fields=instagram_business_account{name,username,profile_picture_url,followers_count,media_count}&access_token=${encodeURIComponent(longToken)}`
      );
      checkedPages.push({
        id: page.id,
        name: page.name,
        hasInstagram: Boolean(pageInfo?.instagram_business_account?.id),
      });
      if (pageInfo?.instagram_business_account?.id) {
        igAccount = pageInfo.instagram_business_account;
        pageId = page.id;
        igUserId = igAccount.id;
        igUsername = igAccount.username;
        break;
      }
    }

    if (!igUserId) {
      return new Response(JSON.stringify({ error: "No Instagram business account found", pages: checkedPages }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { error: updateError } = await supabase
      .from("profiles")
      .update({
        instagram_access_token: longToken,
        instagram_token_expires_at: expiresAt,
        instagram_user_id: igUserId,
        instagram_username: igUsername,
        instagram_page_id: pageId,
      })
      .eq("user_id", user.id);

    if (updateError) {
      console.error("Error saving Instagram tokens:", updateError);
      return new Response(JSON.stringify({ error: "Failed to save Instagram tokens" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(
      JSON.stringify({
        instagram_user_id: igUserId,
        instagram_username: igUsername,
        instagram_page_id: pageId,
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
