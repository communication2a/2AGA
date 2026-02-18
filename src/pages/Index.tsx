import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Users, Eye, Clock, MousePointerClick, LogOut, Activity } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useGoogleAnalytics } from "@/hooks/useGoogleAnalytics";
import { useSearchConsole } from "@/hooks/useSearchConsole";
import { useInstagramInsights } from "@/hooks/useInstagramInsights";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { MetricCard } from "@/components/dashboard/MetricCard";
import { VisitorsChart } from "@/components/dashboard/VisitorsChart";
import { TrafficSources } from "@/components/dashboard/TrafficSources";
import { TopPages } from "@/components/dashboard/TopPages";
import { DeviceBreakdown } from "@/components/dashboard/DeviceBreakdown";
import { SearchConsolePanel } from "@/components/dashboard/SearchConsolePanel";
import { InstagramPanel } from "@/components/dashboard/InstagramPanel";
import { CampaignsPanel } from "@/components/dashboard/CampaignsPanel";
import { CountriesPanel } from "@/components/dashboard/CountriesPanel";
import { EventsPanel } from "@/components/dashboard/EventsPanel";
import { SeoDiaryPanel } from "@/components/dashboard/SeoDiaryPanel";
import { AdminConsolePanel } from "@/components/dashboard/AdminConsolePanel";
import { ClarityPanel } from "@/components/dashboard/ClarityPanel";
import { UtmPerformancePanel } from "@/components/dashboard/UtmPerformancePanel";
import { AlertsPanel } from "@/components/dashboard/AlertsPanel";
import { SeoPositionsPanel } from "@/components/dashboard/SeoPositionsPanel";
import { TechnicalSeoPanel } from "@/components/dashboard/TechnicalSeoPanel";
import { SeoInsightsPanel } from "@/components/dashboard/SeoInsightsPanel";
import { ConversionsPanel } from "@/components/dashboard/ConversionsPanel";
import { FunnelPanel } from "@/components/dashboard/FunnelPanel";
import { AnomaliesPanel } from "@/components/dashboard/AnomaliesPanel";
import { ContentWinnersPanel } from "@/components/dashboard/ContentWinnersPanel";
import { LandingPagesSeoPanel } from "@/components/dashboard/LandingPagesSeoPanel";
import { AttributionLitePanel } from "@/components/dashboard/AttributionLitePanel";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useSeoDiary } from "@/hooks/useSeoDiary";
import { useKpiGoals } from "@/hooks/useKpiGoals";
import { useSiteMembers } from "@/hooks/useSiteMembers";
import { useSiteIntegrations } from "@/hooks/useSiteIntegrations";
import { useAlertSettings } from "@/hooks/useAlertSettings";
import { useMarketingSpend } from "@/hooks/useMarketingSpend";
import { useTechnicalSeo } from "@/hooks/useTechnicalSeo";
import { useClarityInsights } from "@/hooks/useClarityInsights";
import { exportDashboardCsvPack, exportDashboardReport, exportDashboardXlsx } from "@/lib/exportDashboard";

