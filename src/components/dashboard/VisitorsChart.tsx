import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Skeleton } from "@/components/ui/skeleton";

interface DailyData {
  date: string;
  visitors: number;
  pageViews: number;
}

interface VisitorsChartProps {
  data?: DailyData[];
  loading?: boolean;
  dateRange?: string;
}

export function VisitorsChart({ data, loading, dateRange = "7d" }: VisitorsChartProps) {
  if (loading || !data) {
    return (
      <div className="card-glass p-6 opacity-0 animate-slide-up" style={{ animationDelay: "400ms" }}>
        <div className="mb-6">
          <Skeleton className="h-6 w-40 bg-secondary mb-2" />
          <Skeleton className="h-4 w-32 bg-secondary" />
        </div>
        <Skeleton className="h-[300px] w-full bg-secondary rounded-lg" />
      </div>
    );
  }

  const chartData = aggregateChartData(data, dateRange);
  const formatLabel = (value: string) => formatChartDate(value, dateRange);

  return (
    <div className="card-glass p-6 opacity-0 animate-slide-up" style={{ animationDelay: "400ms" }}>
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-foreground">Trafic</h3>
        <p className="text-sm text-muted-foreground">Statistiques pour la periode selectionnee</p>
      </div>
      
      <div className="h-[300px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="visitorsGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="hsl(186, 100%, 50%)" stopOpacity={0.4} />
                <stop offset="100%" stopColor="hsl(186, 100%, 50%)" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="pageViewsGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="hsl(262, 83%, 58%)" stopOpacity={0.4} />
                <stop offset="100%" stopColor="hsl(262, 83%, 58%)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis 
              dataKey="date" 
              axisLine={false}
              tickLine={false}
              minTickGap={18}
              tick={{ fill: 'hsl(215, 20%, 55%)', fontSize: 12 }}
              tickFormatter={formatLabel}
            />
            <YAxis 
              axisLine={false}
              tickLine={false}
              tick={{ fill: 'hsl(215, 20%, 55%)', fontSize: 12 }}
              tickFormatter={(value) => value >= 1000 ? `${(value / 1000).toFixed(0)}k` : value}
            />
            <Tooltip 
              contentStyle={{
                backgroundColor: 'hsl(222, 47%, 10%)',
                border: '1px solid hsl(222, 30%, 16%)',
                borderRadius: '8px',
                boxShadow: '0 4px 24px hsl(222, 47%, 4%, 0.4)'
              }}
              labelStyle={{ color: 'hsl(210, 40%, 98%)' }}
              labelFormatter={formatLabel}
              itemStyle={{ color: 'hsl(215, 20%, 65%)' }}
            />
            <Area
              type="monotone"
              dataKey="pageViews"
              stroke="hsl(262, 83%, 58%)"
              strokeWidth={2}
              fill="url(#pageViewsGradient)"
              name="Pages vues"
            />
            <Area
              type="monotone"
              dataKey="visitors"
              stroke="hsl(186, 100%, 50%)"
              strokeWidth={2}
              fill="url(#visitorsGradient)"
              name="Visiteurs"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="flex items-center gap-6 mt-4">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-primary" />
          <span className="text-sm text-muted-foreground">Visiteurs</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-accent" />
          <span className="text-sm text-muted-foreground">Pages vues</span>
        </div>
      </div>
    </div>
  );
}

function formatChartDate(dateStr: string, range: string): string {
  const date = parseIsoDate(dateStr);
  if (!date) {
    return dateStr;
  }

  switch (range) {
    case "today":
      return date.toLocaleDateString("fr-FR", { day: "2-digit", month: "short" });
    case "7d":
      return date.toLocaleDateString("fr-FR", { weekday: "short" });
    case "30d":
    case "90d":
      return date.toLocaleDateString("fr-FR", { day: "2-digit", month: "short" });
    case "year":
      return date.toLocaleDateString("fr-FR", { month: "short" });
    default:
      return date.toLocaleDateString("fr-FR", { day: "2-digit", month: "short" });
  }
}

function parseIsoDate(dateStr: string): Date | null {
  const parts = dateStr.split("-");
  if (parts.length !== 3) {
    return null;
  }
  const year = Number(parts[0]);
  const month = Number(parts[1]);
  const day = Number(parts[2]);
  if (!year || !month || !day) {
    return null;
  }
  return new Date(Date.UTC(year, month - 1, day));
}

function aggregateChartData(data: DailyData[], range: string): DailyData[] {
  if (range !== "90d" && range !== "year") {
    return data;
  }

  const bucketed = new Map<string, DailyData>();
  for (const item of data) {
    const date = parseIsoDate(item.date);
    if (!date) {
      continue;
    }

    const key = range === "year" ? monthKey(date) : weekKey(date);
    const existing = bucketed.get(key);
    if (existing) {
      existing.visitors += item.visitors;
      existing.pageViews += item.pageViews;
    } else {
      bucketed.set(key, {
        date: key,
        visitors: item.visitors,
        pageViews: item.pageViews,
      });
    }
  }

  return Array.from(bucketed.values()).sort((a, b) => a.date.localeCompare(b.date));
}

function weekKey(date: Date): string {
  const day = date.getUTCDay();
  const diff = day === 0 ? -6 : 1 - day;
  const monday = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate() + diff));
  const year = monday.getUTCFullYear();
  const month = String(monday.getUTCMonth() + 1).padStart(2, "0");
  const dayOfMonth = String(monday.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${dayOfMonth}`;
}

function monthKey(date: Date): string {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  return `${year}-${month}-01`;
}
