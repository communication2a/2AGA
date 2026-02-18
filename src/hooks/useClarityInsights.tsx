import { useCallback, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export interface ClaritySummary {
  sessions: number;
  users: number;
  pageViews: number;
  rageClicks: number;
  deadClicks: number;
  quickbacks: number;
  scriptErrors: number;
  engagementTime: number;
  scrollDepth: number;
}

export interface ClarityInsightsResult {
  tokenKey: string;
  projectId: string | null;
  numOfDays: number;
  requestedNumOfDays?: number;
  summary: ClaritySummary;
}

const emptySummary: ClaritySummary = {
  sessions: 0,
  users: 0,
  pageViews: 0,
  rageClicks: 0,
  deadClicks: 0,
  quickbacks: 0,
  scriptErrors: 0,
  engagementTime: 0,
  scrollDepth: 0,
};

export function useClarityInsights() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ClarityInsightsResult | null>(null);

  const fetchInsights = useCallback(async (propertyId: string, numOfDays = 3, tokenKey?: string) => {
    setLoading(true);
    try {
      const response = await supabase.functions.invoke("clarity-insights", {
        body: { propertyId, numOfDays, tokenKey },
      });

      if (response.error) {
        const context = (response.error as { context?: { body?: unknown } }).context;
        const details = context?.body
          ? typeof context.body === "string"
            ? context.body
            : JSON.stringify(context.body)
          : "";
        const message = details ? `${response.error.message} - ${details}` : response.error.message;
        throw new Error(message);
      }

      setResult(response.data as ClarityInsightsResult);
      return response.data as ClarityInsightsResult;
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Erreur inconnue";
      toast.error("Erreur Clarity Insights: " + message);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    loading,
    result,
    summary: result?.summary || emptySummary,
    fetchInsights,
  };
}
