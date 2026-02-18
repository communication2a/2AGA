interface EventItem {
  name: string;
  count: number;
}

interface FunnelPanelProps {
  sessions?: number;
  bounceRate?: number;
  events?: EventItem[];
}

export function FunnelPanel({ sessions = 0, bounceRate = 0, events = [] }: FunnelPanelProps) {
  const engagedSessions = Math.max(0, Math.round(sessions * (1 - bounceRate / 100)));
  const leads = events
    .filter((event) => /(lead|form|contact|call|signup|purchase|book)/i.test(event.name))
    .reduce((sum, event) => sum + event.count, 0);
  const conversionRate = sessions > 0 ? (leads / sessions) * 100 : 0;

  const steps = [
    { label: "Sessions", value: sessions },
    { label: "Sessions engagees", value: engagedSessions },
    { label: "Leads / Conversions", value: leads },
    { label: "Taux conv.", value: `${conversionRate.toFixed(1)}%` },
  ];

  return (
    <div className="card-glass p-6">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-foreground">Funnel</h3>
        <p className="text-sm text-muted-foreground">Parcours de conversion simplifie.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {steps.map((step) => (
          <div key={step.label} className="rounded-lg border border-border/60 p-3">
            <div className="text-xs text-muted-foreground">{step.label}</div>
            <div className="text-lg font-semibold text-foreground mt-1">{step.value}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
