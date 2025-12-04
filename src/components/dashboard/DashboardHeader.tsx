import { SiteSelector } from "./SiteSelector";
import { DateRangePicker } from "./DateRangePicker";
import { Button } from "@/components/ui/button";
import { RefreshCw, Settings } from "lucide-react";

interface DashboardHeaderProps {
  selectedSite: string;
  onSiteChange: (site: string) => void;
  dateRange: string;
  onDateRangeChange: (range: string) => void;
}

export function DashboardHeader({ 
  selectedSite, 
  onSiteChange, 
  dateRange, 
  onDateRangeChange 
}: DashboardHeaderProps) {
  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between pb-8 border-b border-border">
      <div className="opacity-0 animate-fade-in">
        <h1 className="text-3xl font-bold text-foreground">
          Analytics <span className="gradient-text">Dashboard</span>
        </h1>
        <p className="text-muted-foreground mt-1">
          Monitor your website performance in real-time
        </p>
      </div>

      <div className="flex items-center gap-3 opacity-0 animate-fade-in" style={{ animationDelay: "100ms" }}>
        <SiteSelector value={selectedSite} onValueChange={onSiteChange} />
        <DateRangePicker value={dateRange} onValueChange={onDateRangeChange} />
        <Button size="icon" variant="outline" className="bg-secondary border-border">
          <RefreshCw className="h-4 w-4" />
        </Button>
        <Button size="icon" variant="outline" className="bg-secondary border-border">
          <Settings className="h-4 w-4" />
        </Button>
      </div>
    </header>
  );
}
