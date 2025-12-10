"use client";

import * as React from "react";
import { toast } from "react-toastify";
import {
  Search,
  Pencil,
  Trash2,
  Plus,
  ChevronLeft,
  ChevronRight,
  MoreHorizontal,
  FileX2,
  Key,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardContent, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import PermissionBoundary from "@/components/permission-boundary";
import PermissionForm, { PermissionInput, PermissionRow, ModuleOption } from "@/components/permissions/permission-form";
import {
  listPermissions,
  createPermission,
  updatePermission,
  deletePermission,
  getPermissionById,
} from "@/lib/permissions.api";
import { listModules } from "@/lib/modules.api";
import { ENTITY_PERMS } from "@/rbac/permissions-map";
import { useHasPermission } from "@/hooks/use-permission";

export default function PermissionsPage() {
  const [query, setQuery] = React.useState("");
  const [permissions, setPermissions] = React.useState<PermissionRow[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  // Pagination
  const [page, setPage] = React.useState(1);
  const limit = 5;
  const [totalCount, setTotalCount] = React.useState(0);

  // Modules for dropdown
  const [moduleOptions, setModuleOptions] = React.useState<ModuleOption[]>([]);

  // Dialogs
  const [editing, setEditing] = React.useState<PermissionRow | null>(null);
  const [openCreate, setOpenCreate] = React.useState(false);
  const [openEdit, setOpenEdit] = React.useState(false);

  // RBAC
  const canList = useHasPermission(ENTITY_PERMS.permissions?.list);
  const canCreate = useHasPermission(ENTITY_PERMS.permissions?.create);
  const canUpdate = useHasPermission(ENTITY_PERMS.permissions?.update);
  const canDelete = useHasPermission(ENTITY_PERMS.permissions?.delete);

  // Fetch data
  React.useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        setError(null);

        // Fetch modules
        try {
          const modulesRes = await listModules(1, 100);
          setModuleOptions(modulesRes.rows.map((m: any) => ({ id: m.id, title: m.title })));
        } catch (e) {
          console.error("Failed to load modules:", e);
        }

        // Fetch permissions
        const res = await listPermissions({ page, limit });
        setPermissions(
          res.rows.map((p: any) => ({
            id: p.id,
            moduleId: p.moduleId,
            title: p.title,
            slug: p.slug,
            description: p.description,
            is_active: p.is_active,
          }))
        );
        setTotalCount(res.pagination?.total ?? res.rows.length);
      } catch (e: any) {
        console.error(e);
        setError(e?.message || "Failed to load permissions");
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [page, query]);

  // Refetch helper
  const refetchPage = async () => {
    const res = await listPermissions({ page, limit });
    setPermissions(
      res.rows.map((p: any) => ({
        id: p.id,
        moduleId: p.moduleId,
        title: p.title,
        slug: p.slug,
        description: p.description,
        is_active: p.is_active,
      }))
    );
    setTotalCount(res.pagination?.total ?? res.rows.length);
  };

  // CREATE
  async function handleCreate(data: PermissionInput) {
    try {
      await createPermission({
        moduleId: data.moduleId,
        title: data.title.trim(),
        slug: data.slug.trim(),
        description: data.description?.trim(),
      });
      toast.success("Permission created");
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
      const p = await getPermissionById(id);
      setEditing({
        id: p.id,
        moduleId: p.moduleId,
        title: p.title,
        slug: p.slug,
        description: p.description,
        is_active: p.is_active ?? true,
      });
      setOpenEdit(true);
    } catch (e: any) {
      console.error(e);
      toast.error(e?.response?.data?.message || "Failed to open permission");
    }
  }

  // UPDATE
  async function handleUpdate(data: PermissionInput) {
    if (!editing?.id) return;
    try {
      await updatePermission({
        id: editing.id,
        moduleId: data.moduleId,
        title: data.title.trim(),
        slug: data.slug.trim(),
        description: data.description?.trim(),
      });
      toast.success("Permission updated");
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
    if (!confirm("Are you sure you want to delete this permission?")) return;
    try {
      await deletePermission(id);
      toast.success("Permission deleted");
      await refetchPage();
    } catch (e: any) {
      console.error(e);
      toast.error(e?.response?.data?.message || "Delete failed");
    }
  }

  // Get module title by id
  const getModuleTitle = (moduleId: string) => {
    const module = moduleOptions.find(m => m.id === moduleId);
    return module?.title || "—";
  };

  // Pagination calculations
  const totalPages = Math.ceil(totalCount / limit) || 1;
  const hasPrev = page > 1;
  const hasNext = page < totalPages;
  const pagStart = totalCount === 0 ? 0 : (page - 1) * limit + 1;
  const pagEnd = totalCount === 0 ? 0 : Math.min(page * limit, totalCount);

  return (
    <PermissionBoundary screen="/dashboard/permissions" mode="block">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold">Permissions</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Manage system permissions
            </p>
          </div>

          <Button
            className="gap-2 w-full sm:w-auto"
            onClick={() => setOpenCreate(true)}
            disabled={!canCreate}
          >
            <Plus className="h-4 w-4" />
            Add Permission
          </Button>
        </div>

        {/* Create Dialog */}
        <Dialog open={openCreate} onOpenChange={setOpenCreate}>
          <DialogContent className="max-h-[85vh] overflow-auto">
            <DialogHeader>
              <DialogTitle>Create New Permission</DialogTitle>
            </DialogHeader>
            <PermissionForm
              mode="create"
              modules={moduleOptions}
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
              <DialogTitle>Edit Permission</DialogTitle>
            </DialogHeader>
            <PermissionForm
              mode="edit"
              modules={moduleOptions}
              initial={editing ?? undefined}
              submitLabel="Update"
              onCancel={() => { setOpenEdit(false); setEditing(null); }}
              onSubmit={handleUpdate}
            />
          </DialogContent>
        </Dialog>

        <Card className="shadow-sm">
          <CardHeader className="space-y-3">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <CardTitle className="text-xl sm:text-2xl">All Permissions</CardTitle>
              <div className="relative w-full sm:w-[300px]">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={query}
                  onChange={(e) => { setQuery(e.target.value); setPage(1); }}
                  placeholder="Search permissions..."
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
                    <TableHead>Permission</TableHead>
                    <TableHead>Slug</TableHead>
                    <TableHead>Module</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={5} className="p-8 text-center text-muted-foreground">
                        Loading permissions…
                      </TableCell>
                    </TableRow>
                  ) : error ? (
                    <TableRow>
                      <TableCell colSpan={5} className="p-8 text-center text-red-500">
                        {error}
                      </TableCell>
                    </TableRow>
                  ) : permissions.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="p-8 text-center text-muted-foreground">
                        <div className="flex flex-col items-center justify-center gap-3">
                          <Avatar className="h-16 w-16 border border-dashed border-muted-foreground/30 bg-muted/40">
                            <AvatarFallback>
                              <FileX2 className="h-7 w-7 text-muted-foreground" />
                            </AvatarFallback>
                          </Avatar>
                          <div className="text-sm font-medium">No permissions found</div>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : (
                    permissions.map((p) => (
                      <TableRow key={p.id} className="hover:bg-muted/30">
                        <TableCell className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className="grid h-10 w-10 place-items-center rounded-full bg-primary/15">
                              <Key className="h-5 w-5 text-primary" />
                            </div>
                            <div className="font-medium">{p.title}</div>
                          </div>
                        </TableCell>
                        <TableCell className="px-4 py-3">
                          <Badge variant="outline">{p.slug}</Badge>
                        </TableCell>
                        <TableCell className="px-4 py-3">
                          <Badge variant="secondary">{getModuleTitle(p.moduleId)}</Badge>
                        </TableCell>
                        <TableCell className="px-4 py-3">
                          <Badge className={cn("capitalize", p.is_active ? "bg-green-600" : "bg-gray-400")}>
                            {p.is_active ? "active" : "inactive"}
                          </Badge>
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
                                <DropdownMenuItem className="gap-2" onClick={() => openEditDialog(p.id)}>
                                  <Pencil className="h-4 w-4" />
                                  Edit
                                </DropdownMenuItem>
                              )}
                              {canDelete && (
                                <DropdownMenuItem
                                  className="gap-2 text-destructive focus:text-destructive"
                                  onClick={() => handleDelete(p.id)}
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
                Showing {pagStart} to {pagEnd} of {totalCount} permissions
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
      </div>
    </PermissionBoundary>
  );
}
