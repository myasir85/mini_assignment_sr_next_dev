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
  Box,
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
import ModuleForm, { ModuleInput, ModuleRow } from "@/components/modules/module-form";
import {
  listModules,
  createModule,
  updateModule,
  deleteModule,
  getModuleById,
} from "@/lib/modules.api";
import { ENTITY_PERMS } from "@/rbac/permissions-map";
import { useHasPermission } from "@/hooks/use-permission";

export default function ModulesPage() {
  const [query, setQuery] = React.useState("");
  const [modules, setModules] = React.useState<ModuleRow[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  // Pagination
  const [page, setPage] = React.useState(1);
  const limit = 5;
  const [totalCount, setTotalCount] = React.useState(0);

  // Dialogs
  const [editing, setEditing] = React.useState<ModuleRow | null>(null);
  const [openCreate, setOpenCreate] = React.useState(false);
  const [openEdit, setOpenEdit] = React.useState(false);

  // RBAC
  const canList = useHasPermission(ENTITY_PERMS.modules?.list);
  const canCreate = useHasPermission(ENTITY_PERMS.modules?.create);
  const canUpdate = useHasPermission(ENTITY_PERMS.modules?.update);
  const canDelete = useHasPermission(ENTITY_PERMS.modules?.delete);

  // Fetch data
  React.useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        setError(null);
        const res = await listModules(page, limit, query || undefined);
        setModules(
          res.rows.map((m: any) => ({
            id: m.id,
            title: m.title,
            slug: m.slug,
            description: m.description,
            is_active: m.is_active,
            created_at: m.created_at,
            updated_at: m.updated_at,
          }))
        );
        setTotalCount(res.pagination?.total ?? res.rows.length);
      } catch (e: any) {
        console.error(e);
        setError(e?.message || "Failed to load modules");
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [page, query]);

  // Refetch helper
  const refetchPage = async () => {
    const res = await listModules(page, limit, query || undefined);
    setModules(
      res.rows.map((m: any) => ({
        id: m.id,
        title: m.title,
        slug: m.slug,
        description: m.description,
        is_active: m.is_active,
        created_at: m.created_at,
        updated_at: m.updated_at,
      }))
    );
    setTotalCount(res.pagination?.total ?? res.rows.length);
  };

  // CREATE
  async function handleCreate(data: ModuleInput) {
    try {
      await createModule({
        title: data.title.trim(),
        slug: data.slug.trim(),
        description: data.description?.trim(),
      });
      toast.success("Module created");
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
      const m = await getModuleById(id);
      setEditing({
        id: m.id,
        title: m.title,
        slug: m.slug,
        description: m.description,
        is_active: m.is_active,
        created_at: m.created_at,
        updated_at: m.updated_at,
      });
      setOpenEdit(true);
    } catch (e: any) {
      console.error(e);
      toast.error(e?.response?.data?.message || "Failed to open module");
    }
  }

  // UPDATE
  async function handleUpdate(data: ModuleInput) {
    if (!editing?.id) return;
    try {
      await updateModule({
        id: editing.id,
        title: data.title.trim(),
        slug: data.slug.trim(),
        description: data.description?.trim(),
      });
      toast.success("Module updated");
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
    if (!confirm("Are you sure you want to delete this module?")) return;
    try {
      await deleteModule(id);
      toast.success("Module deleted");
      await refetchPage();
    } catch (e: any) {
      console.error(e);
      toast.error(e?.response?.data?.message || "Delete failed");
    }
  }

  // Pagination calculations
  const totalPages = Math.ceil(totalCount / limit) || 1;
  const hasPrev = page > 1;
  const hasNext = page < totalPages;
  const pagStart = totalCount === 0 ? 0 : (page - 1) * limit + 1;
  const pagEnd = totalCount === 0 ? 0 : Math.min(page * limit, totalCount);

  return (
    <PermissionBoundary screen="/dashboard/modules" mode="block">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold">Modules</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Manage system modules
            </p>
          </div>

          <Button
            className="gap-2 w-full sm:w-auto"
            onClick={() => setOpenCreate(true)}
            disabled={!canCreate}
          >
            <Plus className="h-4 w-4" />
            Add Module
          </Button>
        </div>

        {/* Create Dialog */}
        <Dialog open={openCreate} onOpenChange={setOpenCreate}>
          <DialogContent className="max-h-[85vh] overflow-auto">
            <DialogHeader>
              <DialogTitle>Create New Module</DialogTitle>
            </DialogHeader>
            <ModuleForm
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
              <DialogTitle>Edit Module</DialogTitle>
            </DialogHeader>
            <ModuleForm
              mode="edit"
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
              <CardTitle className="text-xl sm:text-2xl">All Modules</CardTitle>
              <div className="relative w-full sm:w-[300px]">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={query}
                  onChange={(e) => { setQuery(e.target.value); setPage(1); }}
                  placeholder="Search modules..."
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
                    <TableHead>Module</TableHead>
                    <TableHead>Slug</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={5} className="p-8 text-center text-muted-foreground">
                        Loading modules…
                      </TableCell>
                    </TableRow>
                  ) : error ? (
                    <TableRow>
                      <TableCell colSpan={5} className="p-8 text-center text-red-500">
                        {error}
                      </TableCell>
                    </TableRow>
                  ) : modules.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="p-8 text-center text-muted-foreground">
                        <div className="flex flex-col items-center justify-center gap-3">
                          <Avatar className="h-16 w-16 border border-dashed border-muted-foreground/30 bg-muted/40">
                            <AvatarFallback>
                              <FileX2 className="h-7 w-7 text-muted-foreground" />
                            </AvatarFallback>
                          </Avatar>
                          <div className="text-sm font-medium">No modules found</div>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : (
                    modules.map((m) => (
                      <TableRow key={m.id} className="hover:bg-muted/30">
                        <TableCell className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className="grid h-10 w-10 place-items-center rounded-full bg-primary/15">
                              <Box className="h-5 w-5 text-primary" />
                            </div>
                            <div className="font-medium">{m.title}</div>
                          </div>
                        </TableCell>
                        <TableCell className="px-4 py-3">
                          <Badge variant="outline">{m.slug}</Badge>
                        </TableCell>
                        <TableCell className="px-4 py-3 text-muted-foreground">
                          {m.description || "—"}
                        </TableCell>
                        <TableCell className="px-4 py-3">
                          <Badge className={cn("capitalize", m.is_active ? "bg-green-600" : "bg-gray-400")}>
                            {m.is_active ? "active" : "inactive"}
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
                                <DropdownMenuItem className="gap-2" onClick={() => openEditDialog(m.id)}>
                                  <Pencil className="h-4 w-4" />
                                  Edit
                                </DropdownMenuItem>
                              )}
                              {canDelete && (
                                <DropdownMenuItem
                                  className="gap-2 text-destructive focus:text-destructive"
                                  onClick={() => handleDelete(m.id)}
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
                Showing {pagStart} to {pagEnd} of {totalCount} modules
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
