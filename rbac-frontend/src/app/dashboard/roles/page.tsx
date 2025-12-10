"use client";

import * as React from "react";
import { toast } from "react-toastify";
import {
  Shield,
  Plus,
  Pencil,
  Trash2,
  Search,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronRight as ChevronRt,
  MoreHorizontal,
  FileX2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import PermissionBoundary from "@/components/permission-boundary";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import RoleForm, { RoleInput, RoleRow } from "@/components/roles/role-form";
import {
  listRoles,
  createRole,
  updateRole,
  deleteRole,
  getRoleById,
  getRolePerms,
  updateRolePerms,
} from "@/lib/roles.api";
import { ENTITY_PERMS } from "@/rbac/permissions-map";
import { useHasPermission } from "@/hooks/use-permission";

/* PermissionsDisplay - inline panel in Permissions tab */
function PermissionsDisplay({
  roleId,
  roleTitle,
  canUpdateRolePerms,
  onSaved,
}: {
  roleId: string;
  roleTitle: string;
  canUpdateRolePerms: boolean;
  onSaved: (updated: any[]) => void;
}) {
  const [modules, setModules] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [saving, setSaving] = React.useState(false);
  const [expanded, setExpanded] = React.useState<Record<string, boolean>>({});
  const [searchQuery, setSearchQuery] = React.useState("");

  React.useEffect(() => {
    async function fetchPermissions() {
      if (!roleId) return;
      setLoading(true);
      try {
        const perms = await getRolePerms(roleId);
        setModules(perms);
        const allClosed: Record<string, boolean> = {};
        perms.forEach((m: any) => {
          allClosed[m.module_slug] = false;
        });
        setExpanded(allClosed);
      } catch (error) {
        console.error("Error fetching permissions:", error);
        toast.error("Failed to load permissions");
      } finally {
        setLoading(false);
      }
    }
    fetchPermissions();
  }, [roleId]);

  const totalSelected = modules.reduce(
    (sum, m) => sum + m.permissions.filter((p: any) => p.is_allowed).length,
    0
  );

  const filteredModules = React.useMemo(() => {
    if (!searchQuery.trim()) return modules;
    return modules.filter((m: any) =>
      m.module_slug.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [modules, searchQuery]);

  function toggleModule(slug: string) {
    setExpanded((prev) => ({ ...prev, [slug]: !prev[slug] }));
  }

  function togglePermission(moduleSlug: string, permId: string, checked: boolean) {
    if (!canUpdateRolePerms) return;
    setModules((prev: any[]) =>
      prev.map((m: any) =>
        m.module_slug !== moduleSlug
          ? m
          : {
              ...m,
              permissions: m.permissions.map((p: any) =>
                p.id === permId ? { ...p, is_allowed: checked } : p
              ),
            }
      )
    );
  }

  async function handleSave() {
    if (!canUpdateRolePerms) return;
    setSaving(true);
    try {
      await updateRolePerms({ roleId, current: [], next: modules });
      toast.success("Permissions updated");
      const fresh = await getRolePerms(roleId);
      setModules(fresh);
      onSaved(fresh);
    } catch (error) {
      console.error(error);
      toast.error("Failed to update permissions");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <div className="py-4 text-sm text-muted-foreground">Loading permissions...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="mb-3 flex items-center justify-between">
        <div className="text-sm text-muted-foreground">
          Toggle which actions this role can access.
        </div>
        <Badge variant="secondary">{totalSelected} allowed</Badge>
      </div>

      <div className="relative">
        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input
          type="search"
          placeholder="Search modules..."
          className="w-full pl-8 pr-10"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery("")}
            className="absolute right-2.5 top-2.5 text-muted-foreground hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="space-y-3">
        {filteredModules.length === 0 ? (
          <div className="py-4 text-sm text-muted-foreground text-center">
            No modules found matching &quot;{searchQuery}&quot;
          </div>
        ) : (
          filteredModules.map((m: any) => {
            const isOpen = !!expanded[m.module_slug];
            const selected = m.permissions.filter((p: any) => p.is_allowed).length;
            return (
              <div key={m.module_slug} className="rounded-xl border bg-card p-3">
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => toggleModule(m.module_slug)}
                  onKeyDown={(e) =>
                    (e.key === "Enter" || e.key === " ") && toggleModule(m.module_slug)
                  }
                  className="flex cursor-pointer items-center justify-between rounded-lg p-1 hover:bg-muted/50"
                >
                  <div className="flex items-center gap-1">
                    {isOpen ? (
                      <ChevronDown className="h-4 w-4 text-muted-foreground" />
                    ) : (
                      <ChevronRt className="h-4 w-4 text-muted-foreground" />
                    )}
                    <div className="font-medium capitalize text-sm">{m.module_slug}</div>
                  </div>
                  <Badge variant={selected ? "default" : "outline"} className="text-xs">
                    {selected} selected
                  </Badge>
                </div>

                {isOpen && (
                  <div className="mt-2 grid gap-1 md:grid-cols-2">
                    {m.permissions.map((p: any) => (
                      <label
                        key={p.id}
                        className="flex items-center justify-between rounded-lg border p-1.5 hover:bg-muted/40 text-sm"
                      >
                        <div className="font-medium text-sm">{p.permission_slug}</div>
                        <Switch
                          checked={p.is_allowed}
                          onCheckedChange={(v) => togglePermission(m.module_slug, p.id, v)}
                          disabled={!canUpdateRolePerms}
                        />
                      </label>
                    ))}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {canUpdateRolePerms && (
        <div className="flex justify-end gap-2">
          <Button onClick={handleSave} disabled={saving}>
            {saving ? "Saving…" : "Save"}
          </Button>
        </div>
      )}
    </div>
  );
}

/* RolesPage */
export default function RolesPage() {
  const [roles, setRoles] = React.useState<RoleRow[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [query, setQuery] = React.useState("");

  // Pagination
  const [page, setPage] = React.useState(1);
  const limit = 5;
  const [totalCount, setTotalCount] = React.useState(0);

  // Dialogs
  const [editing, setEditing] = React.useState<RoleRow | null>(null);
  const [openCreate, setOpenCreate] = React.useState(false);
  const [openEdit, setOpenEdit] = React.useState(false);

  // Permissions tab
  const [permRole, setPermRole] = React.useState<RoleRow | null>(null);
  const [permCountMap, setPermCountMap] = React.useState<Record<string, number>>({});
  const [activeTab, setActiveTab] = React.useState("roles");

  // RBAC
  const canList = useHasPermission(ENTITY_PERMS.roles?.list);
  const canCreate = useHasPermission(ENTITY_PERMS.roles?.create);
  const canUpdate = useHasPermission(ENTITY_PERMS.roles?.update);
  const canDelete = useHasPermission(ENTITY_PERMS.roles?.delete);
  const canViewRolePerms = useHasPermission(ENTITY_PERMS.roles?.extras?.getRolePerms);
  const canUpdateRolePerms = useHasPermission(ENTITY_PERMS.roles?.extras?.updateRolePerms);

  // Fetch roles
  React.useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        setError(null);
        const res = await listRoles(page, limit, query || undefined);
        setRoles(
          res.rows.map((r: any) => ({
            id: r.id,
            title: r.title,
            slug: r.slug,
            is_active: r.is_active ?? true,
            created_at: r.created_at,
            updated_at: r.updated_at,
          }))
        );
        setTotalCount(res.pagination?.total ?? res.rows.length);
      } catch (e: any) {
        console.error(e);
        setError(e?.message || "Failed to load roles");
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [page, query]);

  // Load permission counts
  React.useEffect(() => {
    if (!canViewRolePerms || roles.length === 0) return;
    (async () => {
      const countPromises = roles.map(async (role) => {
        try {
          const perms = await getRolePerms(role.id);
          const count = perms.reduce(
            (sum: number, m: any) => sum + m.permissions.filter((p: any) => p.is_allowed).length,
            0
          );
          return { roleId: role.id, count };
        } catch {
          return { roleId: role.id, count: 0 };
        }
      });
      const results = await Promise.all(countPromises);
      const newCountMap: Record<string, number> = {};
      results.forEach(({ roleId, count }) => {
        newCountMap[roleId] = count;
      });
      setPermCountMap(newCountMap);
    })();
  }, [canViewRolePerms, roles]);

  // Refetch helper
  const refetchPage = async () => {
    const res = await listRoles(page, limit, query || undefined);
    setRoles(
      res.rows.map((r: any) => ({
        id: r.id,
        title: r.title,
        slug: r.slug,
        is_active: r.is_active ?? true,
        created_at: r.created_at,
        updated_at: r.updated_at,
      }))
    );
    setTotalCount(res.pagination?.total ?? res.rows.length);
  };

  // CREATE
  async function handleCreate(data: RoleInput) {
    try {
      await createRole({ title: data.title.trim() });
      toast.success("Role created");
      await refetchPage();
      setOpenCreate(false);
    } catch (e: any) {
      console.error(e);
      toast.error(e?.response?.data?.message || "Create failed");
    }
  }

  // EDIT OPEN
  async function openEditDialog(id: string) {
    try {
      const r = await getRoleById(id);
      setEditing({
        id: r.id,
        title: r.title,
        slug: r.slug,
        is_active: r.is_active ?? true,
        created_at: r.created_at,
        updated_at: r.updated_at,
      });
      setOpenEdit(true);
    } catch (e: any) {
      console.error(e);
      toast.error(e?.response?.data?.message || "Failed to open role");
    }
  }

  // UPDATE
  async function handleUpdate(data: RoleInput) {
    if (!editing?.id) return;
    try {
      await updateRole({ id: editing.id, title: data.title.trim() });
      toast.success("Role updated");
      await refetchPage();
      setOpenEdit(false);
      setEditing(null);
    } catch (e: any) {
      console.error(e);
      toast.error(e?.response?.data?.message || "Update failed");
    }
  }

  // DELETE
  async function handleDelete(id: string) {
    if (!confirm("Are you sure you want to delete this role?")) return;
    try {
      await deleteRole(id);
      toast.success("Role deleted");
      await refetchPage();
    } catch (e: any) {
      console.error(e);
      toast.error(e?.response?.data?.message || "Delete failed");
    }
  }

  const displayPermCount = (r: RoleRow) => {
    if (!canViewRolePerms) return "No access";
    return typeof permCountMap[r.id] === "number" ? `${permCountMap[r.id]} permissions` : "—";
  };

  const renderCreatedAt = (iso: string) => {
    try {
      return new Date(iso).toLocaleString();
    } catch {
      return iso;
    }
  };

  // Pagination calculations
  const totalPages = Math.ceil(totalCount / limit) || 1;
  const hasPrev = page > 1;
  const hasNext = page < totalPages;
  const pagStart = totalCount === 0 ? 0 : (page - 1) * limit + 1;
  const pagEnd = totalCount === 0 ? 0 : Math.min(page * limit, totalCount);

  return (
    <PermissionBoundary screen="/dashboard/roles" mode="block">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold">Roles</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Manage user roles and permissions
            </p>
          </div>

          {activeTab === "roles" && (
            <Button
              className="gap-2 w-full sm:w-auto"
              onClick={() => setOpenCreate(true)}
              disabled={!canCreate}
            >
              <Plus className="h-4 w-4" />
              Add Role
            </Button>
          )}
        </div>

        {/* Create Dialog */}
        <Dialog open={openCreate} onOpenChange={setOpenCreate}>
          <DialogContent className="max-h-[85vh] overflow-auto">
            <DialogHeader>
              <DialogTitle>Create New Role</DialogTitle>
            </DialogHeader>
            <RoleForm
              mode="create"
              submitLabel="Create"
              onCancel={() => setOpenCreate(false)}
              onSubmit={handleCreate}
            />
          </DialogContent>
        </Dialog>

        {/* Edit Dialog */}
        <Dialog open={openEdit} onOpenChange={(o) => { if (!o) { setOpenEdit(false); setEditing(null); } }}>
          <DialogContent className="max-h-[85vh] overflow-auto">
            <DialogHeader>
              <DialogTitle>Edit Role</DialogTitle>
            </DialogHeader>
            <RoleForm
              mode="edit"
              initial={editing ?? undefined}
              submitLabel="Update"
              onCancel={() => { setOpenEdit(false); setEditing(null); }}
              onSubmit={handleUpdate}
            />
          </DialogContent>
        </Dialog>

        <Tabs defaultValue="roles" className="w-full" onValueChange={setActiveTab}>
          <TabsList className="mb-4">
            <TabsTrigger value="roles">Roles</TabsTrigger>
            <TabsTrigger value="permissions">Role Permissions</TabsTrigger>
          </TabsList>

          {/* ROLES TAB */}
          <TabsContent value="roles">
            <Card className="shadow-sm">
              <CardHeader className="space-y-3">
                <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                  <CardTitle className="text-xl sm:text-2xl">All Roles</CardTitle>
                  <div className="relative w-full sm:w-[300px]">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      value={query}
                      onChange={(e) => { setQuery(e.target.value); setPage(1); }}
                      placeholder="Search roles..."
                      className="h-9 pl-9 w-full"
                    />
                  </div>
                </div>
              </CardHeader>

              <CardContent className="px-3 sm:px-6">
                <div className="mt-1 rounded-xl border overflow-hidden overflow-x-auto">
                  <Table className="min-w-[640px]">
                    <TableHeader>
                      <TableRow className="bg-gray-100">
                        <TableHead>Role</TableHead>
                        <TableHead>Created At</TableHead>
                        <TableHead>Permissions</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>

                    <TableBody>
                      {loading ? (
                        <TableRow>
                          <TableCell colSpan={4} className="p-8 text-center text-muted-foreground">
                            Loading roles…
                          </TableCell>
                        </TableRow>
                      ) : error ? (
                        <TableRow>
                          <TableCell colSpan={4} className="p-8 text-center text-red-500">
                            {error}
                          </TableCell>
                        </TableRow>
                      ) : roles.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={4} className="p-8 text-center text-muted-foreground">
                            <div className="flex flex-col items-center justify-center gap-3">
                              <Avatar className="h-16 w-16 border border-dashed border-muted-foreground/30 bg-muted/40">
                                <AvatarFallback>
                                  <FileX2 className="h-7 w-7 text-muted-foreground" />
                                </AvatarFallback>
                              </Avatar>
                              <div className="text-sm font-medium">No roles found</div>
                            </div>
                          </TableCell>
                        </TableRow>
                      ) : (
                        roles.map((r) => (
                          <TableRow key={r.id} className="hover:bg-muted/30">
                            <TableCell className="px-4 py-3">
                              <div className="flex items-center gap-3">
                                <Avatar className="h-9 w-9 shrink-0">
                                  <AvatarFallback className="bg-primary/10 text-primary">
                                    <Shield className="h-4 w-4" />
                                  </AvatarFallback>
                                </Avatar>
                                <div className="font-medium">{r.title}</div>
                              </div>
                            </TableCell>
                            <TableCell className="px-4 py-3 text-sm text-muted-foreground">
                              {renderCreatedAt(r.created_at)}
                            </TableCell>
                            <TableCell className="px-4 py-3">
                              <Badge>{displayPermCount(r)}</Badge>
                            </TableCell>
                            <TableCell className="px-4 py-3 text-right">
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" size="icon" className="h-8 w-8">
                                    <MoreHorizontal className="h-4 w-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="w-40">
                                  {canUpdate && (
                                    <DropdownMenuItem className="gap-2" onClick={() => openEditDialog(r.id)}>
                                      <Pencil className="h-4 w-4" />
                                      Edit
                                    </DropdownMenuItem>
                                  )}
                                  {canDelete && (
                                    <DropdownMenuItem
                                      className="gap-2 text-destructive focus:text-destructive"
                                      onClick={() => handleDelete(r.id)}
                                    >
                                      <Trash2 className="h-4 w-4" />
                                      Delete
                                    </DropdownMenuItem>
                                  )}
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>

                {/* Pagination */}
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mt-4">
                  <div className="text-sm text-muted-foreground">
                    Showing {pagStart} to {pagEnd} of {totalCount} roles
                  </div>
                  <div className="flex flex-wrap items-center gap-2 justify-end">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={!hasPrev}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      className="gap-1"
                    >
                      <ChevronLeft className="h-4 w-4" />
                      Previous
                    </Button>
                    <div className="flex items-center gap-1">
                      {Array.from({ length: totalPages }, (_, i) => i + 1).map((pg) => (
                        <Button
                          key={pg}
                          variant={pg === page ? "default" : "outline"}
                          size="sm"
                          onClick={() => setPage(pg)}
                          className="w-8 h-8 p-0 text-xs"
                        >
                          {pg}
                        </Button>
                      ))}
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={!hasNext}
                      onClick={() => setPage((p) => p + 1)}
                      className="gap-1"
                    >
                      Next
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* PERMISSIONS TAB */}
          <TabsContent value="permissions">
            <Card className="shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">Role Permissions</CardTitle>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="text-sm text-muted-foreground">Loading roles…</div>
                ) : (
                  <div className="space-y-6">
                    <div className="w-full max-w-full sm:max-w-md lg:max-w-lg">
                      <label className="block text-sm font-medium mb-2">Select Role</label>
                      <Select
                        value={permRole?.id || ""}
                        onValueChange={(value) => {
                          const selectedRole = roles.find((r) => r.id === value);
                          if (selectedRole) setPermRole(selectedRole);
                        }}
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="-- Select a role --" />
                        </SelectTrigger>
                        <SelectContent className="max-h-60">
                          {roles.map((r) => (
                            <SelectItem key={r.id} value={r.id}>
                              {r.title}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    {permRole && (
                      <PermissionsDisplay
                        roleId={permRole.id}
                        roleTitle={permRole.title}
                        canUpdateRolePerms={canUpdateRolePerms}
                        onSaved={(updated) => {
                          const count = updated.reduce(
                            (s: number, m: any) =>
                              s + m.permissions.filter((p: any) => p.is_allowed).length,
                            0
                          );
                          setPermCountMap((prev) =>
                            permRole ? { ...prev, [permRole.id]: count } : prev
                          );
                        }}
                      />
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </PermissionBoundary>
  );
}
