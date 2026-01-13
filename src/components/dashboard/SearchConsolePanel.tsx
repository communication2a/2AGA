import { Skeleton } from "@/components/ui/skeleton";
import { SiteSelector } from "./SiteSelector";

interface SearchConsoleSite {
  siteUrl: string;
  permissionLevel: string;
}

interface SearchConsoleData {
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
  topQueries: Array<{
    query: string;
    clicks: number;
    impressions: number;
    ctr: number;
    position: number;
  }>;
}

interface SearchConsolePanelProps {
  loading?: boolean;
  sites?: SearchConsoleSite[];
  selectedSite: string;
  onSiteChange: (siteUrl: string) => void;
  data?: SearchConsoleData | null;
}

export function SearchConsolePanel({
  loading = false,
  sites = [],
  selectedSite,
  onSiteChange,
  data,
}: SearchConsolePanelProps) {
  const mappedSites = sites.map((site) => ({
    id: site.siteUrl,
    name: site.siteUrl,
  }));

  if (loading && !data) {
    return (
      <div className="card-glass p-6 opacity-0 animate-slide-up mt-6" style={{ animationDelay: "800ms" }}>
        <div className="mb-6 flex items-center justify-between gap-4">
          <div>
            <Skeleton className="h-6 w-40 bg-secondary mb-2" />
            <Skeleton className="h-4 w-56 bg-secondary" />
          </div>
          <Skeleton className="h-10 w-[280px] bg-secondary" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array(4).fill(0).map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-xl bg-secondary" />
          ))}
        </div>
        <div className="mt-6 space-y-3">
          {Array(5).fill(0).map((_, i) => (
            <Skeleton key={i} className="h-10 w-full bg-secondary" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="card-glass p-6 opacity-0 animate-slide-up mt-6" style={{ animationDelay: "800ms" }}>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-lg font-semibold text-foreground">Search Console</h3>
          <p className="text-sm text-muted-foreground">Performance de recherche organique</p>
        </div>
        <SiteSelector
          value={selectedSite}
          onValueChange={onSiteChange}
          sites={mappedSites}
          loading={loading && mappedSites.length === 0}
        />
      </div>

      {!data ? (
        <p className="py-8 text-center text-muted-foreground">Aucune donnee</p>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Metric label="Clics" value={formatNumber(data.clicks)} />
            <Metric label="Impressions" value={formatNumber(data.impressions)} />
            <Metric label="CTR" value={`${data.ctr}%`} />
            <Metric label="Position moyenne" value={data.position.toFixed(1)} />
          </div>

          <div className="mt-6">
            <div className="grid grid-cols-12 gap-4 pb-3 border-b border-border text-xs font-medium text-muted-foreground uppercase tracking-wider">
              <div className="col-span-6">Requete</div>
              <div className="col-span-2 text-right">Clics</div>
              <div className="col-span-2 text-right">Impr.</div>
              <div className="col-span-2 text-right">CTR</div>
            </div>

            {data.topQueries.length === 0 ? (
              <p className="py-8 text-center text-muted-foreground">Aucune donnee</p>
            ) : (
              data.topQueries.map((row) => (
                <div
                  key={row.query}
                  className="grid grid-cols-12 gap-4 py-3 hover:bg-secondary/30 rounded-lg transition-colors"
                >
                  <div className="col-span-6 min-w-0">
                    <span className="text-sm font-medium text-foreground truncate block">
                      {row.query}
                    </span>
                  </div>
                  <div className="col-span-2 text-right">
                    <span className="font-mono text-sm text-muted-foreground">
                      {formatNumber(row.clicks)}
                    </span>
                  </div>
                  <div className="col-span-2 text-right">
                    <span className="font-mono text-sm text-muted-foreground">
                      {formatNumber(row.impressions)}
                    </span>
                  </div>
                  <div className="col-span-2 text-right">
                    <span className="font-mono text-sm text-muted-foreground">
                      {Math.round(row.ctr * 100)}%
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </>
      )}
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="p-4 rounded-xl bg-secondary/40 border border-border">
      <p className="text-xs uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className="mt-2 text-2xl font-semibold text-foreground">{value}</p>
    </div>
  );
}

function formatNumber(num: number): string {
  return new Intl.NumberFormat("fr-FR", { notation: "compact" }).format(num);
}
