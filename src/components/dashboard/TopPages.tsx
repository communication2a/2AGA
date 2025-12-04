import { ExternalLink } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

interface Page {
  path: string;
  title: string;
  views: number;
  unique: number;
}

interface TopPagesProps {
  data?: Page[];
  loading?: boolean;
}

export function TopPages({ data, loading }: TopPagesProps) {
  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('ru-RU', { notation: 'compact' }).format(num);
  };

  if (loading || !data) {
    return (
      <div className="card-glass p-6 opacity-0 animate-slide-up" style={{ animationDelay: "600ms" }}>
        <div className="mb-6">
          <Skeleton className="h-6 w-32 bg-secondary mb-2" />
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
    <div className="card-glass p-6 opacity-0 animate-slide-up" style={{ animationDelay: "600ms" }}>
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-foreground">Топ страницы</h3>
        <p className="text-sm text-muted-foreground">Самые посещаемые страницы</p>
      </div>

      <div className="space-y-1">
        <div className="grid grid-cols-12 gap-4 pb-3 border-b border-border text-xs font-medium text-muted-foreground uppercase tracking-wider">
          <div className="col-span-6">Страница</div>
          <div className="col-span-3 text-right">Просмотры</div>
          <div className="col-span-3 text-right">Уникальные</div>
        </div>

        {data.length === 0 ? (
          <p className="py-8 text-center text-muted-foreground">Нет данных</p>
        ) : (
          data.map((page) => (
            <div 
              key={page.path}
              className="grid grid-cols-12 gap-4 py-3 hover:bg-secondary/30 rounded-lg transition-colors group cursor-pointer"
            >
              <div className="col-span-6 flex items-center gap-2 min-w-0">
                <span className="text-sm font-medium text-foreground group-hover:text-primary transition-colors truncate">
                  {page.title || page.path}
                </span>
                <ExternalLink className="h-3 w-3 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" />
              </div>
              <div className="col-span-3 text-right">
                <span className="font-mono text-sm text-muted-foreground">
                  {formatNumber(page.views)}
                </span>
              </div>
              <div className="col-span-3 text-right">
                <span className="font-mono text-sm text-muted-foreground">
                  {formatNumber(page.unique)}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
