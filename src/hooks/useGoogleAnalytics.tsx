import { useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface AnalyticsAccount {
  account: string;
  displayName: string;
  propertySummaries?: Array<{
    property: string;
    displayName: string;
  }>;
}

interface AnalyticsData {
  visitors: number;
  pageViews: number;
  sessions: number;
  bounceRate: number;
  avgSessionDuration: number;
  dailyData: Array<{
    date: string;
    visitors: number;
    pageViews: number;
  }>;
  trafficSources: Array<{
    name: string;
    value: number;
  }>;
  topPages: Array<{
    path: string;
    title: string;
    views: number;
    unique: number;
  }>;
  devices: Array<{
    name: string;
    sessions: number;
    percentage: number;
  }>;
}

export function useGoogleAnalytics() {
  const [loading, setLoading] = useState(false);
  const [accounts, setAccounts] = useState<AnalyticsAccount[]>([]);
  const [data, setData] = useState<AnalyticsData | null>(null);

  const getTokensFromDb = async () => {
    const { data: sessionData } = await supabase.auth.getSession();
    if (!sessionData.session?.user) {
      return { accessToken: null, refreshToken: null };
    }

    const { data: profile, error } = await supabase
      .from("profiles")
      .select("google_access_token, google_refresh_token")
      .eq("user_id", sessionData.session.user.id)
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

  const callAnalyticsApi = async (action: string, params: object = {}) => {
    const { accessToken, refreshToken } = await getTokensFromDb();
    
    if (!accessToken && !refreshToken) {
      throw new Error("Pas d'acces a Google Analytics. Veuillez vous reconnecter.");
    }

    const { data: sessionData } = await supabase.auth.getSession();
    if (!sessionData.session) {
      throw new Error("Non autorise");
    }

    const response = await supabase.functions.invoke("google-analytics", {
      body: {
        action,
        accessToken,
        refreshToken,
        userId: sessionData.session.user.id,
        ...params,
      },
    });

    if (response.error) {
      throw new Error(response.error.message);
    }

    return response.data;
  };

  const fetchAccounts = useCallback(async () => {
    setLoading(true);
    try {
      const result = await callAnalyticsApi("listAccounts");
      const accountsList = result.accountSummaries || [];
      setAccounts(accountsList);
      return accountsList;
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Erreur inconnue";
      console.error("Error fetching accounts:", error);
      toast.error("Erreur de chargement des comptes : " + message);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchAnalyticsData = useCallback(async (
    propertyId: string,
    startDate: string = "7daysAgo",
    endDate: string = "today"
  ) => {
    setLoading(true);
    try {
      const [reportData, trafficData, pagesData, devicesData] = await Promise.all([
        callAnalyticsApi("getReport", { propertyId, startDate, endDate }),
        callAnalyticsApi("getTrafficSources", { propertyId, startDate, endDate }),
        callAnalyticsApi("getTopPages", { propertyId, startDate, endDate }),
        callAnalyticsApi("getDevices", { propertyId, startDate, endDate }),
      ]);

      // Parse main report
      const rows = reportData.rows || [];
      let totalVisitors = 0;
      let totalPageViews = 0;
      let totalSessions = 0;
      let totalBounceRate = 0;
      let totalDuration = 0;

      const dailyData = rows.map((row: any) => {
        const date = row.dimensionValues[0].value;
        const visitors = parseInt(row.metricValues[0].value) || 0;
        const views = parseInt(row.metricValues[1].value) || 0;
        const sessions = parseInt(row.metricValues[2].value) || 0;
        const bounce = parseFloat(row.metricValues[3].value) || 0;
        const duration = parseFloat(row.metricValues[4].value) || 0;

        totalVisitors += visitors;
        totalPageViews += views;
        totalSessions += sessions;
        totalBounceRate += bounce;
        totalDuration += duration;

        return {
          date: formatDate(date),
          visitors,
          pageViews: views,
        };
      });

      // Parse traffic sources
      const trafficRows = trafficData.rows || [];
      const totalTrafficSessions = trafficRows.reduce(
        (sum: number, row: any) => sum + parseInt(row.metricValues[0].value),
        0
      );

      const trafficSources = trafficRows.map((row: any) => ({
        name: row.dimensionValues[0].value,
        value: Math.round(
          (parseInt(row.metricValues[0].value) / totalTrafficSessions) * 100
        ),
      }));

      // Parse top pages
      const pagesRows = pagesData.rows || [];
      const topPages = pagesRows.slice(0, 5).map((row: any) => ({
        path: row.dimensionValues[0].value,
        title: row.dimensionValues[1].value || row.dimensionValues[0].value,
        views: parseInt(row.metricValues[0].value) || 0,
        unique: parseInt(row.metricValues[1].value) || 0,
      }));

      // Parse devices
      const devicesRows = devicesData.rows || [];
      const totalDeviceSessions = devicesRows.reduce(
        (sum: number, row: any) => sum + parseInt(row.metricValues[0].value),
        0
      );

      const devices = devicesRows.map((row: any) => {
        const sessions = parseInt(row.metricValues[0].value) || 0;
        return {
          name: row.dimensionValues[0].value,
          sessions,
          percentage: Math.round((sessions / totalDeviceSessions) * 100),
        };
      });

      const analyticsData: AnalyticsData = {
        visitors: totalVisitors,
        pageViews: totalPageViews,
        sessions: totalSessions,
        bounceRate: rows.length > 0 ? Math.round(totalBounceRate / rows.length * 100) : 0,
        avgSessionDuration: rows.length > 0 ? Math.round(totalDuration / rows.length) : 0,
        dailyData,
        trafficSources,
        topPages,
        devices,
      };

      setData(analyticsData);
      return analyticsData;
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Erreur inconnue";
      console.error("Error fetching analytics:", error);
      toast.error("Erreur de chargement des donnees : " + message);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    loading,
    accounts,
    data,
    fetchAccounts,
    fetchAnalyticsData,
  };
}

function formatDate(dateStr: string): string {
  // Format: YYYYMMDD -> Mon, Tue, etc
  if (dateStr.length === 8) {
    const year = dateStr.slice(0, 4);
    const month = dateStr.slice(4, 6);
    const day = dateStr.slice(6, 8);
    const date = new Date(`${year}-${month}-${day}`);
    return date.toLocaleDateString("fr-FR", { weekday: "short" });
  }
  return dateStr;
}
