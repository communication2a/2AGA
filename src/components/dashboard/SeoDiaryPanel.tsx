import type { FormEvent } from "react";
import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { SeoEntry } from "@/hooks/useSeoDiary";
import { Pencil, Trash2, X } from "lucide-react";

interface SeoDiaryPanelProps {
  entries?: SeoEntry[];
  loading?: boolean;
  onAddEntry: (entry: {
    entry_date: string;
    title: string;
    notes?: string;
    tags?: string[];
    type?: string;
  }) => Promise<void>;
  onUpdateEntry: (id: string, entry: {
    entry_date: string;
    title: string;
    notes?: string;
    tags?: string[];
    type?: string;
  }) => Promise<void>;
  onDeleteEntry: (id: string) => Promise<void>;
}

const ENTRY_TYPES = [
  { value: "general", label: "General", badgeClass: "bg-muted" },
  { value: "technique", label: "Technique", badgeClass: "bg-blue-500/20 text-blue-300" },
  { value: "content", label: "Contenu", badgeClass: "bg-emerald-500/20 text-emerald-300" },
  { value: "links", label: "Netlinking", badgeClass: "bg-amber-500/20 text-amber-300" },
];

export function SeoDiaryPanel({
  entries,
  loading,
  onAddEntry,
  onUpdateEntry,
  onDeleteEntry,
}: SeoDiaryPanelProps) {
  const [title, setTitle] = useState("");
  const [entryDate, setEntryDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [notes, setNotes] = useState("");
  const [tags, setTags] = useState("");
  const [entryType, setEntryType] = useState("general");
  const [submitting, setSubmitting] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [filterTag, setFilterTag] = useState("all");

  const canSubmit = title.trim().length > 0 && entryDate.length > 0 && !submitting;

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!canSubmit) {
      return;
    }

    setSubmitting(true);
    const tagList = tags
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean);

    if (editingId) {
      await onUpdateEntry(editingId, {
        entry_date: entryDate,
        title: title.trim(),
        notes: notes.trim() || undefined,
        tags: tagList.length > 0 ? tagList : undefined,
        type: entryType,
      });
    } else {
      await onAddEntry({
        entry_date: entryDate,
        title: title.trim(),
        notes: notes.trim() || undefined,
        tags: tagList.length > 0 ? tagList : undefined,
        type: entryType,
      });
    }

    setTitle("");
    setNotes("");
    setTags("");
    setEntryType("general");
    setEditingId(null);
    setSubmitting(false);
  };

  const tagsOptions = useMemo(() => {
    const tagsSet = new Set<string>();
    (entries || []).forEach((entry) => {
      entry.tags?.forEach((tag) => tagsSet.add(tag));
    });
    return Array.from(tagsSet).sort((a, b) => a.localeCompare(b));
  }, [entries]);

  const filteredEntries = useMemo(() => {
    if (!entries) {
      return [] as SeoEntry[];
    }
    return entries.filter((entry) => {
      const entryTypeValue = entry.type || "general";
      const matchesType = filterType === "all" || entryTypeValue === filterType;
      const matchesTag = filterTag === "all" || entry.tags?.includes(filterTag);
      const matchesSearch =
        search.trim().length === 0 ||
        entry.title.toLowerCase().includes(search.toLowerCase()) ||
        entry.notes?.toLowerCase().includes(search.toLowerCase()) ||
        entry.tags?.some((tag) => tag.toLowerCase().includes(search.toLowerCase()));
      return matchesType && matchesTag && matchesSearch;
    });
  }, [entries, filterType, filterTag, search]);

  const groupedEntries = useMemo(() => {
    if (!filteredEntries.length) {
      return [] as Array<{ date: string; items: SeoEntry[] }>;
    }

    const groups = new Map<string, SeoEntry[]>();
    for (const entry of filteredEntries) {
      const list = groups.get(entry.entry_date) || [];
      list.push(entry);
      groups.set(entry.entry_date, list);
    }

    return Array.from(groups.entries())
      .map(([date, items]) => ({ date, items }))
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [filteredEntries]);

  return (
    <div className="card-glass p-6 opacity-0 animate-slide-up" style={{ animationDelay: "700ms" }}>
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-foreground">Journal SEO</h3>
        <p className="text-sm text-muted-foreground">
          Notez vos actions et retrouvez-les sur le graphique.
        </p>
      </div>

      <Tabs defaultValue="add" className="w-full">
        <TabsList className="bg-secondary/60">
          <TabsTrigger value="add">{editingId ? "Modifier" : "Ajouter"}</TabsTrigger>
          <TabsTrigger value="history">Historique</TabsTrigger>
        </TabsList>

        <TabsContent value="add" className="mt-4">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="seo-title">Action</Label>
                <Input
                  id="seo-title"
                  placeholder="Ex: Optimisation des meta titles"
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  disabled={loading || submitting}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="seo-date">Date</Label>
                <Input
                  id="seo-date"
                  type="date"
                  value={entryDate}
                  onChange={(event) => setEntryDate(event.target.value)}
                  disabled={loading || submitting}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="seo-type">Type</Label>
                <Select value={entryType} onValueChange={setEntryType}>
                  <SelectTrigger id="seo-type">
                    <SelectValue placeholder="Type d'action" />
                  </SelectTrigger>
                  <SelectContent>
                    {ENTRY_TYPES.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="seo-notes">Details</Label>
              <Textarea
                id="seo-notes"
                placeholder="Ex: correction du maillage interne, ajout de FAQ"
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                rows={3}
                disabled={loading || submitting}
              />
            </div>

            <div className="flex flex-col md:flex-row gap-4 items-start md:items-end">
              <div className="space-y-2 flex-1">
                <Label htmlFor="seo-tags">Tags (separes par des virgules)</Label>
                <Input
                  id="seo-tags"
                  placeholder="technique, contenu, netlinking"
                  value={tags}
                  onChange={(event) => setTags(event.target.value)}
                  disabled={loading || submitting}
                />
              </div>
              <div className="flex gap-2">
                {editingId ? (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setTitle("");
                        setNotes("");
                        setTags("");
                        setEntryType("general");
                        setEditingId(null);
                      }}
                    >
                    <X className="h-4 w-4 mr-2" />
                    Annuler
                  </Button>
                ) : null}
                <Button type="submit" disabled={!canSubmit} className="min-w-[140px]">
                  {editingId ? "Enregistrer" : "Ajouter"}
                </Button>
              </div>
            </div>
          </form>
        </TabsContent>

        <TabsContent value="history" className="mt-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between mb-4">
            <div>
              <h4 className="text-sm font-semibold text-foreground">Historique</h4>
              <span className="text-xs text-muted-foreground">
                {filteredEntries.length} entree(s)
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Input
                placeholder="Rechercher"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="h-9 w-[180px]"
              />
              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger className="h-9 w-[160px]">
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les types</SelectItem>
                  {ENTRY_TYPES.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={filterTag} onValueChange={setFilterTag}>
                <SelectTrigger className="h-9 w-[160px]">
                  <SelectValue placeholder="Tag" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les tags</SelectItem>
                  {tagsOptions.map((tag) => (
                    <SelectItem key={tag} value={tag}>
                      {tag}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button
                variant="outline"
                size="sm"
                onClick={() => exportEntriesCsv(filteredEntries)}
              >
                Export CSV
              </Button>
            </div>
          </div>

          {loading && (entries?.length ?? 0) === 0 ? (
            <div className="space-y-3">
              {Array(3).fill(0).map((_, i) => (
                <Skeleton key={i} className="h-10 w-full bg-secondary" />
              ))}
            </div>
          ) : groupedEntries.length === 0 ? (
            <p className="text-sm text-muted-foreground">Aucune entree pour cette periode.</p>
          ) : (
            <div className="space-y-4">
              {groupedEntries.map((group) => (
                <div key={group.date} className="space-y-2">
                  <div className="text-xs font-medium text-muted-foreground">
                    {group.date}
                  </div>
                  <div className="space-y-2">
                    {group.items.map((entry) => (
                      <div key={entry.id} className="rounded-lg border border-border/60 p-3">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <span className="text-sm font-medium text-foreground block truncate">
                              {entry.title}
                            </span>
                            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                              <Badge variant="secondary" className={getTypeBadgeClass(entry.type)}>
                                {ENTRY_TYPES.find((type) => type.value === entry.type)?.label || "General"}
                              </Badge>
                              <span>{entry.entry_date}</span>
                            </div>
                            {entry.notes ? (
                              <p className="text-sm text-muted-foreground mt-1">{entry.notes}</p>
                            ) : null}
                            {entry.tags && entry.tags.length > 0 ? (
                              <div className="flex flex-wrap gap-2 mt-2">
                                {entry.tags.map((tag) => (
                                  <Badge key={tag} variant="secondary">
                                    {tag}
                                  </Badge>
                                ))}
                              </div>
                            ) : null}
                          </div>
                          <div className="flex items-center gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setEditingId(entry.id);
                                setTitle(entry.title);
                                setEntryDate(entry.entry_date);
                                setNotes(entry.notes ?? "");
                                setTags(entry.tags?.join(", ") ?? "");
                                setEntryType(entry.type || "general");
                              }}
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => onDeleteEntry(entry.id)}
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

function getTypeBadgeClass(type: string) {
  return ENTRY_TYPES.find((entryType) => entryType.value === type)?.badgeClass || "bg-muted";
}

function exportEntriesCsv(entries: SeoEntry[]) {
  const headers = ["date", "title", "type", "notes", "tags"];
  const rows = entries.map((entry) => [
    entry.entry_date,
    escapeCsv(entry.title),
    entry.type,
    escapeCsv(entry.notes || ""),
    (entry.tags || []).join("|"),
  ]);
  const content = [headers, ...rows].map((row) => row.join(",")).join("\n");
  const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "seo-journal.csv";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function escapeCsv(value: string) {
  const safe = value.replace(/\"/g, "\"\"");
  return `"${safe}"`;
}
