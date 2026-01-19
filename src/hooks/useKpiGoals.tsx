import { useCallback, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export interface KpiGoal {
  id: string;
  property_id: string;
  metric_key: string;
  target_value: number;
}

interface UpsertGoal {
  property_id: string;
  metric_key: string;
  target_value: number;
}

export function useKpiGoals() {
  const [loading, setLoading] = useState(false);
  const [goals, setGoals] = useState<KpiGoal[]>([]);

  const getUserId = async () => {
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) {
      throw new Error("Non autorise");
    }
    return data.user.id;
  };

  const fetchGoals = useCallback(async (propertyId: string) => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("kpi_goals")
        .select("id, property_id, metric_key, target_value")
        .eq("property_id", propertyId);

      if (error) {
        throw error;
      }

      setGoals(data || []);
      return data || [];
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Erreur inconnue";
      console.error("Error fetching KPI goals:", error);
      toast.error("Erreur de chargement des objectifs : " + message);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  const upsertGoal = useCallback(async (goal: UpsertGoal) => {
    setLoading(true);
    try {
      const userId = await getUserId();
      const { data, error } = await supabase
        .from("kpi_goals")
        .upsert({
          user_id: userId,
          property_id: goal.property_id,
          metric_key: goal.metric_key,
          target_value: goal.target_value,
        }, { onConflict: "user_id,property_id,metric_key" })
        .select("id, property_id, metric_key, target_value")
        .single();

      if (error) {
        throw error;
      }

      setGoals((prev) => {
        const filtered = prev.filter((item) => item.metric_key !== goal.metric_key);
        return [...filtered, data];
      });
      return data;
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Erreur inconnue";
      console.error("Error saving KPI goal:", error);
      toast.error("Erreur d'enregistrement de l'objectif : " + message);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const removeGoal = useCallback(async (id: string) => {
    setLoading(true);
    try {
      const { error } = await supabase
        .from("kpi_goals")
        .delete()
        .eq("id", id);

      if (error) {
        throw error;
      }

      setGoals((prev) => prev.filter((goal) => goal.id !== id));
      return true;
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Erreur inconnue";
      console.error("Error deleting KPI goal:", error);
      toast.error("Erreur de suppression de l'objectif : " + message);
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    loading,
    goals,
    fetchGoals,
    upsertGoal,
    removeGoal,
  };
}
