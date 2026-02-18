import { Button } from "@/components/ui/button";
import type { TechnicalCheck } from "@/hooks/useTechnicalSeo";

interface TechnicalSeoPanelProps {
  loading?: boolean;
  latest?: TechnicalCheck | null;
  siteUrl?: string;
  onRun: () => Promise<void>;
}

export function TechnicalSeoPanel({ loading, latest, siteUrl, onRun }: TechnicalSeoPanelProps) {
  const statusColor = latest?.homepage_status && latest.homepage_status >= 200 && latest.homepage_status < 400
    ? "text-emerald-400"
    : "text-destructive";

  return (
    <div className="card-glass p-6 opacity-0 animate-slide-up" style={{ animationDelay: "760ms" }}>
      <div className="flex items-start justify-between gap-4 mb-4">
        <div>
          <h3 className="text-lg font-semibold text-foreground">Technical SEO Monitor</h3>
          <p className="text-sm text-muted-foreground">Homepage, robots.txt et sitemap.xml.</p>
        </div>
        <Button size="sm" onClick={onRun} disabled={loading || !siteUrl}>
          Lancer audit
        </Button>
      </div>

      {!latest ? (
        <p className="text-sm text-muted-foreground">Aucun audit enregistre.</p>
      ) : (
        <div className="space-y-2 text-sm">
          <div className="flex justify-between"><span className="text-muted-foreground">Site</span><span className="text-foreground truncate ml-3">{latest.site_url}</span></div>
          <div className="flex justify-between"><span className="text-muted-foreground">Homepage</span><span className={statusColor}>{latest.homepage_status ?? "N/A"}</span></div>
          <div className="flex justify-between"><span className="text-muted-foreground">robots.txt</span><span className={latest.robots_ok ? "text-emerald-400" : "text-destructive"}>{latest.robots_ok ? "OK" : "KO"}</span></div>
          <div className="flex justify-between"><span className="text-muted-foreground">sitemap.xml</span><span className={latest.sitemap_ok ? "text-emerald-400" : "text-destructive"}>{latest.sitemap_ok ? "OK" : "KO"}</span></div>
          <div className="text-xs text-muted-foreground pt-2">Dernier check: {new Date(latest.checked_at).toLocaleString("fr-FR")}</div>
        </div>
      )}
    </div>
  );
}
