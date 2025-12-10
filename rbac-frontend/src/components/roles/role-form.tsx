"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export type RoleRow = {
  id: string;
  title: string;
  slug: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type RoleInput = {
  title: string;
  slug: string;
  is_active: boolean;
};

type Props = {
  mode: "create" | "edit";
  initial?: Partial<RoleRow>;
  submitLabel: string;
  onCancel: () => void;
  onSubmit: (data: RoleInput) => void;
};

export default function RoleForm({
  mode,
  initial,
  submitLabel,
  onCancel,
  onSubmit,
}: Props) {
  const [form, setForm] = React.useState<RoleInput>({
    title: initial?.title ?? "",
    slug: initial?.slug ?? "",
    is_active: initial?.is_active ?? true,
  });

  function update<K extends keyof RoleInput>(key: K, val: RoleInput[K]) {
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
        <Label htmlFor="title">Role Title *</Label>
        <Input
          id="title"
          placeholder="Enter role title"
          value={form.title}
          onChange={(e) => update("title", e.target.value)}
        />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="slug">Slug *</Label>
        <Input
          id="slug"
          placeholder="role-slug"
          value={form.slug}
          onChange={(e) => update("slug", e.target.value)}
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
