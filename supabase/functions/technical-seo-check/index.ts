import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

function normalizeSiteUrl(input: string) {
  if (!input) return "";
  if (input.startsWith("sc-domain:")) {
    return `https://${input.replace("sc-domain:", "")}`;
  }
  if (!/^https?:\/\//i.test(input)) {
    return `https://${input}`;
  }
  return input;
}

async function probe(url: string) {
  try {
    const response = await fetch(url, { method: "GET", redirect: "follow" });
    return { ok: response.ok, status: response.status };
  } catch {
    return { ok: false, status: null as number | null };
  }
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
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser(token);

    if (userError || !user) {
      return new Response(JSON.stringify({ error: "Invalid user token" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { propertyId, siteUrl } = await req.json();
    if (!propertyId || !siteUrl) {
      return new Response(JSON.stringify({ error: "Missing propertyId or siteUrl" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const root = normalizeSiteUrl(siteUrl).replace(/\/$/, "");
    const homeProbe = await probe(root);
    const robotsProbe = await probe(`${root}/robots.txt`);
    const sitemapProbe = await probe(`${root}/sitemap.xml`);

    const payload = {
      property_id: propertyId,
      user_id: user.id,
      site_url: root,
      homepage_status: homeProbe.status,
      robots_ok: robotsProbe.ok,
      sitemap_ok: sitemapProbe.ok,
      notes: null as string | null,
    };

    const { data, error } = await supabase
      .from("technical_seo_checks")
      .insert(payload)
      .select("id, site_url, checked_at, homepage_status, robots_ok, sitemap_ok, notes")
      .single();

    if (error) {
      return new Response(JSON.stringify({ error: "Failed to save check", details: error.message }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify(data), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
