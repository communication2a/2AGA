import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

type TokensMap = Record<string, string>;

type ClarityMetricRow = {
  metricName?: string;
  information?: Array<Record<string, unknown>>;
};

function toNumber(value: unknown): number {
  const num = Number(value);
  return Number.isFinite(num) ? num : 0;
}

function sumFields(rows: Array<Record<string, unknown>>, fields: string[]) {
  return rows.reduce((acc, row) => {
    for (const field of fields) {
      if (field in row) {
        acc += toNumber(row[field]);
      }
    }
    return acc;
  }, 0);
}

function parseSummary(metrics: ClarityMetricRow[]) {
  const byName = (name: string) =>
    metrics.find((m) => (m.metricName || "").toLowerCase() === name.toLowerCase())?.information || [];

  const trafficRows = byName("Traffic");
  const frustrationRows = byName("FrustrationSignals");
  const engagementRows = byName("EngagementTime");
  const scrollRows = byName("ScrollDepth");

  const sessions = sumFields(trafficRows, ["TotalSessionCount", "totalSessionCount"]);
  const users = sumFields(trafficRows, ["TotalUserCount", "totalUserCount"]);
  const pageViews = sumFields(trafficRows, ["TotalPageCount", "totalPageCount"]);

  const rageClicks = sumFields(frustrationRows, ["TotalRageClickCount", "totalRageClickCount"]);
  const deadClicks = sumFields(frustrationRows, ["TotalDeadClickCount", "totalDeadClickCount"]);
  const quickbacks = sumFields(frustrationRows, ["TotalQuickbackClickCount", "totalQuickbackClickCount"]);
  const scriptErrors = sumFields(frustrationRows, ["TotalScriptErrorCount", "totalScriptErrorCount"]);

  const engagementTime = sumFields(engagementRows, ["AverageEngagementTime", "averageEngagementTime"]);
  const scrollDepth = sumFields(scrollRows, ["AverageScrollDepth", "averageScrollDepth"]);

  return {
    sessions,
    users,
    pageViews,
    rageClicks,
    deadClicks,
    quickbacks,
    scriptErrors,
    engagementTime,
    scrollDepth,
  };
}

function parseJwtSub(token: string): string | null {
  try {
    const parts = token.split(".");
    if (parts.length < 2) return null;
    const payload = JSON.parse(atob(parts[1]));
    return payload?.sub ? String(payload.sub) : null;
  } catch {
    return null;
  }
}

async function fetchClarityMetrics(token: string, numOfDays: number) {
  const url = `https://www.clarity.ms/export-data/api/v1/project-live-insights?numOfDays=${numOfDays}`;
  const response = await fetch(url, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/json",
    },
  });

  const raw = await response.text();
  let data: Record<string, unknown> | null = null;
  try {
    data = raw ? (JSON.parse(raw) as Record<string, unknown>) : null;
  } catch {
    data = null;
  }

  if (!response.ok) {
    const message =
      (data?.message as string | undefined) ||
      (data?.error as string | undefined) ||
      raw ||
      `Clarity API error ${response.status}`;
    throw new Error(message);
  }

  if (!data) {
    throw new Error("Invalid Clarity API response");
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

    const { propertyId, numOfDays = 3, tokenKey: requestTokenKey } = await req.json();
    if (!propertyId) {
      return new Response(JSON.stringify({ error: "Missing propertyId" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { data: memberRow, error: memberError } = await supabase
      .from("site_members")
      .select("id")
      .eq("property_id", propertyId)
      .eq("user_id", user.id)
      .maybeSingle();

    if (memberError || !memberRow) {
      return new Response(JSON.stringify({ error: "Forbidden" }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { data: integration, error: integrationError } = await supabase
      .from("site_integrations")
      .select("id, clarity_enabled, clarity_project_id, clarity_token_key")
      .eq("property_id", propertyId)
      .maybeSingle();

    if (integrationError || !integration) {
      return new Response(JSON.stringify({ error: "Clarity integration not configured" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const rawTokens = Deno.env.get("CLARITY_EXPORT_TOKENS_JSON");
    if (!rawTokens) {
      return new Response(JSON.stringify({ error: "CLARITY_EXPORT_TOKENS_JSON secret missing" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const tokensMap = JSON.parse(rawTokens) as TokensMap;

    const requestedKey = typeof requestTokenKey === "string" ? requestTokenKey.trim() : "";
    let tokenKey = requestedKey || integration.clarity_token_key || "";
    if (tokenKey && !tokensMap[tokenKey]) {
      const insensitiveMatch = Object.keys(tokensMap).find((key) => key.toLowerCase() === tokenKey.toLowerCase());
      if (insensitiveMatch) {
        tokenKey = insensitiveMatch;
      }
    }
    if (!tokenKey && integration.clarity_project_id) {
      const match = Object.entries(tokensMap).find(([, tkn]) => parseJwtSub(tkn) === integration.clarity_project_id);
      if (match) {
        tokenKey = match[0];
      }
    }

    if ((!tokenKey || !tokensMap[tokenKey]) && tokensMap["2a Organisation"]) {
      tokenKey = "2a Organisation";
    }

    if (!tokenKey || !tokensMap[tokenKey]) {
      const availableKeys = Object.keys(tokensMap);
      const fallbackKey = availableKeys[0] || "";
      if (fallbackKey) {
        tokenKey = fallbackKey;
      }
    }

    if (!tokenKey || !tokensMap[tokenKey]) {
      return new Response(
        JSON.stringify({
          error: "No valid Clarity token key found",
          availableKeys: Object.keys(tokensMap),
        }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const requestedDays = Math.max(1, Math.min(3, Number(numOfDays) || 3));
    let days = requestedDays;
    let clarityData = await fetchClarityMetrics(tokensMap[tokenKey], days);
    let metrics = Array.isArray(clarityData?.metricData) ? (clarityData.metricData as ClarityMetricRow[]) : [];

    if (metrics.length === 0 && requestedDays < 3) {
      days = 3;
      clarityData = await fetchClarityMetrics(tokensMap[tokenKey], days);
      metrics = Array.isArray(clarityData?.metricData) ? (clarityData.metricData as ClarityMetricRow[]) : [];
    }
    const summary = parseSummary(metrics);

    const projectId = parseJwtSub(tokensMap[tokenKey]);
    return new Response(
      JSON.stringify({
        tokenKey,
        projectId,
        numOfDays: days,
        requestedNumOfDays: requestedDays,
        summary,
        metricData: metrics,
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
