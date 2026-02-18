import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import type { AlertSettings } from "@/hooks/useAlertSettings";
import { useEffect, useState } from "react";

interface AlertItem {
  level: "critical" | "warning";
  title: string;
  detail: string;
}

interface AlertsPanelProps {
  loading?: boolean;
  settings: AlertSettings;
  alerts: AlertItem[];
  onSave: (patch: Partial<Omit<AlertSettings, "id" | "property_id">>) => Promise<void>;
}

export function AlertsPanel({ loading, settings, alerts, onSave }: AlertsPanelProps) {
  const [trafficThreshold, setTrafficThreshold] = useState(settings.traffic_drop_threshold);
  const [ctrThreshold, setCtrThreshold] = useState(settings.ctr_drop_threshold);
  const [bounceThreshold, setBounceThreshold] = useState(settings.bounce_rate_increase_threshold);

  useEffect(() => {
    setTrafficThreshold(settings.traffic_drop_threshold);
    setCtrThreshold(settings.ctr_drop_threshold);
    setBounceThreshold(settings.bounce_rate_increase_threshold);
  }, [settings.traffic_drop_threshold, settings.ctr_drop_threshold, settings.bounce_rate_increase_threshold]);

  return (
    <div className="card-glass p-6 opacity-0 animate-slide-up" style={{ animationDelay: "720ms" }}>
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-foreground">Alertes intelligentes</h3>
        <p className="text-sm text-muted-foreground">Detection des chutes de trafic et CTR.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-4">
        <div className="flex items-center gap-2 md:col-span-1">
          <Switch
            checked={settings.enabled}
            onCheckedChange={(checked) => onSave({ enabled: checked })}
            disabled={loading}
          />
          <Label>Actives</Label>
        </div>

        <Field label="Seuil trafic (%)" value={trafficThreshold} onChange={setTrafficThreshold} />
        <Field label="Seuil CTR (%)" value={ctrThreshold} onChange={setCtrThreshold} />
        <Field label="Seuil rebond (%)" value={bounceThreshold} onChange={setBounceThreshold} />
      </div>

      <div className="mb-4">
        <Button
          size="sm"
          variant="outline"
          disabled={loading}
          onClick={() =>
            onSave({
              traffic_drop_threshold: trafficThreshold,
              ctr_drop_threshold: ctrThreshold,
              bounce_rate_increase_threshold: bounceThreshold,
            })
          }
        >
          Enregistrer les seuils
        </Button>
      </div>

      {alerts.length === 0 ? (
        <p className="text-sm text-muted-foreground">Aucune alerte sur la periode.</p>
      ) : (
        <div className="space-y-2">
          {alerts.map((alert) => (
            <div
              key={`${alert.title}-${alert.detail}`}
              className={`rounded-lg border p-3 ${alert.level === "critical" ? "border-destructive/60 bg-destructive/10" : "border-amber-500/40 bg-amber-500/10"}`}
            >
              <div className="text-sm font-semibold text-foreground">{alert.title}</div>
              <div className="text-xs text-muted-foreground mt-1">{alert.detail}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Field({ label, value, onChange }: { label: string; value: number; onChange: (value: number) => void }) {
  return (
    <div className="space-y-1">
      <Label className="text-xs">{label}</Label>
      <div className="flex gap-2">
        <Input type="number" value={value} onChange={(event) => onChange(Number(event.target.value || 0))} min={0} max={100} />
      </div>
    </div>
  );
}
