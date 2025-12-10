"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export type ModuleRow = {
  id: string;
  title: string;
  slug: string;
  description?: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type ModuleInput = {
  title: string;
  slug: string;
  description?: string;
  is_active: boolean;
};

type Props = {
  mode: "create" | "edit";
  initial?: Partial<ModuleRow>;
  submitLabel: string;
  onCancel: () => void;
  onSubmit: (data: ModuleInput) => void;
};

export default function ModuleForm({
  mode,
  initial,
  submitLabel,
  onCancel,
  onSubmit,
}: Props) {
  const [form, setForm] = React.useState<ModuleInput>({
    title: initial?.title ?? "",
    slug: initial?.slug ?? "",
    description: initial?.description ?? "",
    is_active: initial?.is_active ?? true,
  });

  function update<K extends keyof ModuleInput>(key: K, val: ModuleInput[K]) {
    setForm((f) => ({ ...f, [key]: val }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim() || !form.slug.trim()) return;
    onSubmit(form);
  }

  React.useEffect(() => {
    if (initial) {
      setForm((prev) => ({
        ...prev,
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
        <Label htmlFor="title">Module Title *</Label>
        <Input
          id="title"
          placeholder="Enter module title"
          value={form.title}
          onChange={(e) => update("title", e.target.value)}
        />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="slug">Slug *</Label>
        <Input
          id="slug"
          placeholder="module-slug"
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
