import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const data = [
  { date: "Mon", visitors: 2400, pageViews: 4200 },
  { date: "Tue", visitors: 1398, pageViews: 3100 },
  { date: "Wed", visitors: 9800, pageViews: 15200 },
  { date: "Thu", visitors: 3908, pageViews: 6800 },
  { date: "Fri", visitors: 4800, pageViews: 8100 },
  { date: "Sat", visitors: 3800, pageViews: 6400 },
  { date: "Sun", visitors: 4300, pageViews: 7200 },
];

export function VisitorsChart() {
  return (
    <div className="card-glass p-6 opacity-0 animate-slide-up" style={{ animationDelay: "400ms" }}>
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-foreground">Visitors Overview</h3>
        <p className="text-sm text-muted-foreground">Weekly traffic statistics</p>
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
              tick={{ fill: 'hsl(215, 20%, 55%)', fontSize: 12 }}
            />
            <YAxis 
              axisLine={false}
              tickLine={false}
              tick={{ fill: 'hsl(215, 20%, 55%)', fontSize: 12 }}
              tickFormatter={(value) => `${(value / 1000).toFixed(0)}k`}
            />
            <Tooltip 
              contentStyle={{
                backgroundColor: 'hsl(222, 47%, 10%)',
                border: '1px solid hsl(222, 30%, 16%)',
                borderRadius: '8px',
                boxShadow: '0 4px 24px hsl(222, 47%, 4%, 0.4)'
              }}
              labelStyle={{ color: 'hsl(210, 40%, 98%)' }}
              itemStyle={{ color: 'hsl(215, 20%, 65%)' }}
            />
            <Area
              type="monotone"
              dataKey="pageViews"
              stroke="hsl(262, 83%, 58%)"
              strokeWidth={2}
              fill="url(#pageViewsGradient)"
              name="Page Views"
            />
            <Area
              type="monotone"
              dataKey="visitors"
              stroke="hsl(186, 100%, 50%)"
              strokeWidth={2}
              fill="url(#visitorsGradient)"
              name="Visitors"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="flex items-center gap-6 mt-4">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-primary" />
          <span className="text-sm text-muted-foreground">Visitors</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-accent" />
          <span className="text-sm text-muted-foreground">Page Views</span>
        </div>
      </div>
    </div>
  );
}
