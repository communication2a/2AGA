import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { MarketingSpend } from "@/hooks/useMarketingSpend";

interface EventItem {
  name: string;
  count: number;
}

interface ConversionsPanelProps {
  sessions?: number;
  events?: EventItem[];
  spendItems?: MarketingSpend[];
  onAddSpend: (input: { spend_date: string; channel: string; campaign?: string | null; amount: number; currency: string }) => Promise<void>;
  loading?: boolean;
}

export function ConversionsPanel({ sessions = 0, events = [], spendItems = [], onAddSpend, loading }: ConversionsPanelProps) {
  const [spendDate, setSpendDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [channel, setChannel] = useState("Paid Search");
  const [campaign, setCampaign] = useState("");
  const [amount, setAmount] = useState("");

  const leadEvents = useMemo(
    () => events.filter((event) => /(lead|form|contact|call|signup|purchase)/i.test(event.name)),
    [events]
  );
  const leads = leadEvents.reduce((sum, item) => sum + item.count, 0);
  const totalSpend = spendItems.reduce((sum, item) => sum + item.amount, 0);
  const conversionRate = sessions > 0 ? (leads / sessions) * 100 : 0;
  const cpl = leads > 0 ? totalSpend / leads : 0;

  return (
    <div className="card-glass p-6 opacity-0 animate-slide-up" style={{ animationDelay: "780ms" }}>
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-foreground">Conversion Dashboard</h3>
        <p className="text-sm text-muted-foreground">Leads, conversion rate, depenses et CPL.</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
        <Metric label="Leads" value={String(leads)} />
        <Metric label="Sessions" value={String(sessions)} />
        <Metric label="Conv. rate" value={`${conversionRate.toFixed(1)}%`} />
        <Metric label="CPL" value={formatCurrency(cpl)} />
      </div>

      <div className="rounded-lg border border-border/60 p-3 mb-4 space-y-2">
        <div className="text-sm font-medium text-foreground">Ajouter une depense marketing</div>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-2">
          <Input type="date" value={spendDate} onChange={(event) => setSpendDate(event.target.value)} />
          <Input placeholder="Channel" value={channel} onChange={(event) => setChannel(event.target.value)} />
          <Input placeholder="Campaign" value={campaign} onChange={(event) => setCampaign(event.target.value)} />
          <Input type="number" placeholder="Amount" value={amount} onChange={(event) => setAmount(event.target.value)} />
          <Button
            disabled={loading || !amount}
            onClick={async () => {
              await onAddSpend({
                spend_date: spendDate,
                channel: channel || "Unknown",
                campaign: campaign || null,
                amount: Number(amount),
                currency: "EUR",
              });
              setAmount("");
            }}
          >
            Ajouter
          </Button>
        </div>
      </div>

      <div className="text-xs text-muted-foreground">Depense totale periode: {formatCurrency(totalSpend)}</div>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-border/60 p-3">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="text-lg font-semibold text-foreground">{value}</div>
    </div>
  );
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 2 }).format(value || 0);
}
