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

export type RoleOption = { id: string; title: string };

export type UserRow = {
  id: string;
  name: string;
  email: string;
  roleId: string;
  role_title?: string;
  is_active: boolean;
};

export type UserInput = {
  name: string;
  email: string;
  roleId: string;
  password?: string;
  is_active: boolean;
};

type Props = {
  mode: "create" | "edit";
  roles: RoleOption[];
  initial?: Partial<UserRow>;
  submitLabel: string;
  onCancel: () => void;
  onSubmit: (data: UserInput) => void;
};

export default function UserForm({
  mode,
  roles,
  initial,
  submitLabel,
  onCancel,
  onSubmit,
}: Props) {
  const [form, setForm] = React.useState<UserInput>({
    name: initial?.name ?? "",
    email: initial?.email ?? "",
    roleId: initial?.roleId ?? "",
    password: "",
    is_active: initial?.is_active ?? true,
  });

  function update<K extends keyof UserInput>(key: K, val: UserInput[K]) {
    setForm((f) => ({ ...f, [key]: val }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.roleId) return;
    if (mode === "create" && !form.password?.trim()) return;
    onSubmit(form);
  }

  React.useEffect(() => {
    if (initial) {
      setForm((prev) => ({
        ...prev,
        name: initial.name ?? prev.name,
        email: initial.email ?? prev.email,
        roleId: initial.roleId ?? prev.roleId,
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
        <Label htmlFor="name">Full Name *</Label>
        <Input
          id="name"
          placeholder="Enter full name"
          value={form.name}
          onChange={(e) => update("name", e.target.value)}
        />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="email">Email *</Label>
        <Input
          id="email"
          type="email"
          placeholder="user@example.com"
          value={form.email}
          onChange={(e) => update("email", e.target.value)}
        />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="role">Role *</Label>
        <Select value={form.roleId} onValueChange={(v) => update("roleId", v)}>
          <SelectTrigger id="role">
            <SelectValue placeholder="Select a role" />
          </SelectTrigger>
          <SelectContent>
            {roles.map((r) => (
              <SelectItem key={r.id} value={r.id}>
                {r.title}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid gap-2">
        <Label htmlFor="password">
          Password {mode === "create" ? "*" : "(leave blank to keep current)"}
        </Label>
        <Input
          id="password"
          type="password"
          placeholder={mode === "create" ? "Enter password" : "••••••••"}
          value={form.password}
          onChange={(e) => update("password", e.target.value)}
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
