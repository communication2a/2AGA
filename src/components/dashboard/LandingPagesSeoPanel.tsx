interface TopPage {
  path: string;
  title: string;
  views: number;
  unique: number;
}

interface LandingPagesSeoPanelProps {
  pages?: TopPage[];
  totalClicks?: number;
  totalImpressions?: number;
}

export function LandingPagesSeoPanel({ pages = [], totalClicks = 0, totalImpressions = 0 }: LandingPagesSeoPanelProps) {
  const top = pages.slice(0, 6);

  return (
    <div className="card-glass p-6">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-foreground">Landing Pages SEO</h3>
        <p className="text-sm text-muted-foreground">Pages de destination + contexte organique.</p>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="rounded-lg border border-border/60 p-3">
          <div className="text-xs text-muted-foreground">Clics organiques (GSC)</div>
          <div className="text-lg font-semibold text-foreground">{formatNum(totalClicks)}</div>
        </div>
        <div className="rounded-lg border border-border/60 p-3">
          <div className="text-xs text-muted-foreground">Impressions (GSC)</div>
          <div className="text-lg font-semibold text-foreground">{formatNum(totalImpressions)}</div>
        </div>
      </div>

      <div className="space-y-2">
        {top.length === 0 ? (
          <p className="text-sm text-muted-foreground">Aucune page disponible.</p>
        ) : (
          top.map((page) => (
            <div key={page.path} className="rounded-lg border border-border/60 p-3">
              <div className="text-sm text-foreground truncate">{page.title || page.path}</div>
              <div className="text-xs text-muted-foreground mt-1">Path: {page.path}</div>
              <div className="text-xs text-muted-foreground">{formatNum(page.views)} vues • {formatNum(page.unique)} uniques</div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function formatNum(value: number) {
  return new Intl.NumberFormat("fr-FR").format(value || 0);
}
