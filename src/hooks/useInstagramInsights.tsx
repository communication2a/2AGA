import { useCallback, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export interface InstagramSummary {
  username: string | null;
  followers: number;
  reach: number;
  impressions: number;
  websiteClicks: number;
  profileViews: number;
  postsCount: number;
  storiesCount: number;
}

export function useInstagramInsights() {
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState<InstagramSummary | null>(null);

  const fetchSummary = useCallback(async (startDate: string, endDate: string, propertyId?: string) => {
    setLoading(true);
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      if (!sessionData.session) {
        throw new Error("Non autorise");
      }

      const response = await supabase.functions.invoke("instagram-insights", {
        body: {
          startDate,
          endDate,
          propertyId,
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

      setSummary(response.data);
      return response.data as InstagramSummary;
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Erreur inconnue";
      const lower = message.toLowerCase();
      const isNotConnected =
        lower.includes("no instagram token available") ||
        lower.includes("invalid user token") ||
        lower.includes("instagram non connecte");

      if (!isNotConnected) {
        console.error("Error fetching Instagram summary:", error);
      }
      if (!isNotConnected) {
        toast.error("Erreur Instagram : " + message);
      }
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    loading,
    summary,
    fetchSummary,
  };
}
