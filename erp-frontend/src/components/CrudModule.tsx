import { useEffect, useState, type ReactNode } from "react";
import { Plus, Pencil, Trash2, Search, Loader2 } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { apiFetch, ApiError } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

export type FieldType = "text" | "number" | "textarea" | "date" | "email";

export interface FieldDef {
  key: string;
  label: string;
  type?: FieldType;
  required?: boolean;
  placeholder?: string;
  step?: string;
}

export interface ColumnDef<T> {
  key: keyof T | string;
  label: string;
  render?: (row: T) => ReactNode;
  className?: string;
}

type Id = string | number;

interface Props<T extends { id: Id; [k: string]: unknown } | { id: Id }> {
  resource: string;
  title: string;
  description?: string;
  fields: FieldDef[];
  columns: ColumnDef<T>[];
  searchKeys?: string[];
  emptyHint?: string;

  createPath?: string;
  updatePath?: (id: Id) => string;
  deletePath?: (id: Id) => string;

  mapFromApi?: (row: unknown) => T;
  mapToApi?: (payload: Record<string, unknown>, editing: T | null) => unknown;
}

export function CrudModule<T extends { id: Id }>({
  resource,
  title,
  description,
  fields,
  columns,
  searchKeys = [],
  emptyHint,
  createPath,
  updatePath,
  deletePath,
  mapFromApi,
  mapToApi,
}: Props<T>) {
  const { isAdmin } = useAuth();
  const [rows, setRows] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState<T | null>(null);
  const [form, setForm] = useState<Record<string, string>>({});
  const [deleteId, setDeleteId] = useState<Id | null>(null);

  function normalizeListResponse(data: unknown): unknown[] {
    if (Array.isArray(data)) return data;
    if (data && typeof data === "object") {
      const o = data as Record<string, unknown>;
      if (Array.isArray(o.content)) return o.content;
      if (Array.isArray(o.data)) return o.data;
    }
    return [];
  }

  async function load() {
    setLoading(true);
    try {
      const url = `${resource}?page=0&size=2000`;
      const data = await apiFetch<unknown>(url);
      const list = normalizeListResponse(data);
      const mapped = mapFromApi ? list.map(mapFromApi) : (list as T[]);
      setRows(mapped);
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : err instanceof Error ? err.message : "Failed to load";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resource]);

  function openNew() {
    setEditing(null);
    const empty: Record<string, string> = {};
    fields.forEach((f) => (empty[f.key] = ""));
    setForm(empty);
    setOpen(true);
  }

  function openEdit(row: T) {
    setEditing(row);
    const populated: Record<string, string> = {};
    fields.forEach((f) => {
      const v = (row as Record<string, unknown>)[f.key];
      populated[f.key] = v === null || v === undefined ? "" : String(v);
    });
    setForm(populated);
    setOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const payload: Record<string, unknown> = {};
    for (const f of fields) {
      const raw = form[f.key]?.trim() ?? "";
      if (raw === "") {
        if (f.required) {
          toast.error(`${f.label} is required`);
          setSaving(false);
          return;
        }
        payload[f.key] = null;
      } else if (f.type === "number") {
        const n = Number(raw);
        if (Number.isNaN(n)) {
          toast.error(`${f.label} must be a number`);
          setSaving(false);
          return;
        }
        payload[f.key] = n;
      } else {
        payload[f.key] = raw;
      }
    }

    const body = mapToApi ? mapToApi(payload, editing) : payload;

    try {
      if (editing) {
        const path = updatePath ? updatePath(editing.id) : `${resource}/${editing.id}`;
        await apiFetch(path, {
          method: "PUT",
          body: JSON.stringify(body),
        });
      } else {
        const path = createPath ?? resource;
        await apiFetch(path, {
          method: "POST",
          body: JSON.stringify(body),
        });
      }

      toast.success(editing ? "Updated" : "Created");
      setOpen(false);
      load();
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : err instanceof Error ? err.message : "Save failed";
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteId) return;
    try {
      const path = deletePath ? deletePath(deleteId) : `${resource}/${deleteId}`;
      await apiFetch(path, { method: "DELETE" });
      toast.success("Deleted");
      load();
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : err instanceof Error ? err.message : "Delete failed";
      toast.error(msg);
    } finally {
      setDeleteId(null);
    }
  }

  const filtered = search
    ? rows.filter((r) =>
        searchKeys.some((k) =>
          String((r as Record<string, unknown>)[k] ?? "")
            .toLowerCase()
            .includes(search.toLowerCase()),
        ),
      )
    : rows;

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">{title}</h1>
          {description && (
            <p className="text-sm text-muted-foreground mt-1">{description}</p>
          )}
        </div>
        <div className="flex gap-2">
          {searchKeys.length > 0 && (
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search..."
                className="pl-9 w-full sm:w-64"
              />
            </div>
          )}
          {isAdmin && (
            <Button onClick={openNew} className="shrink-0">
              <Plus className="h-4 w-4 mr-1" /> New
            </Button>
          )}
        </div>
      </div>

      {!isAdmin && (
        <div className="mb-4">
          <Badge variant="secondary">Read-only • Staff role</Badge>
        </div>
      )}

      <div className="bg-card rounded-xl border shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-muted-foreground">
              <tr>
                {columns.map((c) => (
                  <th
                    key={String(c.key)}
                    className={`text-left font-medium px-4 py-3 ${c.className ?? ""}`}
                  >
                    {c.label}
                  </th>
                ))}
                {isAdmin && <th className="px-4 py-3 w-24"></th>}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <tr key={i} className="border-t">
                    {columns.map((c) => (
                      <td key={String(c.key)} className="px-4 py-3">
                        <Skeleton className="h-4 w-24" />
                      </td>
                    ))}
                    {isAdmin && <td />}
                  </tr>
                ))
              ) : filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={columns.length + (isAdmin ? 1 : 0)}
                    className="px-4 py-12 text-center text-muted-foreground"
                  >
                    {emptyHint ?? "No records yet."}
                  </td>
                </tr>
              ) : (
                filtered.map((row) => (
                  <tr key={row.id} className="border-t hover:bg-muted/30 transition-colors">
                    {columns.map((c) => (
                      <td key={String(c.key)} className={`px-4 py-3 ${c.className ?? ""}`}>
                        {c.render ? c.render(row) : String((row as Record<string, unknown>)[c.key as string] ?? "—")}
                      </td>
                    ))}
                    {isAdmin && (
                      <td className="px-4 py-3 text-right">
                        <div className="flex gap-1 justify-end">
                          <Button variant="ghost" size="icon" onClick={() => openEdit(row)}>
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setDeleteId(row.id)}
                            className="text-destructive hover:text-destructive"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create/Edit dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing ? `Edit ${title.slice(0, -1)}` : `New ${title.slice(0, -1)}`}</DialogTitle>
            <DialogDescription>
              {editing ? "Update the record details below." : "Fill in the form to create a new record."}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4 max-h-[60vh] overflow-y-auto pr-1">
              {fields.map((f) => (
                <div
                  key={f.key}
                  className={`space-y-1.5 ${f.type === "textarea" ? "sm:col-span-2" : ""}`}
                >
                  <Label htmlFor={f.key}>
                    {f.label}
                    {f.required && <span className="text-destructive ml-0.5">*</span>}
                  </Label>
                  {f.type === "textarea" ? (
                    <Textarea
                      id={f.key}
                      value={form[f.key] ?? ""}
                      onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                      placeholder={f.placeholder}
                      rows={3}
                    />
                  ) : (
                    <Input
                      id={f.key}
                      type={f.type === "number" ? "number" : f.type === "date" ? "date" : f.type === "email" ? "email" : "text"}
                      step={f.step}
                      value={form[f.key] ?? ""}
                      onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                      placeholder={f.placeholder}
                    />
                  )}
                </div>
              ))}
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                {editing ? "Save changes" : "Create"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteId} onOpenChange={(o) => !o && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this record?</AlertDialogTitle>
            <AlertDialogDescription>
              This action can't be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
