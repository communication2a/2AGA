import { Monitor, Smartphone, Tablet } from "lucide-react";
import { cn } from "@/lib/utils";

const devices = [
  { name: "Desktop", icon: Monitor, percentage: 58, sessions: 24892 },
  { name: "Mobile", icon: Smartphone, percentage: 35, sessions: 15021 },
  { name: "Tablet", icon: Tablet, percentage: 7, sessions: 3004 },
];

export function DeviceBreakdown() {
  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('en-US', { notation: 'compact' }).format(num);
  };

  return (
    <div className="card-glass p-6 opacity-0 animate-slide-up" style={{ animationDelay: "700ms" }}>
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-foreground">Devices</h3>
        <p className="text-sm text-muted-foreground">Sessions by device type</p>
      </div>

      <div className="space-y-4">
        {devices.map((device, index) => (
          <div key={device.name} className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-secondary">
                  <device.icon className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <span className="text-sm font-medium text-foreground">{device.name}</span>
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
                  index === 0 && "bg-primary",
                  index === 1 && "bg-accent",
                  index === 2 && "bg-success"
                )}
                style={{ 
                  width: `${device.percentage}%`,
                  transitionDelay: `${800 + index * 100}ms`
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
