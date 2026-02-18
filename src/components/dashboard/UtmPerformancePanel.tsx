interface CampaignItem {
  name: string;
  sessions: number;
}

interface UtmPerformancePanelProps {
  campaigns?: CampaignItem[];
  spendByCampaign?: Record<string, number>;
  loading?: boolean;
}

export function UtmPerformancePanel({ campaigns = [], spendByCampaign = {}, loading }: UtmPerformancePanelProps) {
  const rows = campaigns
    .filter((item) => item.name && item.name !== "(not set)")
    .slice(0, 10)
    .map((item) => {
      const spend = spendByCampaign[item.name] || 0;
      const cps = item.sessions > 0 ? spend / item.sessions : 0;
      return {
        ...item,
        spend,
        cps,
      };
    });

  return (
    <div className="card-glass p-6 opacity-0 animate-slide-up" style={{ animationDelay: "700ms" }}>
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-foreground">UTM Performance</h3>
        <p className="text-sm text-muted-foreground">Source/medium/campaign et cout par session.</p>
      </div>

      {loading ? (
        <p className="text-sm text-muted-foreground">Chargement...</p>
      ) : rows.length === 0 ? (
        <p className="text-sm text-muted-foreground">Aucune campagne UTM disponible.</p>
      ) : (
        <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
          {rows.map((row) => (
            <div key={row.name} className="rounded-lg border border-border/60 p-3">
              <div className="flex items-center justify-between gap-3">
                <div className="text-sm text-foreground truncate">{row.name}</div>
                <div className="text-xs text-muted-foreground">{row.sessions} sessions</div>
              </div>
              <div className="mt-1 text-xs text-muted-foreground">
                Spend: {formatCurrency(row.spend)} • CPS: {formatCurrency(row.cps)}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 2 }).format(value);
}