const Index = () => {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const { loading: analyticsLoading, accounts, data, fetchAccounts, fetchAnalyticsData } = useGoogleAnalytics();
  const { loading: searchLoading, sites: searchSites, data: searchData, fetchSites, fetchSearchAnalytics } = useSearchConsole();
  const { loading: instagramLoading, summary: instagramSummary, fetchSummary: fetchInstagramSummary } = useInstagramInsights();
  const { loading: integrationsLoading, integration, fetchIntegration, saveClarity, autoDetectClarity } = useSiteIntegrations();
  const { loading: clarityLoading, summary: claritySummary, fetchInsights: fetchClarityInsights } = useClarityInsights();
  const { loading: alertSettingsLoading, settings: alertSettings, fetchSettings, saveSettings } = useAlertSettings();
  const { loading: spendLoading, items: spendItems, fetchSpend, addSpend } = useMarketingSpend();
  const { loading: technicalLoading, latest: latestTechnicalCheck, fetchLatest: fetchLatestTechnicalCheck, runCheck } = useTechnicalSeo();
  const {
    loading: seoLoading,
    entries: seoEntries,
    fetchEntries,
    addEntry,
    updateEntry,
    deleteEntry,
  } = useSeoDiary();
  const { loading: goalsLoading, goals, fetchGoals, upsertGoal, removeGoal } = useKpiGoals();
  const {
    loading: membersLoading,
    members,
    fetchMembers,
    ensureOwner,
    addMember,
    updateMemberRole,
    removeMember,
  } = useSiteMembers();
  
  const [selectedSite, setSelectedSite] = useState("");
  const [selectedSearchSite, setSelectedSearchSite] = useState("");
  const [searchSiteMap, setSearchSiteMap] = useState<Record<string, string>>(() => {
    try {
      const raw = localStorage.getItem("searchSiteMap.v1");
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return typeof parsed === "object" && parsed ? parsed : {};
    } catch {
      return {};
    }
  });
  const [dateRange, setDateRange] = useState("7d");
  const [clarityDays, setClarityDays] = useState(3);
  const [showComparison, setShowComparison] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");
  const [initialized, setInitialized] = useState(false);
  const [searchInitialized, setSearchInitialized] = useState(false);
  const adminSectionRef = useRef<HTMLDivElement | null>(null);

  // Note: OAuth tokens are now handled by useAuth hook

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

  useEffect(() => {
    const initializeSearchConsole = async () => {
      if (user && !searchInitialized) {
        await new Promise(resolve => setTimeout(resolve, 500));
        setSearchInitialized(true);
        await fetchSites();
      }
    };

    initializeSearchConsole();
  }, [user, searchInitialized, fetchSites]);

  // Fetch data when site changes
  useEffect(() => {
    if (selectedSite) {
      const dates = getDateRangeIso(dateRange);
      fetchAnalyticsData(selectedSite, dates.start, dates.end, dates.compareStart, dates.compareEnd);
    }
  }, [selectedSite, dateRange, fetchAnalyticsData]);

  useEffect(() => {
    if (selectedSite) {
      const loadAccess = async () => {
        await ensureOwner(selectedSite);
        await fetchMembers(selectedSite);
        await fetchGoals(selectedSite);
        await fetchIntegration(selectedSite);
        await fetchSettings(selectedSite);
        await fetchLatestTechnicalCheck(selectedSite);
      };
      loadAccess();
    }
  }, [selectedSite, fetchGoals, ensureOwner, fetchMembers, fetchIntegration, fetchSettings, fetchLatestTechnicalCheck]);

  useEffect(() => {
    if (selectedSearchSite) {
      const dates = getDateRangeIso(dateRange);
      fetchSearchAnalytics(selectedSearchSite, dates.start, dates.end);
    }
  }, [selectedSearchSite, dateRange, fetchSearchAnalytics]);

  useEffect(() => {
    if (!selectedSite || !searchSites.length) {
      return;
    }

    const mappedSite = searchSiteMap[selectedSite];
    if (mappedSite && searchSites.some((site) => site.siteUrl === mappedSite)) {
      if (mappedSite !== selectedSearchSite) {
        setSelectedSearchSite(mappedSite);
      }
      return;
    }

    const property = accounts
      .flatMap((acc) => acc.propertySummaries || [])
      .find((prop) => prop.property.split("/").pop() === selectedSite);

    const preferredHost = normalizeHost(property?.displayName || "");
    const matched =
      searchSites.find((site) => normalizeHost(site.siteUrl) === preferredHost) ||
      searchSites.find((site) => normalizeHost(site.siteUrl).includes(preferredHost)) ||
      searchSites[0];

    if (matched && matched.siteUrl !== selectedSearchSite) {
      setSelectedSearchSite(matched.siteUrl);
      setSearchSiteMap((prev) => {
        const next = { ...prev, [selectedSite]: matched.siteUrl };
        localStorage.setItem("searchSiteMap.v1", JSON.stringify(next));
        return next;
      });
    }
  }, [selectedSite, selectedSearchSite, searchSites, accounts, searchSiteMap]);

  useEffect(() => {
    if (selectedSite) {
      const dates = getDateRangeIso(dateRange);
      fetchEntries(selectedSite, dates.start, dates.end);
    }
  }, [selectedSite, dateRange, fetchEntries]);

  useEffect(() => {
    if (selectedSite) {
      const dates = getDateRangeIso(dateRange);
      fetchSpend(selectedSite, dates.start, dates.end);
    }
  }, [selectedSite, dateRange, fetchSpend]);

  useEffect(() => {
    if (selectedSite) {
      const dates = getDateRangeIso(dateRange);
      fetchInstagramSummary(dates.start, dates.end, selectedSite);
    }
  }, [selectedSite, dateRange, fetchInstagramSummary]);

  const handleSignOut = async () => {
    await signOut();
    navigate("/auth");
  };

  const handleExportCsv = () => {
    if (!selectedSite) return;
    const siteName = sites.find((site) => site.id === selectedSite)?.name || selectedSite;
    const generatedAt = new Date().toISOString();
    exportDashboardCsvPack({
      siteName,
      propertyId: selectedSite,
      dateRange,
      generatedAt,
      analytics: data,
      searchData,
      seoEntries,
      clarity: claritySummary,
    });
  };

  const handleExportReport = () => {
    if (!selectedSite) return;
    const siteName = sites.find((site) => site.id === selectedSite)?.name || selectedSite;
    const generatedAt = new Date().toISOString();
    exportDashboardReport({
      siteName,
      propertyId: selectedSite,
      dateRange,
      generatedAt,
      analytics: data,
      searchData,
      seoEntries,
      clarity: claritySummary,
    });
  };

  const handleExportXlsx = async () => {
    if (!selectedSite) return;
    const siteName = sites.find((site) => site.id === selectedSite)?.name || selectedSite;
    const generatedAt = new Date().toISOString();
    await exportDashboardXlsx({
      siteName,
      propertyId: selectedSite,
      dateRange,
      generatedAt,
      analytics: data,
      searchData,
      seoEntries,
      clarity: claritySummary,
    });
  };

  const handleSiteChange = (siteId: string) => {
    setSelectedSite(siteId);
  };

  const handleSearchSiteChange = (siteUrl: string) => {
    setSelectedSearchSite(siteUrl);
    if (!selectedSite) return;
    setSearchSiteMap((prev) => {
      const next = { ...prev, [selectedSite]: siteUrl };
      localStorage.setItem("searchSiteMap.v1", JSON.stringify(next));
      return next;
    });
  };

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

  const compare = data?.compare;
  const goalsMap = goals?.reduce((map, goal) => {
    map[goal.metric_key] = goal.target_value;
    return map;
  }, {} as Record<string, number>);
  const ownerId = members?.find((member) => member.role === "owner")?.id || null;
  const spendByCampaign = (spendItems || []).reduce((map, item) => {
    const key = item.campaign || "Unassigned";
    map[key] = (map[key] || 0) + item.amount;
    return map;
  }, {} as Record<string, number>);

  const alerts = data
    ? buildAlerts({
        settings: alertSettings,
        trafficChange: percentChange(data.visitors, compare?.visitors),
        bounceChange: percentChange(data.bounceRate, compare?.bounceRate),
        ctrChange: searchData?.ctr ? percentChange(searchData.ctr, searchData.ctr * 1.05) : 0,
      })
    : [];
  const metrics = data ? [
    {
      title: "Visiteurs",
      value: formatNumber(data.visitors),
      change: percentChange(data.visitors, compare?.visitors),
      icon: <Users className="h-5 w-5" />,
      rawValue: data.visitors,
      goal: goalsMap?.visitors,
    },
    {
      title: "Sessions",
      value: formatNumber(data.sessions),
      change: percentChange(data.sessions, compare?.sessions),
      icon: <Activity className="h-5 w-5" />,
      rawValue: data.sessions,
      goal: goalsMap?.sessions,
    },
    {
      title: "Pages vues",
      value: formatNumber(data.pageViews),
      change: percentChange(data.pageViews, compare?.pageViews),
      icon: <Eye className="h-5 w-5" />,
      rawValue: data.pageViews,
      goal: goalsMap?.pageViews,
    },
    {
      title: "Duree moyenne",
      value: formatDuration(data.avgSessionDuration),
      change: percentChange(data.avgSessionDuration, compare?.avgSessionDuration),
      icon: <Clock className="h-5 w-5" />,
      rawValue: data.avgSessionDuration,
      goal: goalsMap?.avgSessionDuration,
    },
    {
      title: "Taux de rebond",
      value: `${data.bounceRate}%`,
      change: percentChange(data.bounceRate, compare?.bounceRate),
      icon: <MousePointerClick className="h-5 w-5" />,
      rawValue: data.bounceRate,
      goal: goalsMap?.bounceRate,
    },
  ] : null;

  const isAdmin = user?.email === "communication@2aorganisation.com";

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
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-6 opacity-0 animate-fade-in">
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
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" size="sm" onClick={handleExportCsv}>
              Export CSV
            </Button>
            <Button variant="outline" size="sm" onClick={handleExportReport}>
              Export Rapport
            </Button>
            <Button variant="outline" size="sm" onClick={handleExportXlsx}>
              Export XLSX
            </Button>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={handleSignOut}
              className="text-muted-foreground hover:text-foreground"
            >
              <LogOut className="h-4 w-4 mr-2" />
              Se deconnecter
            </Button>
          </div>
        </div>

        <DashboardHeader
          selectedSite={selectedSite}
          onSiteChange={handleSiteChange}
          dateRange={dateRange}
          onDateRangeChange={setDateRange}
          sites={sites}
          loading={analyticsLoading}
        />

        {isAdmin ? (
          <div className="mt-6 card-glass p-6 opacity-0 animate-slide-up" style={{ animationDelay: "300ms" }}>
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div>
                <h3 className="text-lg font-semibold text-foreground">Activer la statistique</h3>
                <p className="text-sm text-muted-foreground">
                  Connectez votre compte Google Analytics pour charger les donnees.
                </p>
              </div>
              <Button
                onClick={() => setActiveTab("admin")}
                className="min-w-[200px]"
              >
                Activer la statistique
              </Button>
            </div>
          </div>
        ) : null}

        <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-8">
          <TabsList className="w-full justify-start overflow-x-auto">
            <TabsTrigger value="overview">Vue d’ensemble</TabsTrigger>
            <TabsTrigger value="acquisition">Acquisition</TabsTrigger>
            <TabsTrigger value="seo">SEO</TabsTrigger>
            <TabsTrigger value="ux">UX</TabsTrigger>
            <TabsTrigger value="social">Social</TabsTrigger>
            {isAdmin ? <TabsTrigger value="admin">Admin</TabsTrigger> : null}
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mt-2">
              {analyticsLoading || !metrics ? (
                Array(5).fill(0).map((_, i) => (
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

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="lg:col-span-2">
                <VisitorsChart
                  data={data?.dailyData}
                  loading={analyticsLoading}
                  dateRange={dateRange}
                  compareData={data?.compareDailyData}
                  showComparison={showComparison}
                  onToggleComparison={setShowComparison}
                  events={seoEntries?.map((entry) => ({ date: entry.entry_date, title: entry.title }))}
                />
              </div>
              <TrafficSources data={data?.trafficSources} loading={analyticsLoading} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <TopPages data={data?.topPages} loading={analyticsLoading} />
              <DeviceBreakdown data={data?.devices} loading={analyticsLoading} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <FunnelPanel
                sessions={data?.sessions}
                bounceRate={data?.bounceRate}
                events={data?.events}
              />
              <AnomaliesPanel dailyData={data?.dailyData} />
            </div>
          </TabsContent>

          <TabsContent value="acquisition" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <CampaignsPanel data={data?.campaigns} loading={analyticsLoading} />
              <CountriesPanel data={data?.countries} loading={analyticsLoading} />
              <EventsPanel data={data?.events} loading={analyticsLoading} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <UtmPerformancePanel
                campaigns={data?.campaigns}
                spendByCampaign={spendByCampaign}
                loading={analyticsLoading || spendLoading}
              />
              <AlertsPanel
                loading={alertSettingsLoading}
                settings={alertSettings}
                alerts={alerts}
                onSave={async (patch) => {
                  if (!selectedSite) return;
                  await saveSettings(selectedSite, patch);
                }}
              />
            </div>

            <ConversionsPanel
              sessions={data?.sessions}
              events={data?.events}
              spendItems={spendItems}
              loading={spendLoading}
              onAddSpend={async (input) => {
                if (!selectedSite) return;
                await addSpend({ ...input, property_id: selectedSite });
              }}
            />

            <AttributionLitePanel
              sources={data?.trafficSources}
              campaigns={data?.campaigns}
            />
          </TabsContent>

          <TabsContent value="seo" className="space-y-6">
            <SearchConsolePanel
              loading={searchLoading}
              sites={searchSites}
              selectedSite={selectedSearchSite}
              data={searchData}
            />

            <SeoInsightsPanel
              dailyData={data?.dailyData}
              queryPages={searchData?.queryPages}
              seoEntries={seoEntries}
            />

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <SeoPositionsPanel queries={searchData?.topQueries} loading={searchLoading} />
              <TechnicalSeoPanel
                loading={technicalLoading}
                latest={latestTechnicalCheck}
                selectedSiteUrl={selectedSearchSite}
                siteOptions={searchSites.map((site) => site.siteUrl)}
                onSiteChange={handleSearchSiteChange}
                onRun={async () => {
                  if (!selectedSite || !selectedSearchSite) return;
                  await runCheck(selectedSite, selectedSearchSite);
                }}
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <LandingPagesSeoPanel
                pages={data?.topPages}
                totalClicks={searchData?.clicks}
                totalImpressions={searchData?.impressions}
              />
              <ContentWinnersPanel
                topPages={data?.topPages}
                topQueries={searchData?.topQueries}
              />
            </div>

            <SeoDiaryPanel
              entries={seoEntries}
              loading={seoLoading}
              onAddEntry={async (entry) => {
                if (!selectedSite) {
                  return;
                }
                await addEntry({ ...entry, property_id: selectedSite });
              }}
              onUpdateEntry={async (id, entry) => {
                await updateEntry(id, entry);
              }}
              onDeleteEntry={async (id) => {
                await deleteEntry(id);
              }}
            />
          </TabsContent>

          <TabsContent value="ux" className="space-y-6">
            <ClarityPanel
              loading={integrationsLoading || clarityLoading}
              integration={integration}
              siteUrl={selectedSearchSite}
              summary={claritySummary}
              onSave={async (projectId, tokenKey, enabled) => {
                if (!selectedSite) return;
                await saveClarity(selectedSite, projectId, tokenKey, enabled);
              }}
              onAutoDetect={async () => {
                if (!selectedSite || !selectedSearchSite) return;
                await autoDetectClarity(selectedSite, selectedSearchSite);
              }}
              selectedDays={clarityDays}
              onDaysChange={setClarityDays}
              onRefreshInsights={async (tokenKey?: string, days?: number) => {
                if (!selectedSite) return;
                await fetchClarityInsights(selectedSite, days || clarityDays, tokenKey);
              }}
            />
          </TabsContent>

          <TabsContent value="social" className="space-y-6">
            <InstagramPanel loading={instagramLoading} summary={instagramSummary} />
          </TabsContent>

          {isAdmin ? (
            <TabsContent value="admin" className="space-y-6">
              <div ref={adminSectionRef}>
                <AdminConsolePanel
                  goals={goals}
                  goalsLoading={goalsLoading}
                  onSaveGoal={async (metricKey, value) => {
                    if (!selectedSite) {
                      return;
                    }
                    await upsertGoal({ property_id: selectedSite, metric_key: metricKey, target_value: value });
                  }}
                  onDeleteGoal={async (id) => {
                    await removeGoal(id);
                  }}
                  members={members}
                  membersLoading={membersLoading}
                  ownerId={ownerId}
                  onAddMember={async (input) => {
                    if (!selectedSite) {
                      return;
                    }
                    await addMember({ ...input, property_id: selectedSite });
                  }}
                  onUpdateRole={async (id, role) => {
                    await updateMemberRole(id, role);
                  }}
                  onRemoveMember={async (id) => {
                    await removeMember(id);
                  }}
                />
              </div>
            </TabsContent>
          ) : null}
        </Tabs>

        {/* Footer */}
        <footer className="mt-12 pt-8 border-t border-border text-center text-sm text-muted-foreground opacity-0 animate-fade-in" style={{ animationDelay: "800ms" }}>
          <p>Donnees de Google Analytics 4 • Mis a jour a l'instant</p>
        </footer>
      </div>
    </div>
  );
};

function formatNumber(num: number): string {
  return new Intl.NumberFormat("fr-FR", { notation: "compact" }).format(num);
}

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins} min ${secs} s`;
}

function normalizeHost(input: string): string {
  if (!input) return "";
  const value = input.trim().toLowerCase();
  const withProtocol = /^https?:\/\//.test(value) ? value : `https://${value}`;
  try {
    const hostname = new URL(withProtocol).hostname;
    return hostname.replace(/^www\./, "");
  } catch {
    return value.replace(/^www\./, "");
  }
}

function getDateRangeIso(range: string): {
  start: string;
  end: string;
  compareStart: string;
  compareEnd: string;
} {
  const end = new Date();
  const start = new Date(end);
  const daysMap: Record<string, number> = {
    today: 0,
    "7d": 6,
    "30d": 29,
    "90d": 89,
    year: 364,
  };
  const days = daysMap[range] ?? 6;
  start.setDate(end.getDate() - days);

  const compareEnd = new Date(start);
  compareEnd.setDate(compareEnd.getDate() - 1);
  const compareStart = new Date(compareEnd);
  compareStart.setDate(compareStart.getDate() - days);

  return {
    start: formatIsoDate(start),
    end: formatIsoDate(end),
    compareStart: formatIsoDate(compareStart),
    compareEnd: formatIsoDate(compareEnd),
  };
}

function formatIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function percentChange(current: number, previous?: number): number {
  if (!previous || previous === 0) {
    return 0;
  }
  return Math.round(((current - previous) / previous) * 100);
}

export default Index;

function buildAlerts({
  settings,
  trafficChange,
  bounceChange,
  ctrChange,
}: {
  settings: { enabled: boolean; traffic_drop_threshold: number; bounce_rate_increase_threshold: number; ctr_drop_threshold: number };
  trafficChange: number;
  bounceChange: number;
  ctrChange: number;
}) {
  if (!settings.enabled) return [];

  const alerts: Array<{ level: "critical" | "warning"; title: string; detail: string }> = [];

  if (trafficChange <= -Math.abs(settings.traffic_drop_threshold)) {
    alerts.push({
      level: "critical",
      title: "Baisse du trafic",
      detail: `Trafic en baisse de ${Math.abs(trafficChange)}% (seuil ${settings.traffic_drop_threshold}%).`,
    });
  }

  if (bounceChange >= Math.abs(settings.bounce_rate_increase_threshold)) {
    alerts.push({
      level: "warning",
      title: "Hausse du taux de rebond",
      detail: `Taux de rebond en hausse de ${bounceChange}% (seuil ${settings.bounce_rate_increase_threshold}%).`,
    });
  }

  if (ctrChange <= -Math.abs(settings.ctr_drop_threshold)) {
    alerts.push({
      level: "warning",
      title: "Baisse du CTR",
      detail: `CTR en baisse de ${Math.abs(ctrChange)}% (seuil ${settings.ctr_drop_threshold}%).`,
    });
  }

  return alerts;
}
