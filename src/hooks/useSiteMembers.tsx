import { useCallback, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export interface SiteMember {
  id: string;
  property_id: string;
  user_id: string;
  role: string;
  email?: string | null;
}

interface AddMemberInput {
  property_id: string;
  email: string;
  password: string;
  role: string;
}

export function useSiteMembers() {
  const [loading, setLoading] = useState(false);
  const [members, setMembers] = useState<SiteMember[]>([]);

  const shouldSuppressError = (error: unknown) => {
    if (!error || typeof error !== "object") return false;
    const code = (error as { code?: string }).code;
    const message = (error as { message?: string }).message || "";
    return code === "42501" || message.includes("row-level security");
  };

  const fetchMembers = useCallback(async (propertyId: string) => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("site_members")
        .select("id, property_id, user_id, role, email")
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
      if (!shouldSuppressError(error)) {
        toast.error("Erreur de chargement des acces : " + message);
      }
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  const ensureOwner = useCallback(async (propertyId: string) => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("admin-ensure-owner", {
        body: { propertyId },
      });

      if (error) {
        throw error;
      }

      const owner = data?.owner;
      if (owner) {
        setMembers((prev) => {
          if (prev.some((member) => member.id === owner.id)) {
            return prev;
          }
          return [...prev, owner];
        });
      }

      return owner || null;
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Erreur inconnue";
      console.error("Error ensuring owner membership:", error);
      if (!shouldSuppressError(error)) {
        toast.error("Erreur d'initialisation des acces : " + message);
      }
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const addMember = useCallback(async (input: AddMemberInput) => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("admin-create-member", {
        body: {
          propertyId: input.property_id,
          email: input.email,
          password: input.password,
          role: input.role,
        },
      });

      if (error) {
        throw error;
      }

      const membership = data?.membership;
      if (membership) {
        setMembers((prev) => [...prev, membership]);
        return membership;
      }
      return null;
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
      if (role === "owner") {
        const existingOwner = members.find((member) => member.role === "owner" && member.id !== id);
        if (existingOwner) {
          toast.error("Un seul owner est autorise.");
          return null;
        }
      }

      const { data, error } = await supabase
        .from("site_members")
        .update({ role })
        .eq("id", id)
        .select("id, property_id, user_id, role, email")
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
  }, [members]);

  const removeMember = useCallback(async (id: string) => {
    setLoading(true);
    try {
      const current = members.find((member) => member.id === id);
      if (current?.role === "owner") {
        toast.error("Impossible de supprimer l'owner.");
        return false;
      }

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
  }, [members]);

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
