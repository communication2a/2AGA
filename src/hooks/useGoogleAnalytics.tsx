import { useState, useCallback, useRef } from "react";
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
  compare?: {
    visitors: number;
    pageViews: number;
    sessions: number;
    bounceRate: number;
    avgSessionDuration: number;
  };
  compareDailyData?: Array<{
    date: string;
    visitors: number;
    pageViews: number;
  }>;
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
  campaigns: Array<{
    name: string;
    sessions: number;
  }>;
  countries: Array<{
    name: string;
    sessions: number;
  }>;
  events: Array<{
    name: string;
    count: number;
  }>;
}

interface AnalyticsReportRow {
  dimensionValues: Array<{ value: string }>;
  metricValues: Array<{ value: string }>;
}

interface AnalyticsReportData {
  rows?: AnalyticsReportRow[];
}

export function useGoogleAnalytics() {
  const [loading, setLoading] = useState(false);
  const [accounts, setAccounts] = useState<AnalyticsAccount[]>([]);
  const [data, setData] = useState<AnalyticsData | null>(null);
  const cacheRef = useRef(new Map<string, AnalyticsData>());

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

  const callAnalyticsApi = useCallback(async (action: string, params: object = {}) => {
    const { accessToken, refreshToken } = await getTokensFromDb();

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
      const context = (response.error as { context?: { body?: string | object } }).context;
      const details = context?.body
        ? typeof context.body === "string"
          ? context.body
          : JSON.stringify(context.body)
        : "";
      const message = details ? `${response.error.message} - ${details}` : response.error.message;
      throw new Error(message);
    }

    return response.data;
  }, []);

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
  }, [callAnalyticsApi]);

  const fetchAnalyticsData = useCallback(async (
    propertyId: string,
    startDate: string = "7daysAgo",
    endDate: string = "today",
    compareStartDate?: string,
    compareEndDate?: string
  ) => {
    setLoading(true);
    try {
      const cacheKey = [
        propertyId,
        startDate,
        endDate,
        compareStartDate || "",
        compareEndDate || "",
      ].join(":");
      const cached = cacheRef.current.get(cacheKey);
      if (cached) {
        setData(cached);
        return cached;
      }

      const comparePromise = compareStartDate && compareEndDate
        ? callAnalyticsApi("getReport", {
            propertyId,
            startDate: compareStartDate,
            endDate: compareEndDate,
          })
        : Promise.resolve(null);

      const [
        reportData,
        compareReportData,
        trafficData,
        pagesData,
        devicesData,
        campaignsData,
        countriesData,
        eventsData,
      ] = await Promise.all([
        callAnalyticsApi("getReport", { propertyId, startDate, endDate }),
        comparePromise,
        callAnalyticsApi("getTrafficSources", { propertyId, startDate, endDate }),
        callAnalyticsApi("getTopPages", { propertyId, startDate, endDate }),
        callAnalyticsApi("getDevices", { propertyId, startDate, endDate }),
        callAnalyticsApi("getCampaigns", { propertyId, startDate, endDate }),
        callAnalyticsApi("getCountries", { propertyId, startDate, endDate }),
        callAnalyticsApi("getEvents", { propertyId, startDate, endDate }),
      ]);

      const reportParsed = parseReport(reportData);
      const dailyData = reportParsed.dailyData;
      const totals = reportParsed.totals;
      const compareParsed = compareReportData ? parseReport(compareReportData) : undefined;
      const compareTotals = compareParsed?.totals;

      // Parse traffic sources
      const trafficRows = (trafficData as AnalyticsReportData).rows || [];
      const totalTrafficSessions = trafficRows.reduce(
        (sum: number, row) => sum + parseInt(row.metricValues[0].value),
        0
      );

      const trafficSources = trafficRows.map((row) => ({
        name: row.dimensionValues[0].value,
        value: Math.round(
          (parseInt(row.metricValues[0].value) / totalTrafficSessions) * 100
        ),
      }));

      // Parse top pages
      const pagesRows = (pagesData as AnalyticsReportData).rows || [];
      const topPages = pagesRows.slice(0, 5).map((row) => ({
        path: row.dimensionValues[0].value,
        title: row.dimensionValues[1].value || row.dimensionValues[0].value,
        views: parseInt(row.metricValues[0].value) || 0,
        unique: parseInt(row.metricValues[1].value) || 0,
      }));

      // Parse devices
      const devicesRows = (devicesData as AnalyticsReportData).rows || [];
      const totalDeviceSessions = devicesRows.reduce(
        (sum: number, row) => sum + parseInt(row.metricValues[0].value),
        0
      );

      const devices = devicesRows.map((row) => {
        const sessions = parseInt(row.metricValues[0].value) || 0;
        return {
          name: row.dimensionValues[0].value,
          sessions,
          percentage: Math.round((sessions / totalDeviceSessions) * 100),
        };
      });

      const campaignsRows = (campaignsData as AnalyticsReportData).rows || [];
      const campaigns = campaignsRows.map((row) => ({
        name: row.dimensionValues[0].value || "(not set)",
        sessions: parseInt(row.metricValues[0].value) || 0,
      }));

      const countriesRows = (countriesData as AnalyticsReportData).rows || [];
      const countries = countriesRows.map((row) => ({
        name: row.dimensionValues[0].value || "(not set)",
        sessions: parseInt(row.metricValues[0].value) || 0,
      }));

      const eventsRows = (eventsData as AnalyticsReportData).rows || [];
      const events = eventsRows.map((row) => ({
        name: row.dimensionValues[0].value || "(not set)",
        count: parseInt(row.metricValues[0].value) || 0,
      }));

      const analyticsData: AnalyticsData = {
        visitors: totals.visitors,
        pageViews: totals.pageViews,
        sessions: totals.sessions,
        bounceRate: totals.bounceRate,
        avgSessionDuration: totals.avgSessionDuration,
        compare: compareTotals,
        compareDailyData: compareParsed?.dailyData,
        dailyData,
        trafficSources,
        topPages,
        devices,
        campaigns,
        countries,
        events,
      };

      cacheRef.current.set(cacheKey, analyticsData);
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
  }, [callAnalyticsApi]);

  return {
    loading,
    accounts,
    data,
    fetchAccounts,
    fetchAnalyticsData,
  };
}

function formatIsoDate(dateStr: string): string {
  // Format: YYYYMMDD -> YYYY-MM-DD
  if (dateStr.length === 8) {
    const year = dateStr.slice(0, 4);
    const month = dateStr.slice(4, 6);
    const day = dateStr.slice(6, 8);
    return `${year}-${month}-${day}`;
  }
  return dateStr;
}

function parseReport(reportData: AnalyticsReportData) {
  const rows = reportData.rows || [];
  let totalVisitors = 0;
  let totalPageViews = 0;
  let totalSessions = 0;
  let totalBounceRate = 0;
  let totalDuration = 0;

  const dailyData = rows.map((row) => {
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
      date: formatIsoDate(date),
      visitors,
      pageViews: views,
    };
  }).sort((a, b) => a.date.localeCompare(b.date));

  return {
    totals: {
      visitors: totalVisitors,
      pageViews: totalPageViews,
      sessions: totalSessions,
      bounceRate: rows.length > 0 ? Math.round((totalBounceRate / rows.length) * 100) : 0,
      avgSessionDuration: rows.length > 0 ? Math.round(totalDuration / rows.length) : 0,
    },
    dailyData,
  };
}
