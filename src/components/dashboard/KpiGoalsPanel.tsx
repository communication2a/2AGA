import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Trash2 } from "lucide-react";
import type { KpiGoal } from "@/hooks/useKpiGoals";

const METRICS = [
  { key: "visitors", label: "Visiteurs" },
  { key: "sessions", label: "Sessions" },
  { key: "pageViews", label: "Pages vues" },
  { key: "bounceRate", label: "Taux de rebond" },
  { key: "avgSessionDuration", label: "Duree moyenne" },
];

interface KpiGoalsPanelProps {
  goals?: KpiGoal[];
  loading?: boolean;
  onSaveGoal: (metricKey: string, value: number) => Promise<void>;
  onDeleteGoal: (id: string) => Promise<void>;
  embedded?: boolean;
}

export function KpiGoalsPanel({
  goals,
  loading,
  onSaveGoal,
  onDeleteGoal,
  embedded = false,
}: KpiGoalsPanelProps) {
  const [values, setValues] = useState<Record<string, string>>({});

  const goalsByKey = useMemo(() => {
    const map = new Map<string, KpiGoal>();
    (goals || []).forEach((goal) => map.set(goal.metric_key, goal));
    return map;
  }, [goals]);

  const handleSave = async (metricKey: string) => {
    const raw = values[metricKey];
    if (!raw) {
      return;
    }
    const parsed = Number(raw.replace(",", "."));
    if (Number.isNaN(parsed)) {
      return;
    }
    await onSaveGoal(metricKey, parsed);
  };

  if (loading && !goals) {
    return (
      <div className={embedded ? "" : "card-glass p-6 opacity-0 animate-slide-up"} style={{ animationDelay: "700ms" }}>
        <div className="mb-6">
          <Skeleton className="h-6 w-40 bg-secondary mb-2" />
          <Skeleton className="h-4 w-32 bg-secondary" />
        </div>
        <div className="space-y-4">
          {Array(5).fill(0).map((_, i) => (
            <Skeleton key={i} className="h-10 w-full bg-secondary" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className={embedded ? "" : "card-glass p-6 opacity-0 animate-slide-up"} style={{ animationDelay: "700ms" }}>
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-foreground">Objectifs KPI</h3>
        <p className="text-sm text-muted-foreground">Fixez vos objectifs par metrique.</p>
      </div>

      <div className="space-y-4">
        {METRICS.map((metric) => {
          const currentGoal = goalsByKey.get(metric.key);
          return (
            <div key={metric.key} className="grid grid-cols-12 gap-3 items-end">
              <div className="col-span-5">
                <Label className="text-sm">{metric.label}</Label>
                <div className="text-xs text-muted-foreground">
                  {currentGoal ? `Actuel: ${currentGoal.target_value}` : "Aucun objectif"}
                </div>
              </div>
              <div className="col-span-5">
                <Input
                  placeholder="Valeur"
                  value={values[metric.key] ?? ""}
                  onChange={(event) =>
                    setValues((prev) => ({ ...prev, [metric.key]: event.target.value }))
                  }
                  disabled={loading}
                />
              </div>
              <div className="col-span-2 flex items-center justify-end gap-2">
                {currentGoal ? (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => onDeleteGoal(currentGoal.id)}
                    disabled={loading}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                ) : null}
                <Button
                  size="sm"
                  onClick={() => handleSave(metric.key)}
                  disabled={loading}
                >
                  Enregistrer
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
