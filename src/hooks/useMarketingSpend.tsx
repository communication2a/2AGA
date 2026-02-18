import { useCallback, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export interface MarketingSpend {
  id: string;
  property_id: string;
  spend_date: string;
  channel: string;
  campaign: string | null;
  amount: number;
  currency: string;
}

export function useMarketingSpend() {
  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState<MarketingSpend[]>([]);

  const fetchSpend = useCallback(async (propertyId: string, startDate: string, endDate: string) => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("marketing_spend")
        .select("id, property_id, spend_date, channel, campaign, amount, currency")
        .eq("property_id", propertyId)
        .gte("spend_date", startDate)
        .lte("spend_date", endDate)
        .order("spend_date", { ascending: false });

      if (error) throw error;
      setItems((data || []).map((row) => ({ ...row, amount: Number(row.amount) })));
      return data || [];
    } catch (error) {
      console.error("Error fetching spend:", error);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  const addSpend = useCallback(async (input: Omit<MarketingSpend, "id" | "property_id"> & { property_id: string }) => {
    setLoading(true);
    try {
      const { data: authData, error: authError } = await supabase.auth.getUser();
      if (authError || !authData.user) throw new Error("Non autorise");

      const { data, error } = await supabase
        .from("marketing_spend")
        .insert({ ...input, user_id: authData.user.id })
        .select("id, property_id, spend_date, channel, campaign, amount, currency")
        .single();

      if (error) throw error;
      setItems((prev) => [{ ...data, amount: Number(data.amount) }, ...prev]);
      toast.success("Depense ajoutee");
      return data;
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Erreur inconnue";
      toast.error("Erreur depense: " + message);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    loading,
    items,
    fetchSpend,
    addSpend,
  };
}
