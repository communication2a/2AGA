import { useCallback, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export interface SiteMember {
  id: string;
  property_id: string;
  user_id: string;
  role: string;
}

interface AddMemberInput {
  property_id: string;
  user_id: string;
  role: string;
}

export function useSiteMembers() {
  const [loading, setLoading] = useState(false);
  const [members, setMembers] = useState<SiteMember[]>([]);

  const fetchMembers = useCallback(async (propertyId: string) => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("site_members")
        .select("id, property_id, user_id, role")
        .eq("property_id", propertyId)
        .order("created_at", { ascending: true });

      if (error) {
        throw error;
      }

      setMembers(data || []);
      return data || [];
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Erreur inconnue";
      console.error("Error fetching site members:", error);
      toast.error("Erreur de chargement des acces : " + message);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  const ensureOwner = useCallback(async (propertyId: string) => {
    setLoading(true);
    try {
      const { data: userData, error: userError } = await supabase.auth.getUser();
      if (userError || !userData.user) {
        throw new Error("Non autorise");
      }
      const userId = userData.user.id;

      const { data: existing } = await supabase
        .from("site_members")
        .select("id")
        .eq("property_id", propertyId)
        .eq("user_id", userId)
        .maybeSingle();

      if (existing) {
        return existing;
      }

      const { data, error } = await supabase
        .from("site_members")
        .insert({ property_id: propertyId, user_id: userId, role: "owner" })
        .select("id, property_id, user_id, role")
        .single();

      if (error) {
        throw error;
      }

      setMembers((prev) => [...prev, data]);
      return data;
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Erreur inconnue";
      console.error("Error ensuring owner membership:", error);
      toast.error("Erreur d'initialisation des acces : " + message);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const addMember = useCallback(async (input: AddMemberInput) => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("site_members")
        .insert(input)
        .select("id, property_id, user_id, role")
        .single();

      if (error) {
        throw error;
      }

      setMembers((prev) => [...prev, data]);
      return data;
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Erreur inconnue";
      console.error("Error adding member:", error);
      toast.error("Erreur d'ajout du membre : " + message);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const updateMemberRole = useCallback(async (id: string, role: string) => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("site_members")
        .update({ role })
        .eq("id", id)
        .select("id, property_id, user_id, role")
        .single();

      if (error) {
        throw error;
      }

      setMembers((prev) => prev.map((member) => (member.id === id ? data : member)));
      return data;
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Erreur inconnue";
      console.error("Error updating member role:", error);
      toast.error("Erreur de mise a jour du role : " + message);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const removeMember = useCallback(async (id: string) => {
    setLoading(true);
    try {
      const { error } = await supabase
        .from("site_members")
        .delete()
        .eq("id", id);

      if (error) {
        throw error;
      }

      setMembers((prev) => prev.filter((member) => member.id !== id));
      return true;
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Erreur inconnue";
      console.error("Error removing member:", error);
      toast.error("Erreur de suppression du membre : " + message);
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    loading,
    members,
    fetchMembers,
    ensureOwner,
    addMember,
    updateMemberRole,
    removeMember,
  };
}
