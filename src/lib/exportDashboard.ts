interface DailyPoint {
  date: string;
  visitors: number;
  pageViews: number;
}

interface AnalyticsDataShape {
  visitors: number;
  sessions: number;
  pageViews: number;
  bounceRate: number;
  avgSessionDuration: number;
  dailyData?: DailyPoint[];
  trafficSources?: Array<{ name: string; value: number }>;
  topPages?: Array<{ path: string; title: string; views: number; unique: number }>;
  campaigns?: Array<{ name: string; sessions: number }>;
  countries?: Array<{ name: string; sessions: number }>;
  events?: Array<{ name: string; count: number }>;
}

interface SearchDataShape {
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
  topQueries?: Array<{ query: string; clicks: number; impressions: number; ctr: number; position: number }>;
}

interface SeoEntryShape {
  entry_date: string;
  title: string;
  type: string;
  notes: string | null;
}

interface ClarityShape {
  sessions: number;
  users: number;
  pageViews: number;
  rageClicks: number;
  deadClicks: number;
  quickbacks: number;
  scriptErrors: number;
  engagementTime: number;
  scrollDepth: number;
}

interface ExportPayload {
  siteName: string;
  propertyId: string;
  dateRange: string;
  generatedAt: string;
  analytics?: AnalyticsDataShape | null;
  searchData?: SearchDataShape | null;
  seoEntries?: SeoEntryShape[];
  clarity?: ClarityShape;
}

export function exportDashboardCsvPack(payload: ExportPayload) {
  const base = buildBaseName(payload.siteName, payload.generatedAt);

  downloadCsv(
    `${base}_kpi_summary.csv`,
    [
      ["Site", payload.siteName],
      ["Property ID", payload.propertyId],
      ["Periode", payload.dateRange],
      ["Genere le", payload.generatedAt],
      ["Visiteurs", String(payload.analytics?.visitors || 0)],
      ["Sessions", String(payload.analytics?.sessions || 0)],
      ["Pages vues", String(payload.analytics?.pageViews || 0)],
      ["Taux rebond", String(payload.analytics?.bounceRate || 0)],
      ["Duree moyenne (s)", String(payload.analytics?.avgSessionDuration || 0)],
      ["GSC clics", String(payload.searchData?.clicks || 0)],
      ["GSC impressions", String(payload.searchData?.impressions || 0)],
      ["GSC CTR", String(payload.searchData?.ctr || 0)],
      ["GSC position", String(payload.searchData?.position || 0)],
      ["Clarity sessions", String(payload.clarity?.sessions || 0)],
      ["Clarity users", String(payload.clarity?.users || 0)],
      ["Clarity rage clicks", String(payload.clarity?.rageClicks || 0)],
    ]
  );

  downloadCsv(
    `${base}_daily_timeseries.csv`,
    [
      ["date", "visitors", "page_views"],
      ...((payload.analytics?.dailyData || []).map((row) => [row.date, String(row.visitors), String(row.pageViews)])),
    ]
  );

  downloadCsv(
    `${base}_traffic_sources.csv`,
    [
      ["source", "share_percent"],
      ...((payload.analytics?.trafficSources || []).map((row) => [row.name, String(row.value)])),
    ]
  );

  downloadCsv(
    `${base}_top_pages.csv`,
    [
      ["path", "title", "views", "unique_users"],
      ...((payload.analytics?.topPages || []).map((row) => [row.path, row.title, String(row.views), String(row.unique)])),
    ]
  );

  downloadCsv(
    `${base}_gsc_queries.csv`,
    [
      ["query", "clicks", "impressions", "ctr", "position"],
      ...((payload.searchData?.topQueries || []).map((row) => [
        row.query,
        String(row.clicks),
        String(row.impressions),
        String(row.ctr),
        String(row.position),
      ])),
    ]
  );

  downloadCsv(
    `${base}_seo_journal.csv`,
    [
      ["date", "type", "title", "notes"],
      ...((payload.seoEntries || []).map((row) => [row.entry_date, row.type, row.title, row.notes || ""])),
    ]
  );
}

export function exportDashboardReport(payload: ExportPayload) {
  const lines = [
    "RAPPORT DASHBOARD",
    "================",
    `Site: ${payload.siteName}`,
    `Property: ${payload.propertyId}`,
    `Periode: ${payload.dateRange}`,
    `Genere le: ${payload.generatedAt}`,
    "",
    "KPI PRINCIPAUX",
    `- Visiteurs: ${payload.analytics?.visitors || 0}`,
    `- Sessions: ${payload.analytics?.sessions || 0}`,
    `- Pages vues: ${payload.analytics?.pageViews || 0}`,
    `- Taux de rebond: ${payload.analytics?.bounceRate || 0}%`,
    `- Duree moyenne: ${payload.analytics?.avgSessionDuration || 0}s`,
    "",
    "SEARCH CONSOLE",
    `- Clics: ${payload.searchData?.clicks || 0}`,
    `- Impressions: ${payload.searchData?.impressions || 0}`,
    `- CTR: ${payload.searchData?.ctr || 0}%`,
    `- Position moyenne: ${payload.searchData?.position || 0}`,
    "",
    "CLARITY UX",
    `- Sessions: ${payload.clarity?.sessions || 0}`,
    `- Users: ${payload.clarity?.users || 0}`,
    `- Pageviews: ${payload.clarity?.pageViews || 0}`,
    `- Rage clicks: ${payload.clarity?.rageClicks || 0}`,
    `- Dead clicks: ${payload.clarity?.deadClicks || 0}`,
    "",
    "ACTIONS SEO",
    ...((payload.seoEntries || []).slice(-10).map((entry) => `- ${entry.entry_date} | ${entry.type} | ${entry.title}`)),
  ];

  const base = buildBaseName(payload.siteName, payload.generatedAt);
  const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
  triggerDownload(`${base}_rapport.txt`, blob);
}

