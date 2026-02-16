import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { Skeleton } from "@/components/ui/skeleton";

interface TrafficSource {
  name: string;
  value: number;
}

interface TrafficSourcesProps {
  data?: TrafficSource[];
  loading?: boolean;
}

const COLORS = [
  "hsl(186, 100%, 50%)",
  "hsl(262, 83%, 58%)",
  "hsl(142, 71%, 45%)",
  "hsl(38, 92%, 50%)",
  "hsl(340, 82%, 52%)",
];

export function TrafficSources({ data, loading }: TrafficSourcesProps) {
  if (loading || !data) {
    return (
      <div className="card-glass p-6 opacity-0 animate-slide-up" style={{ animationDelay: "500ms" }}>
        <div className="mb-6">
          <Skeleton className="h-6 w-32 bg-secondary mb-2" />
          <Skeleton className="h-4 w-40 bg-secondary" />
        </div>
        <div className="flex items-center gap-8">
          <Skeleton className="h-[180px] w-[180px] rounded-full bg-secondary" />
          <div className="flex-1 space-y-3">
            {Array(4).fill(0).map((_, i) => (
              <Skeleton key={i} className="h-6 w-full bg-secondary" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  const chartData = [...data]
    .sort((a, b) => b.value - a.value)
    .map((item, index) => ({
      ...item,
      color: COLORS[index % COLORS.length],
    }));

  const total = chartData.reduce((sum, item) => sum + item.value, 0);

  return (
    <div className="card-glass p-6 opacity-0 animate-slide-up overflow-hidden" style={{ animationDelay: "500ms" }}>
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-foreground">Sources de trafic</h3>
        <p className="text-sm text-muted-foreground">Origine des visiteurs</p>
      </div>

      <div className="flex flex-col gap-6 min-w-0 lg:flex-row lg:items-center lg:gap-8">
        <div className="h-[200px] w-full lg:h-[180px] lg:w-[180px] shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={80}
                paddingAngle={3}
                dataKey="value"
                nameKey="name"
                isAnimationActive={false}
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: 'hsl(222, 47%, 10%)',
                  border: '1px solid hsl(222, 30%, 16%)',
                  borderRadius: '8px',
                  color: 'hsl(210, 40%, 96%)',
                }}
                itemStyle={{ color: 'hsl(210, 40%, 96%)' }}
                labelStyle={{ color: 'hsl(210, 40%, 96%)' }}
                formatter={(value: number) => [`${value}%`, '']}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="flex-1 space-y-3">
          {chartData.map((item) => (
            <div key={item.name} className="space-y-1.5">
              <div className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <div
                    className="w-3 h-3 rounded-full shrink-0"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="text-sm text-foreground truncate">{item.name}</span>
                </div>
                <span className="text-sm font-mono font-medium text-muted-foreground shrink-0">
                  {item.value}%
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-secondary overflow-hidden">
                <div
                  className="h-full rounded-full"
                  style={{ width: `${Math.max(0, Math.min(100, item.value))}%`, backgroundColor: item.color }}
                />
              </div>
            </div>
          ))}
          {total < 100 ? (
            <div className="text-xs text-muted-foreground pt-1">
              Autres: {Math.max(0, 100 - total)}%
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
