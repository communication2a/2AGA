import { useState } from "react";
import { Users, Eye, Clock, MousePointerClick } from "lucide-react";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { MetricCard } from "@/components/dashboard/MetricCard";
import { VisitorsChart } from "@/components/dashboard/VisitorsChart";
import { TrafficSources } from "@/components/dashboard/TrafficSources";
import { TopPages } from "@/components/dashboard/TopPages";
import { DeviceBreakdown } from "@/components/dashboard/DeviceBreakdown";

const Index = () => {
  const [selectedSite, setSelectedSite] = useState("1");
  const [dateRange, setDateRange] = useState("7d");

  const metrics = [
    {
      title: "Total Visitors",
      value: "42,847",
      change: 12.5,
      icon: <Users className="h-5 w-5" />,
    },
    {
      title: "Page Views",
      value: "128,493",
      change: 8.2,
      icon: <Eye className="h-5 w-5" />,
    },
    {
      title: "Avg. Session",
      value: "4m 32s",
      change: -2.4,
      icon: <Clock className="h-5 w-5" />,
    },
    {
      title: "Bounce Rate",
      value: "34.2%",
      change: -5.8,
      icon: <MousePointerClick className="h-5 w-5" />,
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Background effects */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div 
          className="absolute top-0 left-1/4 w-[600px] h-[600px] opacity-30"
          style={{ background: "var(--gradient-glow)" }}
        />
        <div 
          className="absolute bottom-0 right-1/4 w-[400px] h-[400px] opacity-20"
          style={{ 
            background: "radial-gradient(ellipse at center, hsl(262 83% 58% / 0.15) 0%, transparent 70%)" 
          }}
        />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <DashboardHeader
          selectedSite={selectedSite}
          onSiteChange={setSelectedSite}
          dateRange={dateRange}
          onDateRangeChange={setDateRange}
        />

        {/* Metrics Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
          {metrics.map((metric, index) => (
            <MetricCard
              key={metric.title}
              {...metric}
              delay={100 + index * 100}
            />
          ))}
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-6">
          <div className="lg:col-span-2">
            <VisitorsChart />
          </div>
          <TrafficSources />
        </div>

        {/* Bottom Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-6">
          <TopPages />
          <DeviceBreakdown />
        </div>

        {/* Footer */}
        <footer className="mt-12 pt-8 border-t border-border text-center text-sm text-muted-foreground opacity-0 animate-fade-in" style={{ animationDelay: "800ms" }}>
          <p>
            Connect your Google Analytics API to see real data •{" "}
            <button className="text-primary hover:underline">
              Configure API Access
            </button>
          </p>
        </footer>
      </div>
    </div>
  );
};

export default Index;
