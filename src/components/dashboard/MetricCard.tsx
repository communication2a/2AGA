import { cn } from "@/lib/utils";
import { Progress } from "@/components/ui/progress";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

interface MetricCardProps {
  title: string;
  value: string;
  change: number;
  icon: React.ReactNode;
  className?: string;
  delay?: number;
  comparisonLabel?: string;
  goal?: number;
  rawValue?: number;
}

export function MetricCard({
  title,
  value,
  change,
  icon,
  className,
  delay = 0,
  comparisonLabel = "vs periode precedente",
  goal,
  rawValue,
}: MetricCardProps) {
  const getTrendIcon = () => {
    if (change > 0) return <TrendingUp className="h-4 w-4" />;
    if (change < 0) return <TrendingDown className="h-4 w-4" />;
    return <Minus className="h-4 w-4" />;
  };

  const getTrendColor = () => {
    if (change > 0) return "text-success";
    if (change < 0) return "text-destructive";
    return "text-muted-foreground";
  };

  return (
    <div 
      className={cn(
        "card-glass p-6 opacity-0 animate-slide-up",
        className
      )}
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex items-start justify-between">
        <div className="space-y-2">
          <p className="text-sm text-muted-foreground font-medium">{title}</p>
          <p className="metric-value text-foreground">{value}</p>
          <div className={cn("flex items-center gap-1 text-sm font-medium", getTrendColor())}>
            {getTrendIcon()}
            <span>{Math.abs(change)}%</span>
            <span className="text-muted-foreground font-normal">{comparisonLabel}</span>
          </div>
          {goal !== undefined && rawValue !== undefined && goal > 0 ? (
            <div className="mt-3 space-y-2">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Objectif</span>
                <span>{goal}</span>
              </div>
              <Progress value={Math.min((rawValue / goal) * 100, 100)} />
            </div>
          ) : null}
        </div>
        <div className="p-3 rounded-lg bg-primary/10 text-primary">
          {icon}
        </div>
      </div>
    </div>
  );
}
