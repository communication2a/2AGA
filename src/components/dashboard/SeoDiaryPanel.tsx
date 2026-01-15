import type { FormEvent } from "react";
import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
  }) => Promise<void>;
  onUpdateEntry: (id: string, entry: {
    entry_date: string;
    title: string;
    notes?: string;
    tags?: string[];
  }) => Promise<void>;
  onDeleteEntry: (id: string) => Promise<void>;
}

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
  const [submitting, setSubmitting] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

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
      });
    } else {
      await onAddEntry({
        entry_date: entryDate,
        title: title.trim(),
        notes: notes.trim() || undefined,
        tags: tagList.length > 0 ? tagList : undefined,
      });
    }

    setTitle("");
    setNotes("");
    setTags("");
    setEditingId(null);
    setSubmitting(false);
  };

  const groupedEntries = useMemo(() => {
    if (!entries) {
      return [] as Array<{ date: string; items: SeoEntry[] }>;
    }

    const groups = new Map<string, SeoEntry[]>();
    for (const entry of entries) {
      const list = groups.get(entry.entry_date) || [];
      list.push(entry);
      groups.set(entry.entry_date, list);
    }

    return Array.from(groups.entries())
      .map(([date, items]) => ({ date, items }))
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [entries]);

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
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-sm font-semibold text-foreground">Historique</h4>
            <span className="text-xs text-muted-foreground">
              {entries?.length ?? 0} entree(s)
            </span>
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
