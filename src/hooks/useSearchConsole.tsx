import { useState, useCallback, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

interface SearchConsoleSite {
  siteUrl: string;
  permissionLevel: string;
}

interface SearchConsoleData {
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
  topQueries: Array<{
    query: string;
    clicks: number;
    impressions: number;
    ctr: number;
    position: number;
  }>;
  queryPages: Array<{
    query: string;
    page: string;
    clicks: number;
    impressions: number;
    ctr: number;
    position: number;
  }>;
}

export function useSearchConsole() {
  const { session } = useAuth();
  const [loading, setLoading] = useState(false);
  const [sites, setSites] = useState<SearchConsoleSite[]>([]);
  const [data, setData] = useState<SearchConsoleData | null>(null);
  const cacheRef = useRef(new Map<string, SearchConsoleData>());

  // Supabase access token for edge function authentication
  const supabaseAccessToken = session?.access_token;

  const getTokensFromDb = async () => {
    if (!session?.user) {
      return { accessToken: null, refreshToken: null };
    }

    const { data: profile, error } = await supabase
      .from("profiles")
      .select("google_access_token, google_refresh_token")
      .eq("user_id", session.user.id)
      .maybeSingle();

    if (error || !profile) {
      console.error("Error fetching tokens:", error);
      return { accessToken: null, refreshToken: null };
    }

    return {
      accessToken: profile.google_access_token,
      refreshToken: profile.google_refresh_token,
    };
  };

  const callSearchConsoleApi = async (action: string, params: object = {}) => {
    const { accessToken, refreshToken } = await getTokensFromDb();

    const { data: sessionData } = await supabase.auth.getSession();
    if (!sessionData.session) {
      throw new Error("Non autorise");
    }

    const response = await supabase.functions.invoke("google-search-console", {
      body: {
        action,
        accessToken,
        refreshToken,
        userId: sessionData.session.user.id,
        ...params,
      },
    });

    if (response.error) {
      const context = (response.error as any).context;
      const details = context?.body
        ? typeof context.body === "string"
          ? context.body
          : JSON.stringify(context.body)
        : "";
      const message = details ? `${response.error.message} - ${details}` : response.error.message;
      throw new Error(message);
    }

    return response.data;
  };

  const shouldSuppressToast = (message: string) => {
    return (
      message.includes("Search Console API error") ||
      message.includes("Edge Function returned a non-2xx status code")
    );
  };

  const fetchSites = useCallback(async () => {
    setLoading(true);
    try {
      const result = await callSearchConsoleApi("listSites");
      const siteList = result.siteEntry || [];
      setSites(siteList);
      return siteList;
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Erreur inconnue";
      console.error("Error fetching search console sites:", error);
      if (!shouldSuppressToast(message)) {
        toast.error("Erreur de chargement des sites : " + message);
      }
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchSearchAnalytics = useCallback(async (
    siteUrl: string,
    startDate: string,
    endDate: string
  ) => {
    setLoading(true);
    try {
      const cacheKey = `${siteUrl}:${startDate}:${endDate}`;
      const cached = cacheRef.current.get(cacheKey);
      if (cached) {
        setData(cached);
        return cached;
      }

      const [summaryResult, queriesResult, queryPagesResult] = await Promise.all([
        callSearchConsoleApi("getSearchSummary", { siteUrl, startDate, endDate }),
        callSearchConsoleApi("getSearchAnalytics", { siteUrl, startDate, endDate }),
        callSearchConsoleApi("getSearchQueryPages", { siteUrl, startDate, endDate }),
      ]);

      const summaryRow = (summaryResult.rows || [])[0] || {};
      const totalClicks = Number(summaryRow.clicks || 0);
      const totalImpressions = Number(summaryRow.impressions || 0);
      const averagePosition = Number(summaryRow.position || 0);
      const totalCtr = Number(summaryRow.ctr || 0);

      const rows = queriesResult.rows || [];
      const topQueries = rows.slice(0, 5).map((row: any) => {
        const clicks = Number(row.clicks || 0);
        const impressions = Number(row.impressions || 0);
        const ctr = Number(row.ctr || 0);
        const position = Number(row.position || 0);

        return {
          query: row.keys?.[0] || "-",
          clicks,
          impressions,
          ctr,
          position,
        };
      });

      const queryPagesRows = queryPagesResult.rows || [];
      const queryPages = queryPagesRows.map((row: any) => ({
        query: row.keys?.[0] || "-",
        page: row.keys?.[1] || "-",
        clicks: Number(row.clicks || 0),
        impressions: Number(row.impressions || 0),
        ctr: Number(row.ctr || 0),
        position: Number(row.position || 0),
      }));

      const analyticsData: SearchConsoleData = {
        clicks: totalClicks,
        impressions: totalImpressions,
        ctr: totalCtr ? Math.round(totalCtr * 1000) / 10 : 0,
        position: averagePosition ? Math.round(averagePosition * 10) / 10 : 0,
        topQueries,
        queryPages,
      };

      cacheRef.current.set(cacheKey, analyticsData);
      setData(analyticsData);
      return analyticsData;
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Erreur inconnue";
      console.error("Error fetching search analytics:", error);
      if (!shouldSuppressToast(message)) {
        toast.error("Erreur de chargement des donnees : " + message);
      }
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    loading,
    sites,
    data,
    fetchSites,
    fetchSearchAnalytics,
  };
}
