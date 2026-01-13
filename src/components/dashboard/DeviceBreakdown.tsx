import { Monitor, Smartphone, Tablet } from "lucide-react";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

interface Device {
  name: string;
  sessions: number;
  percentage: number;
}

interface DeviceBreakdownProps {
  data?: Device[];
  loading?: boolean;
}

const deviceIcons: Record<string, typeof Monitor> = {
  desktop: Monitor,
  mobile: Smartphone,
  tablet: Tablet,
};

const deviceColors: Record<string, string> = {
  desktop: "bg-primary",
  mobile: "bg-accent",
  tablet: "bg-success",
};

export function DeviceBreakdown({ data, loading }: DeviceBreakdownProps) {
  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('fr-FR', { notation: 'compact' }).format(num);
  };

  if (loading || !data) {
    return (
      <div className="card-glass p-6 opacity-0 animate-slide-up" style={{ animationDelay: "700ms" }}>
        <div className="mb-6">
          <Skeleton className="h-6 w-28 bg-secondary mb-2" />
          <Skeleton className="h-4 w-36 bg-secondary" />
        </div>
        <div className="space-y-4">
          {Array(3).fill(0).map((_, i) => (
            <div key={i} className="space-y-2">
              <Skeleton className="h-10 w-full bg-secondary" />
              <Skeleton className="h-2 w-full bg-secondary" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="card-glass p-6 opacity-0 animate-slide-up" style={{ animationDelay: "700ms" }}>
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-foreground">Appareils</h3>
        <p className="text-sm text-muted-foreground">Sessions par type d'appareil</p>
      </div>

      <div className="space-y-4">
        {data.length === 0 ? (
          <p className="py-8 text-center text-muted-foreground">Aucune donnee</p>
        ) : (
          data.map((device, index) => {
            const deviceKey = device.name.toLowerCase();
            const Icon = deviceIcons[deviceKey] || Monitor;
            const colorClass = deviceColors[deviceKey] || "bg-muted-foreground";

            return (
              <div key={device.name} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-secondary">
                      <Icon className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <span className="text-sm font-medium text-foreground capitalize">
                        {device.name}
                      </span>
                      <p className="text-xs text-muted-foreground">
                        {formatNumber(device.sessions)} sessions
                      </p>
                    </div>
                  </div>
                  <span className="font-mono text-lg font-semibold text-foreground">
                    {device.percentage}%
                  </span>
                </div>
                <div className="h-2 bg-secondary rounded-full overflow-hidden">
                  <div 
                    className={cn(
                      "h-full rounded-full transition-all duration-1000 ease-out",
                      colorClass
                    )}
                    style={{ 
                      width: `${device.percentage}%`,
                      transitionDelay: `${800 + index * 100}ms`
                    }}
                  />
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
