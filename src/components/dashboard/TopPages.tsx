import { ExternalLink } from "lucide-react";

const pages = [
  { path: "/", title: "Homepage", views: 12847, unique: 8234 },
  { path: "/products", title: "Products", views: 8432, unique: 5621 },
  { path: "/blog/seo-tips", title: "SEO Tips Article", views: 6218, unique: 4892 },
  { path: "/pricing", title: "Pricing", views: 5104, unique: 3847 },
  { path: "/contact", title: "Contact Us", views: 3892, unique: 2918 },
];

export function TopPages() {
  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('en-US', { notation: 'compact' }).format(num);
  };

  return (
    <div className="card-glass p-6 opacity-0 animate-slide-up" style={{ animationDelay: "600ms" }}>
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-foreground">Top Pages</h3>
        <p className="text-sm text-muted-foreground">Most visited pages this week</p>
      </div>

      <div className="space-y-1">
        <div className="grid grid-cols-12 gap-4 pb-3 border-b border-border text-xs font-medium text-muted-foreground uppercase tracking-wider">
          <div className="col-span-6">Page</div>
          <div className="col-span-3 text-right">Views</div>
          <div className="col-span-3 text-right">Unique</div>
        </div>

        {pages.map((page, index) => (
          <div 
            key={page.path}
            className="grid grid-cols-12 gap-4 py-3 hover:bg-secondary/30 rounded-lg transition-colors group cursor-pointer"
          >
            <div className="col-span-6 flex items-center gap-2">
              <span className="text-sm font-medium text-foreground group-hover:text-primary transition-colors">
                {page.title}
              </span>
              <ExternalLink className="h-3 w-3 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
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
        ))}
      </div>
    </div>
  );
}
