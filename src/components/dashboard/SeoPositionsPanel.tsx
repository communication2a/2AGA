interface QueryItem {
  query: string;
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
}

interface SeoPositionsPanelProps {
  queries?: QueryItem[];
  loading?: boolean;
}

export function SeoPositionsPanel({ queries = [], loading }: SeoPositionsPanelProps) {
  return (
    <div className="card-glass p-6 opacity-0 animate-slide-up" style={{ animationDelay: "740ms" }}>
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-foreground">SEO Positions</h3>
        <p className="text-sm text-muted-foreground">Top requetes et position moyenne.</p>
      </div>

      {loading ? (
        <p className="text-sm text-muted-foreground">Chargement...</p>
      ) : queries.length === 0 ? (
        <p className="text-sm text-muted-foreground">Aucune donnee GSC sur la periode.</p>
      ) : (
        <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
          {queries.slice(0, 10).map((item) => (
            <div key={item.query} className="rounded-lg border border-border/60 p-3">
              <div className="text-sm text-foreground truncate">{item.query}</div>
              <div className="text-xs text-muted-foreground mt-1">
                Position: {item.position.toFixed(1)} • CTR: {item.ctr.toFixed(1)}% • Clics: {item.clicks}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
