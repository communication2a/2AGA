import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Users, Eye, Clock, MousePointerClick, LogOut } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useGoogleAnalytics } from "@/hooks/useGoogleAnalytics";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { MetricCard } from "@/components/dashboard/MetricCard";
import { VisitorsChart } from "@/components/dashboard/VisitorsChart";
import { TrafficSources } from "@/components/dashboard/TrafficSources";
import { TopPages } from "@/components/dashboard/TopPages";
import { DeviceBreakdown } from "@/components/dashboard/DeviceBreakdown";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const Index = () => {
  const navigate = useNavigate();
  const { user, loading: authLoading, signOut } = useAuth();
  const { loading: analyticsLoading, accounts, data, fetchAccounts, fetchAnalyticsData } = useGoogleAnalytics();
  
  const [selectedSite, setSelectedSite] = useState("");
  const [dateRange, setDateRange] = useState("7d");
  const [initialized, setInitialized] = useState(false);
  const [tokensSaved, setTokensSaved] = useState(false);

  // Handle OAuth callback - extract and save tokens from URL hash
  useEffect(() => {
    const handleOAuthTokens = async () => {
      const hashParams = new URLSearchParams(window.location.hash.substring(1));
      const providerToken = hashParams.get("provider_token");
      const providerRefreshToken = hashParams.get("provider_refresh_token");
      
      if (providerToken && user && !tokensSaved) {
        console.log("Provider tokens found in URL hash, saving...");
        setTokensSaved(true);
        
        const expiresAt = new Date(Date.now() + 3600 * 1000).toISOString();
        
        const { error } = await supabase
          .from("profiles")
          .update({
            google_access_token: providerToken,
            google_refresh_token: providerRefreshToken,
            google_token_expires_at: expiresAt,
          })
          .eq("user_id", user.id);

        if (error) {
          console.error("Error saving tokens:", error);
          toast.error("Ошибка сохранения токенов Google");
        } else {
          console.log("Tokens saved successfully!");
          toast.success("Подключено к Google Analytics");
          // Clear hash from URL
          window.history.replaceState(null, "", window.location.pathname);
        }
      }
    };

    if (user) {
      handleOAuthTokens();
    }
  }, [user, tokensSaved]);

  // Redirect to auth if not logged in
  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/auth");
    }
  }, [user, authLoading, navigate]);

  // Fetch accounts on mount (after tokens are saved)
  useEffect(() => {
    const initializeAnalytics = async () => {
      if (user && !initialized) {
        // Small delay to ensure tokens are saved
        await new Promise(resolve => setTimeout(resolve, 500));
        
        setInitialized(true);
        const accs = await fetchAccounts();
        if (accs.length > 0 && accs[0].propertySummaries?.length) {
          const firstProperty = accs[0].propertySummaries[0].property;
          const propertyId = firstProperty.split("/").pop();
          setSelectedSite(propertyId || "");
        }
      }
    };
    
    initializeAnalytics();
  }, [user, initialized, fetchAccounts]);

  // Fetch data when site changes
  useEffect(() => {
    if (selectedSite) {
      const dates = getDateRange(dateRange);
      fetchAnalyticsData(selectedSite, dates.start, dates.end);
    }
  }, [selectedSite, dateRange, fetchAnalyticsData]);

  const handleSignOut = async () => {
    await signOut();
    navigate("/auth");
  };

  const handleSiteChange = (siteId: string) => {
    setSelectedSite(siteId);
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse text-primary">Загрузка...</div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  // Transform accounts for site selector
  const sites = accounts.flatMap(acc => 
    acc.propertySummaries?.map(prop => ({
      id: prop.property.split("/").pop() || "",
      name: prop.displayName,
      account: acc.displayName,
    })) || []
  );

  const metrics = data ? [
    {
      title: "Посетители",
      value: formatNumber(data.visitors),
      change: 0, // Would need comparison data
      icon: <Users className="h-5 w-5" />,
    },
    {
      title: "Просмотры",
      value: formatNumber(data.pageViews),
      change: 0,
      icon: <Eye className="h-5 w-5" />,
    },
    {
      title: "Средняя сессия",
      value: formatDuration(data.avgSessionDuration),
      change: 0,
      icon: <Clock className="h-5 w-5" />,
    },
    {
      title: "Отказы",
      value: `${data.bounceRate}%`,
      change: 0,
      icon: <MousePointerClick className="h-5 w-5" />,
    },
  ] : null;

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
        {/* User info bar */}
        <div className="flex items-center justify-between mb-6 opacity-0 animate-fade-in">
          <div className="flex items-center gap-3">
            {user.user_metadata?.avatar_url && (
              <img 
                src={user.user_metadata.avatar_url} 
                alt="Avatar" 
                className="w-8 h-8 rounded-full"
              />
            )}
            <span className="text-sm text-muted-foreground">
              {user.email}
            </span>
          </div>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={handleSignOut}
            className="text-muted-foreground hover:text-foreground"
          >
            <LogOut className="h-4 w-4 mr-2" />
            Выйти
          </Button>
        </div>

        <DashboardHeader
          selectedSite={selectedSite}
          onSiteChange={handleSiteChange}
          dateRange={dateRange}
          onDateRangeChange={setDateRange}
          sites={sites}
          loading={analyticsLoading}
        />

        {/* Metrics Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
          {analyticsLoading || !metrics ? (
            Array(4).fill(0).map((_, i) => (
              <Skeleton key={i} className="h-32 rounded-xl bg-secondary" />
            ))
          ) : (
            metrics.map((metric, index) => (
              <MetricCard
                key={metric.title}
                {...metric}
                delay={100 + index * 100}
              />
            ))
          )}
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-6">
          <div className="lg:col-span-2">
            <VisitorsChart data={data?.dailyData} loading={analyticsLoading} />
          </div>
          <TrafficSources data={data?.trafficSources} loading={analyticsLoading} />
        </div>

        {/* Bottom Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-6">
          <TopPages data={data?.topPages} loading={analyticsLoading} />
          <DeviceBreakdown data={data?.devices} loading={analyticsLoading} />
        </div>

        {/* Footer */}
        <footer className="mt-12 pt-8 border-t border-border text-center text-sm text-muted-foreground opacity-0 animate-fade-in" style={{ animationDelay: "800ms" }}>
          <p>Данные из Google Analytics 4 • Обновлено только что</p>
        </footer>
      </div>
    </div>
  );
};

function formatNumber(num: number): string {
  return new Intl.NumberFormat("ru-RU", { notation: "compact" }).format(num);
}

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}м ${secs}с`;
}

function getDateRange(range: string): { start: string; end: string } {
  switch (range) {
    case "today":
      return { start: "today", end: "today" };
    case "7d":
      return { start: "7daysAgo", end: "today" };
    case "30d":
      return { start: "30daysAgo", end: "today" };
    case "90d":
      return { start: "90daysAgo", end: "today" };
    case "year":
      return { start: "365daysAgo", end: "today" };
    default:
      return { start: "7daysAgo", end: "today" };
  }
}

export default Index;
