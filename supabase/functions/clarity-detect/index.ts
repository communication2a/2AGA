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

async function fetchHtml(url: string) {
  const response = await fetch(url, { method: "GET", redirect: "follow" });
  if (!response.ok) {
    throw new Error(`Site inaccessible (${response.status})`);
  }
  return await response.text();
}

function extractClarityProjectId(html: string): string | null {
  const patterns = [
    /clarity\.ms\/tag\/([a-zA-Z0-9]+)/i,
    /\"script\",\s*\"([a-zA-Z0-9]+)\"\)/i,
    /clarity\(\s*\"set\"\s*,\s*\"project\"\s*,\s*\"([a-zA-Z0-9]+)\"\s*\)/i,
  ];

  for (const pattern of patterns) {
    const match = html.match(pattern);
    if (match?.[1]) {
      return match[1];
    }
  }

  return null;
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

    const { data: ownerRow, error: ownerError } = await supabase
      .from("site_members")
      .select("id")
      .eq("property_id", propertyId)
      .eq("user_id", user.id)
      .eq("role", "owner")
      .maybeSingle();

    if (ownerError) {
      return new Response(JSON.stringify({ error: "Owner check failed", details: ownerError.message }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (!ownerRow) {
      return new Response(JSON.stringify({ error: "Only owner can configure Clarity" }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const rootUrl = normalizeSiteUrl(siteUrl).replace(/\/$/, "");
    const html = await fetchHtml(rootUrl);
    const projectId = extractClarityProjectId(html);

    if (!projectId) {
      return new Response(JSON.stringify({ error: "Clarity project id not found on homepage" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { data, error } = await supabase
      .from("site_integrations")
      .upsert(
        {
          property_id: propertyId,
          user_id: user.id,
          clarity_project_id: projectId,
          clarity_enabled: true,
        },
        { onConflict: "property_id" }
      )
      .select("id, property_id, clarity_project_id, clarity_enabled")
      .single();

    if (error) {
      return new Response(JSON.stringify({ error: "Failed to save integration", details: error.message }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ integration: data, siteUrl: rootUrl }), {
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
