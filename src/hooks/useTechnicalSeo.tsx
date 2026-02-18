import { useCallback, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export interface TechnicalCheck {
  id: string;
  site_url: string;
  checked_at: string;
  homepage_status: number | null;
  robots_ok: boolean | null;
  sitemap_ok: boolean | null;
  notes: string | null;
}

export function useTechnicalSeo() {
  const [loading, setLoading] = useState(false);
  const [latest, setLatest] = useState<TechnicalCheck | null>(null);

  const fetchLatest = useCallback(async (propertyId: string) => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("technical_seo_checks")
        .select("id, site_url, checked_at, homepage_status, robots_ok, sitemap_ok, notes")
        .eq("property_id", propertyId)
        .order("checked_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (error) throw error;
      setLatest(data || null);
      return data || null;
    } catch (error) {
      console.error("Error fetching technical check:", error);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const runCheck = useCallback(async (propertyId: string, siteUrl: string) => {
    setLoading(true);
    try {
      const response = await supabase.functions.invoke("technical-seo-check", {
        body: { propertyId, siteUrl },
      });

      if (response.error) {
        throw new Error(response.error.message);
      }

      const result = response.data as TechnicalCheck;
      setLatest(result);
      toast.success("Audit technique termine");
      return result;
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Erreur inconnue";
      toast.error("Erreur audit technique: " + message);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    loading,
    latest,
    fetchLatest,
    runCheck,
  };
}
