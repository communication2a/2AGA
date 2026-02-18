import { useMemo } from "react";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface DailyPoint {
  date: string;
  visitors: number;
}

interface QueryPagePoint {
  query: string;
  page: string;
  clicks: number;
  impressions: number;
}

interface SeoEntryPoint {
  id: string;
  entry_date: string;
  title: string;
  type: string;
}

interface SeoInsightsPanelProps {
  dailyData?: DailyPoint[];
  queryPages?: QueryPagePoint[];
  seoEntries?: SeoEntryPoint[];
}

export function SeoInsightsPanel({
  dailyData = [],
  queryPages = [],
  seoEntries = [],
}: SeoInsightsPanelProps) {
  const cannibalization = useMemo(() => buildCannibalization(queryPages), [queryPages]);
  const impact = useMemo(() => buildImpact(seoEntries, dailyData), [seoEntries, dailyData]);
  const forecast = useMemo(() => buildForecast(dailyData), [dailyData]);

  return (
    <div className="card-glass p-6">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-foreground">SEO Insights</h3>
        <p className="text-sm text-muted-foreground">Cannibalisation, impact des actions et previsions trafic.</p>
      </div>

      <Tabs defaultValue="cannibalization" className="w-full">
        <TabsList className="w-full justify-start overflow-x-auto">
          <TabsTrigger value="cannibalization">Cannibalisation</TabsTrigger>
          <TabsTrigger value="impact">Impact SEO</TabsTrigger>
          <TabsTrigger value="forecast">Forecast</TabsTrigger>
        </TabsList>

        <TabsContent value="cannibalization" className="mt-4">
          {cannibalization.length === 0 ? (
            <p className="text-sm text-muted-foreground">Pas de signal de cannibalisation sur la periode.</p>
          ) : (
            <div className="space-y-2">
              {cannibalization.map((row) => (
                <div key={row.query} className="rounded-lg border border-border/60 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-sm font-medium text-foreground truncate">{row.query}</div>
                    <Badge variant={row.risk === "high" ? "destructive" : "secondary"}>
                      {row.risk === "high" ? "Risque eleve" : "A surveiller"}
                    </Badge>
                  </div>
                  <div className="mt-1 text-xs text-muted-foreground">
                    {row.pages} pages en concurrence • page leader: {row.leaderShare}% des clics
                  </div>
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="impact" className="mt-4">
          {impact.length === 0 ? (
            <p className="text-sm text-muted-foreground">Pas assez de donnees pour mesurer un impact avant/apres.</p>
          ) : (
            <div className="space-y-2">
              {impact.map((row) => (
                <div key={row.id} className="rounded-lg border border-border/60 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-sm font-medium text-foreground truncate">{row.title}</div>
                    <Badge variant={row.delta >= 0 ? "secondary" : "destructive"}>
                      {row.delta >= 0 ? "+" : ""}
                      {row.delta}% trafic
                    </Badge>
                  </div>
                  <div className="mt-1 text-xs text-muted-foreground">
                    {row.date} • {row.type || "general"} • avant {row.before} / apres {row.after} visiteurs/jour
                  </div>
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="forecast" className="mt-4">
          {!forecast ? (
            <p className="text-sm text-muted-foreground">Pas assez de points pour calculer une prevision.</p>
          ) : (
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <Metric label="Moyenne prevue (7j)" value={String(forecast.next7Avg)} />
                <Metric label="Variation attendue" value={`${forecast.deltaPct >= 0 ? "+" : ""}${forecast.deltaPct}%`} />
                <Metric label="Tendance" value={forecast.trendLabel} />
              </div>

              {forecast.alert ? (
                <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3">
                  <div className="text-sm font-medium text-foreground">Alerte previsionnelle</div>
                  <div className="text-xs text-muted-foreground mt-1">{forecast.alert}</div>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">Pas d'alerte previsionnelle sur 7 jours.</p>
              )}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-border/60 bg-secondary/30 p-3">
      <div className="text-xs text-muted-foreground uppercase tracking-wider">{label}</div>
      <div className="mt-1 text-xl font-semibold text-foreground">{value}</div>
    </div>
  );
}

function buildCannibalization(rows: QueryPagePoint[]) {
  const map = new Map<string, QueryPagePoint[]>();
  for (const row of rows) {
    if (!row.query || row.query === "-") continue;
    const list = map.get(row.query) || [];
    list.push(row);
    map.set(row.query, list);
  }

  return Array.from(map.entries())
    .map(([query, entries]) => {
      const pagesSet = new Set(entries.map((item) => item.page));
      const totalClicks = entries.reduce((sum, item) => sum + item.clicks, 0);
      const totalImpressions = entries.reduce((sum, item) => sum + item.impressions, 0);
      const maxClicks = Math.max(...entries.map((item) => item.clicks), 0);
      const leaderShare = totalClicks > 0 ? Math.round((maxClicks / totalClicks) * 100) : 0;
      return {
        query,
        pages: pagesSet.size,
        totalImpressions,
        leaderShare,
        risk: leaderShare < 70 ? "high" : "medium",
      };
    })
    .filter((item) => item.pages > 1 && item.totalImpressions >= 100)
    .sort((a, b) => {
      if (a.risk !== b.risk) return a.risk === "high" ? -1 : 1;
      return b.totalImpressions - a.totalImpressions;
    })
    .slice(0, 8);
}

function buildImpact(entries: SeoEntryPoint[], dailyData: DailyPoint[]) {
  const map = new Map<string, number>();
  for (const item of dailyData) {
    map.set(item.date, item.visitors || 0);
  }

  return entries
    .map((entry) => {
      const before = averageForRange(entry.entry_date, -3, -1, map);
      const after = averageForRange(entry.entry_date, 1, 3, map);
      if (before === null || after === null) return null;
      const delta = before === 0 ? 0 : Math.round(((after - before) / before) * 100);
      return {
        id: entry.id,
        date: entry.entry_date,
        title: entry.title,
        type: entry.type,
        before: Math.round(before),
        after: Math.round(after),
        delta,
      };
    })
    .filter(Boolean)
    .sort((a: any, b: any) => Math.abs(b.delta) - Math.abs(a.delta))
    .slice(0, 8) as Array<{
    id: string;
    date: string;
    title: string;
    type: string;
    before: number;
    after: number;
    delta: number;
  }>;
}

function averageForRange(
  pivotDate: string,
  startOffset: number,
  endOffset: number,
  valuesByDate: Map<string, number>
) {
  const base = new Date(`${pivotDate}T00:00:00`);
  const values: number[] = [];
  for (let day = startOffset; day <= endOffset; day++) {
    const current = new Date(base);
    current.setDate(base.getDate() + day);
    const key = formatIso(current);
    const value = valuesByDate.get(key);
    if (typeof value === "number") {
      values.push(value);
    }
  }
  if (values.length === 0) return null;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function buildForecast(dailyData: DailyPoint[]) {
  if (dailyData.length < 7) return null;
  const sorted = [...dailyData].sort((a, b) => a.date.localeCompare(b.date));
  const points = sorted.slice(-14);
  const y = points.map((point) => point.visitors);
  const x = points.map((_, index) => index + 1);

  const slope = linearSlope(x, y);
  const intercept = linearIntercept(x, y, slope);

  const next7 = Array.from({ length: 7 }, (_, i) => {
    const index = points.length + i + 1;
    return Math.max(0, Math.round(intercept + slope * index));
  });

  const next7Avg = Math.round(next7.reduce((sum, v) => sum + v, 0) / next7.length);
  const recent7 = sorted.slice(-7).map((point) => point.visitors);
  const recent7Avg = recent7.length > 0 ? recent7.reduce((sum, v) => sum + v, 0) / recent7.length : 0;
  const deltaPct = recent7Avg > 0 ? Math.round(((next7Avg - recent7Avg) / recent7Avg) * 100) : 0;

  return {
    next7Avg,
    deltaPct,
    trendLabel: slope > 0.6 ? "Haussiere" : slope < -0.6 ? "Baissiere" : "Stable",
    alert: deltaPct <= -15 ? `Risque de baisse de ${Math.abs(deltaPct)}% sur les 7 prochains jours.` : "",
  };
}

function linearSlope(x: number[], y: number[]) {
  const n = x.length;
  const sumX = x.reduce((s, v) => s + v, 0);
  const sumY = y.reduce((s, v) => s + v, 0);
  const sumXY = x.reduce((s, v, i) => s + v * y[i], 0);
  const sumXX = x.reduce((s, v) => s + v * v, 0);
  const den = n * sumXX - sumX * sumX;
  if (den === 0) return 0;
  return (n * sumXY - sumX * sumY) / den;
}

function linearIntercept(x: number[], y: number[], slope: number) {
  const meanX = x.reduce((s, v) => s + v, 0) / x.length;
  const meanY = y.reduce((s, v) => s + v, 0) / y.length;
  return meanY - slope * meanX;
}

function formatIso(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
