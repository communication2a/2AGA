import { useMemo, useRef } from "react";
import { Area, ComposedChart, Legend, ResponsiveContainer, Scatter, Tooltip, XAxis, YAxis } from "recharts";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Download, Image as ImageIcon } from "lucide-react";

interface DailyData {
  date: string;
  visitors: number;
  pageViews: number;
}

interface SeoEvent {
  date: string;
  title: string;
}

interface VisitorsChartProps {
  data?: DailyData[];
  loading?: boolean;
  dateRange?: string;
  events?: SeoEvent[];
  compareData?: DailyData[];
  showComparison?: boolean;
  onToggleComparison?: (value: boolean) => void;
}

export function VisitorsChart({
  data,
  loading,
  dateRange = "7d",
  events = [],
  compareData,
  showComparison = false,
  onToggleComparison,
}: VisitorsChartProps) {
  // All hooks must be called before any conditional returns
  const chartRef = useRef<HTMLDivElement | null>(null);
  const chartData = useMemo(
    () => data ? aggregateChartData(data, dateRange, events) : [],
    [data, dateRange, events]
  );
  const compareSeries = useMemo(
    () => buildCompareSeries(chartData, compareData || [], dateRange),
    [chartData, compareData, dateRange]
  );
  const mergedData = useMemo(
    () => mergeCompareSeries(chartData, compareSeries),
    [chartData, compareSeries]
  );
  const formatLabel = (value: string) => formatChartDate(value, dateRange);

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

  return (
    <div className="card-glass p-6 opacity-0 animate-slide-up" style={{ animationDelay: "400ms" }}>
      <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h3 className="text-lg font-semibold text-foreground">Trafic</h3>
          <p className="text-sm text-muted-foreground">Statistiques pour la periode selectionnee</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Switch
              checked={showComparison}
              onCheckedChange={(checked) => onToggleComparison?.(checked)}
            />
            <span>Comparaison</span>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => exportChartCsv(mergedData)}
            className="gap-2"
          >
            <Download className="h-4 w-4" />
            CSV
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => exportChartPng(chartRef.current, "traffic-chart")}
            className="gap-2"
          >
            <ImageIcon className="h-4 w-4" />
            PNG
          </Button>
        </div>
      </div>
      
      <div ref={chartRef} className="h-[300px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={mergedData} margin={{ top: 10, right: 10, left: 0, bottom: 16 }}>
            <defs>
              <linearGradient id="visitorsGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="hsl(186, 100%, 50%)" stopOpacity={0.4} />
                <stop offset="100%" stopColor="hsl(186, 100%, 50%)" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="visitorsCompareGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="hsl(186, 100%, 50%)" stopOpacity={0.15} />
                <stop offset="100%" stopColor="hsl(186, 100%, 50%)" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="pageViewsGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="hsl(262, 83%, 58%)" stopOpacity={0.4} />
                <stop offset="100%" stopColor="hsl(262, 83%, 58%)" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="pageViewsCompareGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="hsl(262, 83%, 58%)" stopOpacity={0.15} />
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
            <YAxis
              yAxisId="events"
              orientation="right"
              axisLine={false}
              tickLine={false}
              tick={false}
              domain={[0, 1]}
            />
            <Tooltip 
              content={(props) => renderTooltip(props, formatLabel)}
            />
            <Legend
              verticalAlign="bottom"
              height={24}
              iconType="circle"
              wrapperStyle={{ color: "hsl(215, 20%, 55%)", fontSize: 12 }}
            />
            <Area
              type="monotone"
              dataKey="pageViews"
              stroke="hsl(262, 83%, 58%)"
              strokeWidth={2}
              fill="url(#pageViewsGradient)"
              name="Pages vues"
            />
            {showComparison ? (
              <Area
                type="monotone"
                dataKey="comparePageViews"
                stroke="hsl(262, 83%, 58%)"
                strokeWidth={1.5}
                strokeDasharray="4 4"
                fill="url(#pageViewsCompareGradient)"
                name="Pages vues (prev)"
                isAnimationActive={false}
              />
            ) : null}
            <Area
              type="monotone"
              dataKey="visitors"
              stroke="hsl(186, 100%, 50%)"
              strokeWidth={2}
              fill="url(#visitorsGradient)"
              name="Visiteurs"
            />
            {showComparison ? (
              <Area
                type="monotone"
                dataKey="compareVisitors"
                stroke="hsl(186, 100%, 50%)"
                strokeWidth={1.5}
                strokeDasharray="4 4"
                fill="url(#visitorsCompareGradient)"
                name="Visiteurs (prev)"
                isAnimationActive={false}
              />
            ) : null}
            <Scatter
              yAxisId="events"
              dataKey="eventMarker"
              name="Actions SEO"
              fill="hsl(34, 94%, 56%)"
              stroke="hsl(34, 94%, 56%)"
              shape={EventMarker}
            />
          </ComposedChart>
        </ResponsiveContainer>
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

