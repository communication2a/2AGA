import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import type { SiteIntegration } from "@/hooks/useSiteIntegrations";
import type { ClaritySummary } from "@/hooks/useClarityInsights";

interface ClarityPanelProps {
  loading?: boolean;
  integration?: SiteIntegration | null;
  siteUrl?: string;
  summary?: ClaritySummary;
  selectedDays: number;
  onDaysChange: (days: number) => void;
  onSave: (projectId: string, tokenKey: string, enabled: boolean) => Promise<void>;
  onAutoDetect: () => Promise<void>;
  onRefreshInsights: (tokenKey?: string, days?: number) => Promise<void>;
}

export function ClarityPanel({
  loading,
  integration,
  siteUrl,
  summary,
  selectedDays,
  onDaysChange,
  onSave,
  onAutoDetect,
  onRefreshInsights,
}: ClarityPanelProps) {
  const [projectId, setProjectId] = useState("");
  const [tokenKey, setTokenKey] = useState("");
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    setProjectId(integration?.clarity_project_id || "");
    setTokenKey(integration?.clarity_token_key || "");
    setEnabled(Boolean(integration?.clarity_enabled));
  }, [integration?.clarity_enabled, integration?.clarity_project_id, integration?.clarity_token_key]);

  const canOpen = enabled && projectId.trim().length > 0;
  const url = canOpen ? `https://clarity.microsoft.com/projects/view/${projectId}` : "";

  return (
    <div className="card-glass p-6 opacity-0 animate-slide-up" style={{ animationDelay: "650ms" }}>
      <div className="flex items-start justify-between gap-4 mb-4">
        <div>
          <h3 className="text-lg font-semibold text-foreground">Microsoft Clarity</h3>
          <p className="text-sm text-muted-foreground">Insights exportes via API.</p>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Label htmlFor="clarity-enabled">Actif</Label>
          <Switch id="clarity-enabled" checked={enabled} onCheckedChange={setEnabled} />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-3">
        <Input
          placeholder="Clarity Project ID (optionnel)"
          value={projectId}
          onChange={(event) => setProjectId(event.target.value)}
          disabled={loading}
        />
        <Input
          placeholder="Token key (ex: 2AGROUP)"
          value={tokenKey}
          onChange={(event) => setTokenKey(event.target.value)}
          disabled={loading}
        />
        <Button disabled={loading} onClick={() => onSave(projectId.trim(), tokenKey.trim(), enabled)}>
          Enregistrer
        </Button>
        <div className="flex gap-2">
          <Button variant="outline" className="flex-1" disabled={loading || !siteUrl} onClick={onAutoDetect}>
            Detecter ID
          </Button>
          <Button
            variant="outline"
            className="flex-1"
            disabled={loading || !tokenKey.trim()}
            onClick={async () => {
              await onSave(projectId.trim(), tokenKey.trim(), enabled);
              await onRefreshInsights(tokenKey.trim(), selectedDays);
            }}
          >
            Sync API
          </Button>
        </div>
      </div>

      <div className="flex items-center gap-2 mb-4">
        <span className="text-xs text-muted-foreground">Periode:</span>
        {[1, 2, 3].map((days) => (
          <Button
            key={days}
            size="sm"
            variant={selectedDays === days ? "default" : "outline"}
            onClick={() => onDaysChange(days)}
            disabled={loading}
          >
            {days}j
          </Button>
        ))}
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        <Button variant="outline" disabled={!canOpen} onClick={() => window.open(url, "_blank", "noopener,noreferrer")}>
          Ouvrir Clarity
        </Button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
        <Metric label="Sessions" value={summary?.sessions || 0} />
        <Metric label="Users" value={summary?.users || 0} />
        <Metric label="Pageviews" value={summary?.pageViews || 0} />
        <Metric label="Rage clicks" value={summary?.rageClicks || 0} />
        <Metric label="Dead clicks" value={summary?.deadClicks || 0} />
        <Metric label="Quickbacks" value={summary?.quickbacks || 0} />
        <Metric label="Script errors" value={summary?.scriptErrors || 0} />
        <Metric label="Scroll depth" value={(summary?.scrollDepth || 0).toFixed(1)} />
      </div>

      <div className="mt-3 text-xs text-muted-foreground">
        Clarity Data Export API est limitee en nombre de requetes quotidiennes. Utilisez Sync API uniquement quand necessaire.
      </div>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="rounded-lg border border-border/60 p-2">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="text-foreground font-semibold">{value}</div>
    </div>
  );
}
