import { SiteSelector } from "./SiteSelector";
import { DateRangePicker } from "./DateRangePicker";
import { Button } from "@/components/ui/button";
import { RefreshCw, Loader2 } from "lucide-react";

interface Site {
  id: string;
  name: string;
  account?: string;
}

interface DashboardHeaderProps {
  selectedSite: string;
  onSiteChange: (site: string) => void;
  dateRange: string;
  onDateRangeChange: (range: string) => void;
  sites?: Site[];
  loading?: boolean;
}

export function DashboardHeader({ 
  selectedSite, 
  onSiteChange, 
  dateRange, 
  onDateRangeChange,
  sites = [],
  loading = false,
}: DashboardHeaderProps) {
  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between pb-8 border-b border-border">
      <div className="opacity-0 animate-fade-in">
        <h1 className="text-3xl font-bold text-foreground">
          Analytics <span className="gradient-text">Dashboard</span>
        </h1>
        <p className="text-muted-foreground mt-1">
          Мониторинг посещаемости ваших сайтов
        </p>
      </div>

      <div className="flex items-center gap-3 opacity-0 animate-fade-in" style={{ animationDelay: "100ms" }}>
        <SiteSelector 
          value={selectedSite} 
          onValueChange={onSiteChange}
          sites={sites}
          loading={loading && sites.length === 0}
        />
        <DateRangePicker value={dateRange} onValueChange={onDateRangeChange} />
        <Button 
          size="icon" 
          variant="outline" 
          className="bg-secondary border-border"
          disabled={loading}
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <RefreshCw className="h-4 w-4" />
          )}
        </Button>
      </div>
    </header>
  );
}
