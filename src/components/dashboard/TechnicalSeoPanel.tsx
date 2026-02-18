import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { TechnicalCheck } from "@/hooks/useTechnicalSeo";

interface TechnicalSeoPanelProps {
  loading?: boolean;
  latest?: TechnicalCheck | null;
  selectedSiteUrl?: string;
  siteOptions?: string[];
  onSiteChange?: (value: string) => void;
  onRun: () => Promise<void>;
}

export function TechnicalSeoPanel({
  loading,
  latest,
  selectedSiteUrl,
  siteOptions = [],
  onSiteChange,
  onRun,
}: TechnicalSeoPanelProps) {
  const statusColor = latest?.homepage_status && latest.homepage_status >= 200 && latest.homepage_status < 400
    ? "text-emerald-400"
    : "text-destructive";

  return (
    <div className="card-glass p-6 opacity-0 animate-slide-up" style={{ animationDelay: "760ms" }}>
      <div className="flex flex-col gap-3 mb-4">
        <div>
          <h3 className="text-lg font-semibold text-foreground">Technical SEO Monitor</h3>
          <p className="text-sm text-muted-foreground">Homepage, robots.txt et sitemap.xml.</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2">
          <Select value={selectedSiteUrl} onValueChange={onSiteChange}>
            <SelectTrigger className="w-full sm:w-[360px] bg-secondary border-border">
              <SelectValue placeholder="Choisir un site pour audit" />
            </SelectTrigger>
            <SelectContent className="bg-card border-border">
              {siteOptions.map((site) => (
                <SelectItem key={site} value={site}>
                  <span className="truncate max-w-[320px] inline-block">{site}</span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button size="sm" onClick={onRun} disabled={loading || !selectedSiteUrl}>
            Lancer audit
          </Button>
        </div>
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
