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

  const formatLabel = (value: string) => formatChartDate(value, dateRange);

  return (
    <div className="card-glass p-6 opacity-0 animate-slide-up" style={{ animationDelay: "400ms" }}>
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-foreground">Trafic</h3>
        <p className="text-sm text-muted-foreground">Statistiques pour la periode selectionnee</p>
      </div>
      
      <div className="h-[300px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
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
  const date = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(date.getTime())) {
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