export async function exportDashboardXlsx(payload: ExportPayload) {
  const XLSX = await import("xlsx");
  const workbook = XLSX.utils.book_new();
  const base = buildBaseName(payload.siteName, payload.generatedAt);

  const summarySheet = XLSX.utils.aoa_to_sheet([
    ["Champ", "Valeur"],
    ["Site", payload.siteName],
    ["Property ID", payload.propertyId],
    ["Periode", payload.dateRange],
    ["Genere le", payload.generatedAt],
    ["Visiteurs", payload.analytics?.visitors || 0],
    ["Sessions", payload.analytics?.sessions || 0],
    ["Pages vues", payload.analytics?.pageViews || 0],
    ["Taux rebond", payload.analytics?.bounceRate || 0],
    ["Duree moyenne (s)", payload.analytics?.avgSessionDuration || 0],
    ["GSC clics", payload.searchData?.clicks || 0],
    ["GSC impressions", payload.searchData?.impressions || 0],
    ["GSC CTR", payload.searchData?.ctr || 0],
    ["GSC position", payload.searchData?.position || 0],
    ["Clarity sessions", payload.clarity?.sessions || 0],
    ["Clarity users", payload.clarity?.users || 0],
    ["Clarity rage clicks", payload.clarity?.rageClicks || 0],
  ]);
  XLSX.utils.book_append_sheet(workbook, summarySheet, "KPI Summary");

  const timeseriesSheet = XLSX.utils.json_to_sheet(
    (payload.analytics?.dailyData || []).map((row) => ({
      date: row.date,
      visitors: row.visitors,
      page_views: row.pageViews,
    }))
  );
  XLSX.utils.book_append_sheet(workbook, timeseriesSheet, "Daily");

  const sourcesSheet = XLSX.utils.json_to_sheet(
    (payload.analytics?.trafficSources || []).map((row) => ({
      source: row.name,
      share_percent: row.value,
    }))
  );
  XLSX.utils.book_append_sheet(workbook, sourcesSheet, "Traffic Sources");

  const pagesSheet = XLSX.utils.json_to_sheet(
    (payload.analytics?.topPages || []).map((row) => ({
      path: row.path,
      title: row.title,
      views: row.views,
      unique_users: row.unique,
    }))
  );
  XLSX.utils.book_append_sheet(workbook, pagesSheet, "Top Pages");

  const gscSheet = XLSX.utils.json_to_sheet(
    (payload.searchData?.topQueries || []).map((row) => ({
      query: row.query,
      clicks: row.clicks,
      impressions: row.impressions,
      ctr: row.ctr,
      position: row.position,
    }))
  );
  XLSX.utils.book_append_sheet(workbook, gscSheet, "GSC Queries");

  const seoSheet = XLSX.utils.json_to_sheet(
    (payload.seoEntries || []).map((row) => ({
      date: row.entry_date,
      type: row.type,
      title: row.title,
      notes: row.notes || "",
    }))
  );
  XLSX.utils.book_append_sheet(workbook, seoSheet, "SEO Journal");

  const claritySheet = XLSX.utils.aoa_to_sheet([
    ["Metric", "Value"],
    ["sessions", payload.clarity?.sessions || 0],
    ["users", payload.clarity?.users || 0],
    ["pageViews", payload.clarity?.pageViews || 0],
    ["rageClicks", payload.clarity?.rageClicks || 0],
    ["deadClicks", payload.clarity?.deadClicks || 0],
    ["quickbacks", payload.clarity?.quickbacks || 0],
    ["scriptErrors", payload.clarity?.scriptErrors || 0],
    ["engagementTime", payload.clarity?.engagementTime || 0],
    ["scrollDepth", payload.clarity?.scrollDepth || 0],
  ]);
  XLSX.utils.book_append_sheet(workbook, claritySheet, "Clarity");

  XLSX.writeFile(workbook, `${base}.xlsx`, { compression: true });
}

function downloadCsv(fileName: string, rows: string[][]) {
  const csv = rows
    .map((row) => row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(";"))
    .join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  triggerDownload(fileName, blob);
}

function triggerDownload(fileName: string, blob: Blob) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function buildBaseName(siteName: string, generatedAt: string) {
  const cleanSite = (siteName || "site").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  const cleanDate = generatedAt.replace(/[^0-9]/g, "").slice(0, 14);
  return `dashboard_${cleanSite || "site"}_${cleanDate || "export"}`;
}
