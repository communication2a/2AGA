import { useEffect, useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { ShieldCheck, Link2, AlertTriangle } from "lucide-react";
import { KpiGoalsPanel } from "@/components/dashboard/KpiGoalsPanel";
import { AccessPanel } from "@/components/dashboard/AccessPanel";
import type { KpiGoal } from "@/hooks/useKpiGoals";
import type { SiteMember } from "@/hooks/useSiteMembers";

interface AdminConsolePanelProps {
  goals?: KpiGoal[];
  goalsLoading?: boolean;
  onSaveGoal: (metricKey: string, value: number) => Promise<void>;
  onDeleteGoal: (id: string) => Promise<void>;
  members?: SiteMember[];
  membersLoading?: boolean;
  onAddMember: (input: { user_id: string; role: string }) => Promise<void>;
  onUpdateRole: (id: string, role: string) => Promise<void>;
  onRemoveMember: (id: string) => Promise<void>;
}

export function AdminConsolePanel({
  goals,
  goalsLoading,
  onSaveGoal,
  onDeleteGoal,
  members,
  membersLoading,
  onAddMember,
  onUpdateRole,
  onRemoveMember,
}: AdminConsolePanelProps) {
  const [linking, setLinking] = useState(false);
  const [connectedEmail, setConnectedEmail] = useState<string | null>(null);
  const [loadingProfile, setLoadingProfile] = useState(true);

  useEffect(() => {
    const loadProfile = async () => {
      setLoadingProfile(true);
      const { data: userData } = await supabase.auth.getUser();
      const userId = userData.user?.id;
      if (!userId) {
        setConnectedEmail(null);
        setLoadingProfile(false);
        return;
      }
      const { data, error } = await supabase
        .from("profiles")
        .select("email, google_access_token")
        .eq("user_id", userId)
        .maybeSingle();

      if (error) {
        console.error("Error fetching profile:", error);
      }

      if (data?.google_access_token) {
        setConnectedEmail(data.email || null);
      } else {
        setConnectedEmail(null);
      }
      setLoadingProfile(false);
    };

    loadProfile();
  }, []);

  const handleLinkGoogle = async () => {
    setLinking(true);
    try {
      const redirectUrl = window.location.origin;
      const auth = supabase.auth as any;
      const runOAuth = async () => {
        const { error } = await supabase.auth.signInWithOAuth({
          provider: "google",
          options: {
            redirectTo: redirectUrl,
            scopes:
              "https://www.googleapis.com/auth/analytics.readonly https://www.googleapis.com/auth/webmasters.readonly",
            queryParams: {
              access_type: "offline",
              prompt: "consent",
            },
          },
        });
        if (error) {
          throw error;
        }
      };

      if (typeof auth.linkIdentity === "function") {
        const { error } = await auth.linkIdentity({
          provider: "google",
          options: {
            redirectTo: redirectUrl,
            scopes:
              "https://www.googleapis.com/auth/analytics.readonly https://www.googleapis.com/auth/webmasters.readonly",
          },
        });
        if (error) {
          if (String(error.message || "").includes("Manual linking is disabled")) {
            toast.message("Lien Google desactive, redirection vers la connexion Google.");
            await runOAuth();
            return;
          }
          throw error;
        }
        return;
      }

      await runOAuth();
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Erreur inconnue";
      console.error("Error linking Google account:", error);
      toast.error("Erreur de connexion Google : " + message);
      setLinking(false);
    }
  };

  return (
    <div className="card-glass p-6 opacity-0 animate-slide-up" style={{ animationDelay: "700ms" }}>
      <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h3 className="text-lg font-semibold text-foreground">Console Admin</h3>
          <p className="text-sm text-muted-foreground">
            Pilotez les acces, les objectifs et la connexion Google.
          </p>
        </div>
        <Badge variant="secondary" className="w-fit gap-2">
          <ShieldCheck className="h-4 w-4" />
          Admin
        </Badge>
      </div>

      <Tabs defaultValue="google" className="w-full">
        <TabsList className="bg-secondary/60">
          <TabsTrigger value="google">Acces Google</TabsTrigger>
          <TabsTrigger value="kpi">Objectifs KPI</TabsTrigger>
          <TabsTrigger value="team">Equipe</TabsTrigger>
        </TabsList>

        <TabsContent value="google" className="mt-4">
          <div className="rounded-lg border border-border/60 p-4 bg-secondary/20">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <div className="text-sm font-semibold text-foreground">Connexion Google</div>
                <p className="text-xs text-muted-foreground mt-1">
                  Les donnees Analytics sont accessibles uniquement par le compte Google de l'administrateur.
                </p>
              </div>
              {loadingProfile ? (
                <Skeleton className="h-10 w-32 bg-secondary" />
              ) : connectedEmail ? (
                <Badge variant="secondary" className="gap-2">
                  <Link2 className="h-4 w-4" />
                  {connectedEmail}
                </Badge>
              ) : (
                <Badge variant="outline" className="gap-2 text-muted-foreground">
                  <AlertTriangle className="h-4 w-4" />
                  Non connecte
                </Badge>
              )}
            </div>
            <div className="mt-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div className="text-xs text-muted-foreground">
                Utilisez le meme email que celui autorise pour l'acces aux donnees Google Analytics.
              </div>
              <Button onClick={handleLinkGoogle} disabled={linking} className="gap-2">
                <Link2 className="h-4 w-4" />
                {linking ? "Connexion..." : "Entrer avec Google"}
              </Button>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="kpi" className="mt-4">
          <KpiGoalsPanel
            goals={goals}
            loading={goalsLoading}
            onSaveGoal={onSaveGoal}
            onDeleteGoal={onDeleteGoal}
            embedded
          />
        </TabsContent>

        <TabsContent value="team" className="mt-4">
          <AccessPanel
            members={members}
            loading={membersLoading}
            onAdd={onAddMember}
            onUpdateRole={onUpdateRole}
            onRemove={onRemoveMember}
            embedded
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
