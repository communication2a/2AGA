import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import type { SiteIntegration } from "@/hooks/useSiteIntegrations";

interface ClarityPanelProps {
  loading?: boolean;
  integration?: SiteIntegration | null;
  siteUrl?: string;
  onSave: (projectId: string, enabled: boolean) => Promise<void>;
  onAutoDetect: () => Promise<void>;
}

export function ClarityPanel({ loading, integration, siteUrl, onSave, onAutoDetect }: ClarityPanelProps) {
  const [projectId, setProjectId] = useState("");
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    setProjectId(integration?.clarity_project_id || "");
    setEnabled(Boolean(integration?.clarity_enabled));
  }, [integration?.clarity_enabled, integration?.clarity_project_id]);

  const canOpen = enabled && projectId.trim().length > 0;
  const url = canOpen ? `https://clarity.microsoft.com/projects/view/${projectId}` : "";

  return (
    <div className="card-glass p-6 opacity-0 animate-slide-up" style={{ animationDelay: "650ms" }}>
      <div className="flex items-start justify-between gap-4 mb-4">
        <div>
          <h3 className="text-lg font-semibold text-foreground">Microsoft Clarity</h3>
          <p className="text-sm text-muted-foreground">Session replays, heatmaps et signaux UX.</p>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Label htmlFor="clarity-enabled">Actif</Label>
          <Switch id="clarity-enabled" checked={enabled} onCheckedChange={setEnabled} />
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-3">
        <Input
          placeholder="Clarity Project ID"
          value={projectId}
          onChange={(event) => setProjectId(event.target.value)}
          disabled={loading}
        />
        <Button disabled={loading} onClick={() => onSave(projectId.trim(), enabled)}>
          Enregistrer
        </Button>
        <Button variant="outline" disabled={loading || !siteUrl} onClick={onAutoDetect}>
          Detecter auto
        </Button>
        <Button variant="outline" disabled={!canOpen} onClick={() => window.open(url, "_blank", "noopener,noreferrer")}>
          Ouvrir Clarity
        </Button>
      </div>

      <div className="mt-4 text-xs text-muted-foreground">
        Actions rapides: Rage clicks, Dead clicks, Quick backs, Recordings, Heatmaps.
      </div>
    </div>
  );
}
