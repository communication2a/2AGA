import { Skeleton } from "@/components/ui/skeleton";

interface Campaign {
  name: string;
  sessions: number;
}

interface CampaignsPanelProps {
  data?: Campaign[];
  loading?: boolean;
}

export function CampaignsPanel({ data, loading }: CampaignsPanelProps) {
  const formatNumber = (num: number) => {
    return new Intl.NumberFormat("fr-FR", { notation: "compact" }).format(num);
  };

  if (loading || !data) {
    return (
      <div className="card-glass p-6 opacity-0 animate-slide-up" style={{ animationDelay: "700ms" }}>
        <div className="mb-6">
          <Skeleton className="h-6 w-40 bg-secondary mb-2" />
          <Skeleton className="h-4 w-48 bg-secondary" />
        </div>
        <div className="space-y-4">
          {Array(5).fill(0).map((_, i) => (
            <Skeleton key={i} className="h-10 w-full bg-secondary" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="card-glass p-6 opacity-0 animate-slide-up" style={{ animationDelay: "700ms" }}>
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-foreground">Campagnes</h3>
        <p className="text-sm text-muted-foreground">Sessions par campagne</p>
      </div>

      <div className="space-y-1">
        <div className="grid grid-cols-12 gap-4 pb-3 border-b border-border text-xs font-medium text-muted-foreground uppercase tracking-wider">
          <div className="col-span-8">Campagne</div>
          <div className="col-span-4 text-right">Sessions</div>
        </div>

        {data.length === 0 ? (
          <p className="py-8 text-center text-muted-foreground">Aucune donnee</p>
        ) : (
          data.map((campaign) => (
            <div
              key={campaign.name}
              className="grid grid-cols-12 gap-4 py-3 hover:bg-secondary/30 rounded-lg transition-colors"
            >
              <div className="col-span-8">
                <span className="text-sm font-medium text-foreground truncate block">
                  {campaign.name}
                </span>
              </div>
              <div className="col-span-4 text-right">
                <span className="font-mono text-sm text-muted-foreground">
                  {formatNumber(campaign.sessions)}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
