import { useCallback, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export interface SiteIntegration {
  id: string;
  property_id: string;
  clarity_project_id: string | null;
  clarity_token_key: string | null;
  clarity_enabled: boolean;
}

export function useSiteIntegrations() {
  const [loading, setLoading] = useState(false);
  const [integration, setIntegration] = useState<SiteIntegration | null>(null);

  const fetchIntegration = useCallback(async (propertyId: string) => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("site_integrations")
        .select("id, property_id, clarity_project_id, clarity_token_key, clarity_enabled")
        .eq("property_id", propertyId)
        .maybeSingle();

      if (error) throw error;
      setIntegration(data || null);
      return data || null;
    } catch (error: unknown) {
      console.error("Error fetching integration:", error);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const saveClarity = useCallback(async (propertyId: string, projectId: string, tokenKey: string, enabled: boolean) => {
    setLoading(true);
    try {
      const { data: authData, error: authError } = await supabase.auth.getUser();
      if (authError || !authData.user) throw new Error("Non autorise");

      const payload = {
        property_id: propertyId,
        user_id: authData.user.id,
        clarity_project_id: projectId || null,
        clarity_token_key: tokenKey || null,
        clarity_enabled: enabled,
      };

      const { data, error } = await supabase
        .from("site_integrations")
        .upsert(payload, { onConflict: "property_id" })
        .select("id, property_id, clarity_project_id, clarity_token_key, clarity_enabled")
        .single();

      if (error) throw error;
      setIntegration(data);
      toast.success("Integration Clarity enregistree");
      return data;
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Erreur inconnue";
      toast.error("Erreur Clarity: " + message);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const autoDetectClarity = useCallback(async (propertyId: string, siteUrl: string) => {
    setLoading(true);
    try {
      const response = await supabase.functions.invoke("clarity-detect", {
        body: { propertyId, siteUrl },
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

      const integrationData = response.data?.integration as SiteIntegration | undefined;
      if (!integrationData) {
        throw new Error("Reponse Clarity invalide");
      }

      setIntegration(integrationData);
      toast.success("Project ID Clarity detecte automatiquement");
      return integrationData;
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Erreur inconnue";
      toast.error("Detection Clarity impossible: " + message);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    loading,
    integration,
    fetchIntegration,
    saveClarity,
    autoDetectClarity,
  };
}
