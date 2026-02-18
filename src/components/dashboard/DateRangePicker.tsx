import { Button } from "@/components/ui/button";
import { Calendar, ChevronDown } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const ranges = [
  { label: "Aujourd'hui", value: "today" },
  { label: "7 derniers jours", value: "7d" },
  { label: "30 derniers jours", value: "30d" },
  { label: "90 derniers jours", value: "90d" },
  { label: "Cette annee", value: "year" },
];

interface DateRangePickerProps {
  value: string;
  onValueChange: (value: string) => void;
}

export function DateRangePicker({ value, onValueChange }: DateRangePickerProps) {
  const currentRange = ranges.find(r => r.value === value)?.label || "7 derniers jours";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" className="w-full sm:w-auto bg-secondary border-border gap-2 justify-between sm:justify-center">
          <Calendar className="h-4 w-4 text-primary" />
          <span>{currentRange}</span>
          <ChevronDown className="h-4 w-4 text-muted-foreground" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="bg-card border-border">
        {ranges.map((range) => (
          <DropdownMenuItem
            key={range.value}
            onClick={() => onValueChange(range.value)}
            className="focus:bg-secondary cursor-pointer"
          >
            {range.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
