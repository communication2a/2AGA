import { PieChart, Pie, Cell, Legend, ResponsiveContainer, Tooltip } from "recharts";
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

  const chartData = data.map((item, index) => ({
    ...item,
    color: COLORS[index % COLORS.length],
  }));

  return (
    <div className="card-glass p-6 opacity-0 animate-slide-up" style={{ animationDelay: "500ms" }}>
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-foreground">Sources de trafic</h3>
        <p className="text-sm text-muted-foreground">Origine des visiteurs</p>
      </div>

      <div className="flex items-center gap-8">
        <div className="h-[180px] w-[180px]">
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
                }}
                formatter={(value: number) => [`${value}%`, '']}
              />
              <Legend
                verticalAlign="bottom"
                iconType="circle"
                wrapperStyle={{ color: "hsl(215, 20%, 55%)", fontSize: 12 }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="flex-1 space-y-3">
          {chartData.map((item) => (
            <div key={item.name} className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div 
                  className="w-3 h-3 rounded-full" 
                  style={{ backgroundColor: item.color }}
                />
                <span className="text-sm text-foreground">{item.name}</span>
              </div>
              <span className="text-sm font-mono font-medium text-muted-foreground">
                {item.value}%
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
