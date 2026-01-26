import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export default function InstagramCallback() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const run = async () => {
      const params = new URLSearchParams(window.location.search);
      const code = params.get("code");
      const error = params.get("error");
      const errorDescription = params.get("error_description");

      if (error) {
        toast.error(errorDescription || "Erreur Instagram");
        navigate("/");
        return;
      }

      const { data: sessionData } = await supabase.auth.getSession();
      if (!sessionData.session) {
        toast.error("Connexion requise avant d'associer Instagram.");
        navigate("/auth");
        return;
      }

      if (!code) {
        toast.error("Code Instagram manquant.");
        navigate("/");
        return;
      }

      try {
        const redirectUri = `${window.location.origin}/instagram`;
        const response = await supabase.functions.invoke("instagram-auth", {
          body: {
            code,
            redirectUri,
          },
        });

        if (response.error) {
          const context = (response.error as { context?: { body?: string | object } }).context;
          const details = context?.body
            ? typeof context.body === "string"
              ? context.body
              : JSON.stringify(context.body)
            : "";
          const message = details ? `${response.error.message} - ${details}` : response.error.message;
          throw new Error(message);
        }

        toast.success("Instagram connecte");
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : "Erreur inconnue";
        toast.error("Connexion Instagram echouee: " + message);
      } finally {
        setLoading(false);
        navigate("/");
      }
    };

    run();
  }, [navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center text-sm text-muted-foreground">
      {loading ? "Connexion Instagram..." : "Redirection..."}
    </div>
  );
}
