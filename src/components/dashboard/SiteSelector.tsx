import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Globe, Loader2 } from "lucide-react";

interface Site {
  id: string;
  name: string;
  account?: string;
}

interface SiteSelectorProps {
  value: string;
  onValueChange: (value: string) => void;
  sites?: Site[];
  loading?: boolean;
}

export function SiteSelector({ value, onValueChange, sites = [], loading }: SiteSelectorProps) {
  if (loading) {
    return (
      <div className="flex items-center gap-2 px-3 py-2 bg-secondary border border-border rounded-md w-full sm:w-[280px]">
        <Loader2 className="h-4 w-4 animate-spin text-primary" />
        <span className="text-sm text-muted-foreground">Chargement des sites...</span>
      </div>
    );
  }

  if (sites.length === 0) {
    return (
      <div className="flex items-center gap-2 px-3 py-2 bg-secondary border border-border rounded-md w-full sm:w-[280px]">
        <Globe className="h-4 w-4 text-muted-foreground" />
        <span className="text-sm text-muted-foreground">Aucun site disponible</span>
      </div>
    );
  }

  return (
    <Select value={value} onValueChange={onValueChange}>
      <SelectTrigger className="w-full sm:w-[280px] bg-secondary border-border">
        <div className="flex min-w-0 items-center gap-2">
          <Globe className="h-4 w-4 text-primary" />
          <div className="truncate">
            <SelectValue placeholder="Selectionner un site" />
          </div>
        </div>
      </SelectTrigger>
      <SelectContent className="bg-card border-border">
        {sites.map((site) => (
          <SelectItem 
            key={site.id} 
            value={site.id}
            className="focus:bg-secondary"
          >
            <span className="flex items-center gap-2">
              <span>🌐</span>
              <span>{site.name}</span>
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
