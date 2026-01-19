import { useCallback, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export interface SeoEntry {
  id: string;
  property_id: string;
  entry_date: string;
  title: string;
  notes: string | null;
  tags: string[] | null;
  type: string;
}

interface CreateSeoEntry {
  property_id: string;
  entry_date: string;
  title: string;
  notes?: string;
  tags?: string[];
  type?: string;
}

export function useSeoDiary() {
  const [loading, setLoading] = useState(false);
  const [entries, setEntries] = useState<SeoEntry[]>([]);

  const getUserId = async () => {
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) {
      throw new Error("Non autorise");
    }
    return data.user.id;
  };

  const fetchEntries = useCallback(async (
    propertyId: string,
    startDate: string,
    endDate: string
  ) => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("seo_entries")
        .select("id, property_id, entry_date, title, notes, tags, type")
        .eq("property_id", propertyId)
        .gte("entry_date", startDate)
        .lte("entry_date", endDate)
        .order("entry_date", { ascending: true });

      if (error) {
        throw error;
      }

      setEntries(data || []);
      return data || [];
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Erreur inconnue";
      console.error("Error fetching SEO entries:", error);
      toast.error("Erreur de chargement du journal SEO : " + message);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  const addEntry = useCallback(async (entry: CreateSeoEntry) => {
    setLoading(true);
    try {
      const userId = await getUserId();
      const { data, error } = await supabase
        .from("seo_entries")
        .insert({
          user_id: userId,
          property_id: entry.property_id,
          entry_date: entry.entry_date,
          title: entry.title,
          notes: entry.notes || null,
          tags: entry.tags || [],
          type: entry.type || "general",
        })
        .select("id, property_id, entry_date, title, notes, tags, type")
        .single();

      if (error) {
        throw error;
      }

      setEntries((prev) => [...prev, data].sort((a, b) => a.entry_date.localeCompare(b.entry_date)));
      return data;
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Erreur inconnue";
      console.error("Error adding SEO entry:", error);
      toast.error("Erreur d'ajout du journal SEO : " + message);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const updateEntry = useCallback(async (
    id: string,
    updates: Omit<CreateSeoEntry, "property_id"> & { property_id?: string }
  ) => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("seo_entries")
        .update({
          entry_date: updates.entry_date,
          title: updates.title,
          notes: updates.notes ?? null,
          tags: updates.tags ?? [],
          type: updates.type || "general",
        })
        .eq("id", id)
        .select("id, property_id, entry_date, title, notes, tags, type")
        .single();

      if (error) {
        throw error;
      }

      setEntries((prev) =>
        prev
          .map((entry) => (entry.id === id ? data : entry))
          .sort((a, b) => a.entry_date.localeCompare(b.entry_date))
      );
      return data;
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Erreur inconnue";
      console.error("Error updating SEO entry:", error);
      toast.error("Erreur de mise a jour du journal SEO : " + message);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteEntry = useCallback(async (id: string) => {
    setLoading(true);
    try {
      const { error } = await supabase
        .from("seo_entries")
        .delete()
        .eq("id", id);

      if (error) {
        throw error;
      }

      setEntries((prev) => prev.filter((entry) => entry.id !== id));
      return true;
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Erreur inconnue";
      console.error("Error deleting SEO entry:", error);
      toast.error("Erreur de suppression du journal SEO : " + message);
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    loading,
    entries,
    fetchEntries,
    addEntry,
    updateEntry,
    deleteEntry,
  };
}
