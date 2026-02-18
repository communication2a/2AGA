import { useCallback, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export interface AlertSettings {
  id: string;
  property_id: string;
  enabled: boolean;
  traffic_drop_threshold: number;
  ctr_drop_threshold: number;
  bounce_rate_increase_threshold: number;
}

const defaults: Omit<AlertSettings, "id" | "property_id"> = {
  enabled: true,
  traffic_drop_threshold: 20,
  ctr_drop_threshold: 15,
  bounce_rate_increase_threshold: 10,
};

export function useAlertSettings() {
  const [loading, setLoading] = useState(false);
  const [settings, setSettings] = useState<AlertSettings | null>(null);

  const fetchSettings = useCallback(async (propertyId: string) => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("alert_settings")
        .select("id, property_id, enabled, traffic_drop_threshold, ctr_drop_threshold, bounce_rate_increase_threshold")
        .eq("property_id", propertyId)
        .maybeSingle();

      if (error) throw error;
      if (!data) {
        setSettings(null);
        return null;
      }

      setSettings(data);
      return data;
    } catch (error) {
      console.error("Error fetching alert settings:", error);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const saveSettings = useCallback(
    async (propertyId: string, patch: Partial<Omit<AlertSettings, "id" | "property_id">>) => {
      setLoading(true);
      try {
        const { data: authData, error: authError } = await supabase.auth.getUser();
        if (authError || !authData.user) throw new Error("Non autorise");

        const payload = {
          property_id: propertyId,
          user_id: authData.user.id,
          ...defaults,
          ...(settings || {}),
          ...patch,
        };

        const { data, error } = await supabase
          .from("alert_settings")
          .upsert(payload, { onConflict: "property_id" })
          .select("id, property_id, enabled, traffic_drop_threshold, ctr_drop_threshold, bounce_rate_increase_threshold")
          .single();

        if (error) throw error;
        setSettings(data);
        toast.success("Seuils d'alerte mis a jour");
        return data;
      } catch (error: unknown) {
        const message = error instanceof Error ? error.message : "Erreur inconnue";
        toast.error("Erreur alertes: " + message);
        return null;
      } finally {
        setLoading(false);
      }
    },
    [settings]
  );

  return {
    loading,
    settings: settings || ({ id: "", property_id: "", ...defaults } as AlertSettings),
    fetchSettings,
    saveSettings,
  };
}
