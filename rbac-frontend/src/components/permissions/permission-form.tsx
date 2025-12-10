"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export type ModuleOption = { id: string; title: string };

export type PermissionRow = {
  id: string;
  moduleId: string;
  title: string;
  slug: string;
  description?: string | null;
  is_active: boolean;
};

export type PermissionInput = {
  moduleId: string;
  title: string;
  slug: string;
  description?: string;
  is_active: boolean;
};

type Props = {
  mode: "create" | "edit";
  modules: ModuleOption[];
  initial?: Partial<PermissionRow>;
  submitLabel: string;
  onCancel: () => void;
  onSubmit: (data: PermissionInput) => void;
};

export default function PermissionForm({
  mode,
  modules,
  initial,
  submitLabel,
  onCancel,
  onSubmit,
}: Props) {
  const [form, setForm] = React.useState<PermissionInput>({
    moduleId: initial?.moduleId ?? "",
    title: initial?.title ?? "",
    slug: initial?.slug ?? "",
    description: initial?.description ?? "",
    is_active: initial?.is_active ?? true,
  });

  function update<K extends keyof PermissionInput>(key: K, val: PermissionInput[K]) {
    setForm((f) => ({ ...f, [key]: val }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim() || !form.slug.trim() || !form.moduleId) return;
    onSubmit(form);
  }

  React.useEffect(() => {
    if (initial) {
      setForm((prev) => ({
        ...prev,
        moduleId: initial.moduleId ?? prev.moduleId,
        title: initial.title ?? prev.title,
        slug: initial.slug ?? prev.slug,
        description: initial.description ?? prev.description,
        is_active:
          typeof initial.is_active === "boolean"
            ? initial.is_active
            : prev.is_active,
      }));
    }
  }, [initial]);

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid gap-2">
        <Label htmlFor="module">Module *</Label>
        <Select value={form.moduleId} onValueChange={(v: string) => update("moduleId", v)}>
          <SelectTrigger id="module">
            <SelectValue placeholder="Select a module" />
          </SelectTrigger>
          <SelectContent>
            {modules.map((m) => (
              <SelectItem key={m.id} value={m.id}>
                {m.title}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid gap-2">
        <Label htmlFor="title">Permission Title *</Label>
        <Input
          id="title"
          placeholder="Enter permission title"
          value={form.title}
          onChange={(e) => update("title", e.target.value)}
        />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="slug">Slug *</Label>
        <Input
          id="slug"
          placeholder="permission-slug"
          value={form.slug}
          onChange={(e) => update("slug", e.target.value)}
        />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="description">Description</Label>
        <Input
          id="description"
          placeholder="Enter description (optional)"
          value={form.description}
          onChange={(e) => update("description", e.target.value)}
        />
      </div>

      <div className="flex items-center justify-end gap-3 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">{submitLabel}</Button>
      </div>
    </form>
  );
}
