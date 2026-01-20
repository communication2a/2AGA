import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Trash2 } from "lucide-react";
import type { SiteMember } from "@/hooks/useSiteMembers";

const ROLES = [
  { value: "owner", label: "Owner" },
  { value: "editor", label: "Editor" },
  { value: "viewer", label: "Viewer" },
];

interface AccessPanelProps {
  members?: SiteMember[];
  loading?: boolean;
  onAdd: (input: { email: string; password: string; role: string }) => Promise<void>;
  onUpdateRole: (id: string, role: string) => Promise<void>;
  onRemove: (id: string) => Promise<void>;
  embedded?: boolean;
  ownerId?: string | null;
}

export function AccessPanel({
  members,
  loading,
  onAdd,
  onUpdateRole,
  onRemove,
  embedded = false,
  ownerId = null,
}: AccessPanelProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("viewer");

  const hasOwner = Boolean(ownerId);
  const canAdd = email.trim().length > 0 && password.trim().length > 5 && !loading;

  return (
    <div className={embedded ? "" : "card-glass p-6 opacity-0 animate-slide-up"} style={{ animationDelay: "700ms" }}>
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-foreground">Acces & roles</h3>
        <p className="text-sm text-muted-foreground">
          Ajoutez un membre par email avec un mot de passe defini et choisissez son role.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="member-email">Email</Label>
          <Input
            id="member-email"
            placeholder="email@exemple.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            disabled={loading}
          />
        </div>
        <div className="space-y-2 md:col-span-1">
          <Label htmlFor="member-password">Mot de passe</Label>
          <Input
            id="member-password"
            type="password"
            placeholder="Min. 6 caracteres"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            disabled={loading}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="member-role">Role</Label>
          <Select value={role} onValueChange={setRole}>
            <SelectTrigger id="member-role">
              <SelectValue placeholder="Role" />
            </SelectTrigger>
            <SelectContent>
              {ROLES.map((item) => (
                <SelectItem
                  key={item.value}
                  value={item.value}
                  disabled={item.value === "owner" && hasOwner}
                >
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button
          onClick={async () => {
            await onAdd({ email: email.trim(), password, role });
            setEmail("");
            setPassword("");
            setRole("viewer");
          }}
          disabled={!canAdd}
          className="md:col-span-3"
        >
          Ajouter le membre
        </Button>
      </div>

      <div className="mt-6">
        {loading && !members ? (
          <div className="space-y-3">
            {Array(3).fill(0).map((_, i) => (
              <Skeleton key={i} className="h-10 w-full bg-secondary" />
            ))}
          </div>
        ) : members && members.length > 0 ? (
          <div className="space-y-2">
            {members.map((member) => (
              <div
                key={member.id}
                className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between rounded-lg border border-border/60 p-3"
              >
                <div className="text-sm text-foreground">
                  <div className="font-medium">{member.email || member.user_id}</div>
                  <div className="text-xs text-muted-foreground">{member.role}</div>
                </div>
                <div className="flex items-center gap-2">
                  <Select value={member.role} onValueChange={(value) => onUpdateRole(member.id, value)}>
                    <SelectTrigger className="h-8 w-[140px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {ROLES.map((item) => (
                        <SelectItem
                          key={item.value}
                          value={item.value}
                          disabled={item.value === "owner" && member.id !== ownerId && hasOwner}
                        >
                          {item.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => onRemove(member.id)}
                    disabled={member.role === "owner"}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">Aucun membre.</p>
        )}
      </div>
    </div>
  );
}
