import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Globe } from "lucide-react";

const sites = [
  { id: "1", name: "mywebsite.com", icon: "🌐" },
  { id: "2", name: "blog.mywebsite.com", icon: "📝" },
  { id: "3", name: "shop.mywebsite.com", icon: "🛒" },
];

interface SiteSelectorProps {
  value: string;
  onValueChange: (value: string) => void;
}

export function SiteSelector({ value, onValueChange }: SiteSelectorProps) {
  return (
    <Select value={value} onValueChange={onValueChange}>
      <SelectTrigger className="w-[280px] bg-secondary border-border">
        <div className="flex items-center gap-2">
          <Globe className="h-4 w-4 text-primary" />
          <SelectValue placeholder="Select a site" />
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
              <span>{site.icon}</span>
              <span>{site.name}</span>
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
