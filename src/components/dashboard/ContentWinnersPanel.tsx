interface TopPage {
  path: string;
  title: string;
  views: number;
  unique: number;
}

interface QueryItem {
  query: string;
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
}

interface ContentWinnersPanelProps {
  topPages?: TopPage[];
  topQueries?: QueryItem[];
}

export function ContentWinnersPanel({ topPages = [], topQueries = [] }: ContentWinnersPanelProps) {
  const winners = [...topPages].sort((a, b) => b.views - a.views).slice(0, 3);
  const losers = [...topQueries]
    .filter((item) => item.impressions > 50)
    .sort((a, b) => a.ctr - b.ctr)
    .slice(0, 3);

  return (
    <div className="card-glass p-6">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-foreground">Content Winners / Losers</h3>
        <p className="text-sm text-muted-foreground">Pages performantes et requetes a optimiser.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div>
          <div className="text-xs uppercase tracking-wider text-emerald-400 mb-2">Winners</div>
          <div className="space-y-2">
            {winners.length === 0 ? <div className="text-sm text-muted-foreground">Aucune page.</div> : winners.map((item) => (
              <div key={item.path} className="rounded-lg border border-border/60 p-3">
                <div className="text-sm text-foreground truncate">{item.title || item.path}</div>
                <div className="text-xs text-muted-foreground mt-1">{item.views} vues • {item.unique} uniques</div>
              </div>
            ))}
          </div>
        </div>

        <div>
          <div className="text-xs uppercase tracking-wider text-amber-400 mb-2">Losers</div>
          <div className="space-y-2">
            {losers.length === 0 ? <div className="text-sm text-muted-foreground">Aucune requete critique.</div> : losers.map((item) => (
              <div key={item.query} className="rounded-lg border border-border/60 p-3">
                <div className="text-sm text-foreground truncate">{item.query}</div>
                <div className="text-xs text-muted-foreground mt-1">CTR {item.ctr.toFixed(1)}% • {item.impressions} impr.</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
