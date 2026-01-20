import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";

interface InstagramPanelProps {
  loading?: boolean;
  summary?: {
    username: string | null;
    followers: number;
    reach: number;
    impressions: number;
    websiteClicks: number;
    profileViews: number;
    postsCount: number;
    storiesCount: number;
  } | null;
}

export function InstagramPanel({ loading, summary }: InstagramPanelProps) {
  if (loading || !summary) {
    return (
      <div className="card-glass p-6 opacity-0 animate-slide-up" style={{ animationDelay: "600ms" }}>
        <div className="mb-6">
          <Skeleton className="h-6 w-40 bg-secondary mb-2" />
          <Skeleton className="h-4 w-32 bg-secondary" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          {Array(6).fill(0).map((_, i) => (
            <Skeleton key={i} className="h-16 w-full bg-secondary" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="card-glass p-6 opacity-0 animate-slide-up" style={{ animationDelay: "600ms" }}>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-foreground">Instagram</h3>
          <p className="text-sm text-muted-foreground">Performance du compte connecte</p>
        </div>
        {summary.username ? (
          <Badge variant="secondary">@{summary.username}</Badge>
        ) : null}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <Metric label="Abonnes" value={summary.followers} />
        <Metric label="Portee" value={summary.reach} />
        <Metric label="Impressions" value={summary.impressions} />
        <Metric label="Clics" value={summary.websiteClicks} />
        <Metric label="Vues profil" value={summary.profileViews} />
        <Metric label="Posts" value={summary.postsCount} />
        <Metric label="Stories" value={summary.storiesCount} />
      </div>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg border border-border/60 p-3">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="text-lg font-semibold text-foreground">{formatNumber(value)}</div>
    </div>
  );
}

function formatNumber(value: number) {
  return new Intl.NumberFormat("fr-FR").format(value);
}
