interface TrafficSource {
  name: string;
  value: number;
}

interface CampaignItem {
  name: string;
  sessions: number;
}

interface AttributionLitePanelProps {
  sources?: TrafficSource[];
  campaigns?: CampaignItem[];
}

export function AttributionLitePanel({ sources = [], campaigns = [] }: AttributionLitePanelProps) {
  const topSources = [...sources].sort((a, b) => b.value - a.value).slice(0, 5);
  const topCampaigns = [...campaigns]
    .filter((campaign) => campaign.name && campaign.name !== "(not set)")
    .sort((a, b) => b.sessions - a.sessions)
    .slice(0, 5);

  return (
    <div className="card-glass p-6">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-foreground">Attribution Lite</h3>
        <p className="text-sm text-muted-foreground">Canaux principaux et campagnes dominantes.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div>
          <div className="text-xs uppercase tracking-wider text-muted-foreground mb-2">Canaux</div>
          <div className="space-y-2">
            {topSources.map((source) => (
              <div key={source.name} className="rounded-lg border border-border/60 p-2 flex items-center justify-between">
                <span className="text-sm text-foreground truncate">{source.name}</span>
                <span className="text-xs text-muted-foreground">{source.value}%</span>
              </div>
            ))}
          </div>
        </div>

        <div>
          <div className="text-xs uppercase tracking-wider text-muted-foreground mb-2">Campagnes</div>
          <div className="space-y-2">
            {topCampaigns.length === 0 ? (
              <div className="text-sm text-muted-foreground">Aucune campagne suivie.</div>
            ) : (
              topCampaigns.map((campaign) => (
                <div key={campaign.name} className="rounded-lg border border-border/60 p-2 flex items-center justify-between gap-2">
                  <span className="text-sm text-foreground truncate">{campaign.name}</span>
                  <span className="text-xs text-muted-foreground shrink-0">{campaign.sessions} sessions</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
