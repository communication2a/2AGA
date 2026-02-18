interface DailyPoint {
  date: string;
  visitors: number;
  pageViews: number;
}

interface AnomaliesPanelProps {
  dailyData?: DailyPoint[];
}

export function AnomaliesPanel({ dailyData = [] }: AnomaliesPanelProps) {
  const anomalies = findAnomalies(dailyData);

  return (
    <div className="card-glass p-6">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-foreground">Anomalies</h3>
        <p className="text-sm text-muted-foreground">Detection des variations inhabituelles.</p>
      </div>

      {anomalies.length === 0 ? (
        <p className="text-sm text-muted-foreground">Aucune anomalie detectee sur la periode.</p>
      ) : (
        <div className="space-y-2">
          {anomalies.map((item) => (
            <div key={item.date} className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3">
              <div className="text-sm font-medium text-foreground">{item.date}</div>
              <div className="text-xs text-muted-foreground mt-1">{item.message}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function findAnomalies(dailyData: DailyPoint[]) {
  if (dailyData.length < 4) return [] as Array<{ date: string; message: string }>;

  const values = dailyData.map((point) => point.visitors);
  const avg = values.reduce((sum, value) => sum + value, 0) / values.length;
  const variance = values.reduce((sum, value) => sum + (value - avg) ** 2, 0) / values.length;
  const std = Math.sqrt(variance);

  return dailyData
    .filter((point) => std > 0 && Math.abs(point.visitors - avg) >= std * 1.6)
    .map((point) => {
      const direction = point.visitors > avg ? "hausse" : "baisse";
      const delta = ((point.visitors - avg) / Math.max(1, avg)) * 100;
      return {
        date: point.date,
        message: `${direction} atypique du trafic (${delta >= 0 ? "+" : ""}${delta.toFixed(1)}% vs moyenne periode).`,
      };
    });
}