function aggregateChartData(
  data: DailyData[],
  range: string,
  events: SeoEvent[]
): Array<DailyData & { eventCount: number; eventTitles: string[]; eventMarker: number | null }> {
  const bucketed = new Map<string, DailyData & { eventCount: number; eventTitles: string[]; eventMarker: number | null }>();

  const applyEntry = (key: string, item: DailyData) => {
    const existing = bucketed.get(key);
    if (existing) {
      existing.visitors += item.visitors;
      existing.pageViews += item.pageViews;
      return existing;
    }
    const value = {
      date: key,
      visitors: item.visitors,
      pageViews: item.pageViews,
      eventCount: 0,
      eventTitles: [],
      eventMarker: null,
    };
    bucketed.set(key, value);
    return value;
  };

  const useAggregation = range === "90d" || range === "year";
  for (const item of data) {
    const date = parseIsoDate(item.date);
    if (!date) {
      continue;
    }

    const key = useAggregation ? (range === "year" ? monthKey(date) : weekKey(date)) : item.date;
    applyEntry(key, item);
  }

  for (const event of events) {
    const date = parseIsoDate(event.date);
    if (!date) {
      continue;
    }

    const key = useAggregation ? (range === "year" ? monthKey(date) : weekKey(date)) : event.date;
    const item = bucketed.get(key);
    if (!item) {
      continue;
    }
    item.eventCount += 1;
    item.eventTitles.push(event.title);
    item.eventMarker = 1;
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

function buildCompareSeries(
  chartData: Array<DailyData & { date: string }>,
  compareData: DailyData[],
  range: string
) {
  if (compareData.length === 0) {
    return [];
  }
  const aggregatedCompare = aggregateChartData(compareData, range, []).map((item) => ({
    date: item.date,
    visitors: item.visitors,
    pageViews: item.pageViews,
  }));
  const aligned: Array<{ date: string; visitors: number; pageViews: number }> = [];
  for (let i = 0; i < chartData.length; i += 1) {
    const compareItem = aggregatedCompare[i];
    if (!compareItem) {
      break;
    }
    aligned.push({
      date: chartData[i].date,
      visitors: compareItem.visitors,
      pageViews: compareItem.pageViews,
    });
  }
  return aligned;
}

function mergeCompareSeries(
  chartData: Array<DailyData & { eventCount: number; eventTitles: string[]; eventMarker: number | null }>,
  compareSeries: Array<{ date: string; visitors: number; pageViews: number }>
) {
  const compareMap = new Map(compareSeries.map((item) => [item.date, item]));
  return chartData.map((item) => {
    const compareItem = compareMap.get(item.date);
    return {
      ...item,
      compareVisitors: compareItem?.visitors ?? null,
      comparePageViews: compareItem?.pageViews ?? null,
    };
  });
}

interface TooltipPayloadItem {
  dataKey: string;
  value: number;
  payload?: {
    eventTitles?: string[];
  };
}

interface TooltipProps {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  label?: string;
}

function renderTooltip(
  props: TooltipProps,
  formatLabel: (value: string) => string
) {
  const { active, payload, label } = props;
  if (!active || !payload || payload.length === 0) {
    return null;
  }

  const entry = payload[0]?.payload;
  const visitors = payload.find((item) => item.dataKey === "visitors")?.value;
  const pageViews = payload.find((item) => item.dataKey === "pageViews")?.value;
  const compareVisitors = payload.find((item) => item.dataKey === "compareVisitors")?.value;
  const comparePageViews = payload.find((item) => item.dataKey === "comparePageViews")?.value;
  const eventTitles: string[] = entry?.eventTitles || [];

  return (
    <div
      style={{
        backgroundColor: "hsl(222, 47%, 10%)",
        border: "1px solid hsl(222, 30%, 16%)",
        borderRadius: "8px",
        boxShadow: "0 4px 24px hsl(222, 47%, 4%, 0.4)",
        padding: "12px",
      }}
    >
      <div style={{ color: "hsl(210, 40%, 98%)", fontWeight: 600, marginBottom: "6px" }}>
        {formatLabel(label)}
      </div>
      <div style={{ color: "hsl(215, 20%, 65%)", fontSize: "12px" }}>
        <div>Visiteurs: {visitors ?? 0}</div>
        <div>Pages vues: {pageViews ?? 0}</div>
        {compareVisitors !== undefined ? <div>Visiteurs (prev): {compareVisitors ?? 0}</div> : null}
        {comparePageViews !== undefined ? <div>Pages vues (prev): {comparePageViews ?? 0}</div> : null}
      </div>
      {eventTitles.length > 0 ? (
        <div style={{ marginTop: "8px", color: "hsl(215, 20%, 75%)", fontSize: "12px" }}>
          <div style={{ fontWeight: 600, marginBottom: "4px" }}>Actions SEO</div>
          {eventTitles.slice(0, 5).map((title, index) => (
            <div key={`${title}-${index}`}>• {title}</div>
          ))}
          {eventTitles.length > 5 ? <div>+{eventTitles.length - 5} autres</div> : null}
        </div>
      ) : null}
    </div>
  );
}

interface EventMarkerProps {
  cx?: number;
  cy?: number;
  payload?: {
    eventCount?: number;
  };
}

function EventMarker(props: EventMarkerProps) {
  const { cx, cy, payload } = props;
  if (!payload?.eventCount) {
    return null;
  }
  const count = payload.eventCount;
  const size = Math.min(10 + count * 2, 18);
  return (
    <g>
      <circle cx={cx} cy={cy} r={size / 2} fill="hsl(34, 94%, 56%)" opacity={0.9} />
      {count > 1 ? (
        <text
          x={cx}
          y={cy + 4}
          textAnchor="middle"
          fontSize="10"
          fill="hsl(222, 47%, 10%)"
          fontWeight="600"
        >
          {count > 9 ? "9+" : count}
        </text>
      ) : null}
    </g>
  );
}

interface ChartDataExport {
  date: string;
  visitors: number;
  pageViews: number;
  compareVisitors?: number | null;
  comparePageViews?: number | null;
  eventCount?: number;
}

function exportChartCsv(data: ChartDataExport[]) {
  const headers = ["date", "visitors", "pageViews", "compareVisitors", "comparePageViews", "eventCount"];
  const rows = data.map((item) => [
    item.date,
    item.visitors ?? 0,
    item.pageViews ?? 0,
    item.compareVisitors ?? "",
    item.comparePageViews ?? "",
    item.eventCount ?? 0,
  ]);
  const content = [headers, ...rows].map((row) => row.join(",")).join("\n");
  downloadFile(content, "traffic-data.csv", "text/csv;charset=utf-8;");
}

function exportChartPng(container: HTMLDivElement | null, filename: string) {
  if (!container) {
    return;
  }
  const svg = container.querySelector("svg");
  if (!svg) {
    return;
  }
  const serializer = new XMLSerializer();
  const svgString = serializer.serializeToString(svg);
  const svgBlob = new Blob([svgString], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(svgBlob);
  const image = new Image();
  image.onload = () => {
    const bounds = svg.getBoundingClientRect();
    const canvas = document.createElement("canvas");
    canvas.width = bounds.width * 2;
    canvas.height = bounds.height * 2;
    const context = canvas.getContext("2d");
    if (!context) {
      URL.revokeObjectURL(url);
      return;
    }
    context.scale(2, 2);
    context.fillStyle = "hsl(222, 47%, 10%)";
    context.fillRect(0, 0, bounds.width, bounds.height);
    context.drawImage(image, 0, 0);
    URL.revokeObjectURL(url);
    const pngUrl = canvas.toDataURL("image/png");
    downloadUrl(pngUrl, `${filename}.png`);
  };
  image.src = url;
}

function downloadFile(content: string, filename: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  downloadUrl(url, filename);
  URL.revokeObjectURL(url);
}

function downloadUrl(url: string, filename: string) {
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
