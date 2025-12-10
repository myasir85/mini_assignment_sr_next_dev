# CRUD Implementation Guide

## ✅ Completed

### Form Components Created
1. **UserForm** (`src/components/users/user-form.tsx`)
   - Create/Edit users
   - Fields: name, email, roleId, password
   
2. **RoleForm** (`src/components/roles/role-form.tsx`)
   - Create/Edit roles
   - Fields: title, slug

3. **PermissionForm** (`src/components/permissions/permission-form.tsx`)
   - Create/Edit permissions
   - Fields: moduleId, title, slug, description

4. **ModuleForm** (`src/components/modules/module-form.tsx`)
   - Create/Edit modules
   - Fields: title, slug, description

### UI Components Copied
- `label.tsx` - Form labels
- `select.tsx` - Dropdown selects
- `dialog.tsx` - Modal dialogs

## 🔄 Implementation Pattern (from frontend folder)

Each page follows this structure:

### 1. State Management
```tsx
const [users, setUsers] = useState<UserRow[]>([]);
const [loading, setLoading] = useState(true);
const [page, setPage] = useState(1);
const limit = 5; // Max 5 items per page
const [pagination, setPagination] = useState<any | null>(null);

// Dialog states
const [editing, setEditing] = useState<UserRow | null>(null);
const [openCreate, setOpenCreate] = useState(false);
const [openEdit, setOpenEdit] = useState(false);
```

### 2. CRUD Operations
```tsx
// CREATE
async function handleCreate(data: UserInput) {
  await createUser(data);
  await refetchPage();
  setOpenCreate(false);
}

// EDIT OPEN
async function openEditDialog(id: string) {
  const u = await getUserById(id);
  setEditing(u);
  setOpenEdit(true);
}

// UPDATE
async function handleUpdate(data: UserInput) {
  await updateUser({ id: editing.id, ...data });
  await refetchPage();
  setOpenEdit(false);
}

// DELETE
async function handleDelete(id: string) {
  await deleteUser(id);
  await refetchPage();
}
```

### 3. Dialog Structure
```tsx
{/* Create Dialog - in header */}
<Dialog open={openCreate} onOpenChange={setOpenCreate}>
  <DialogTrigger asChild>
    <Button onClick={() => setOpenCreate(true)}>
      <Plus /> Add User
    </Button>
  </DialogTrigger>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Create New User</DialogTitle>
    </DialogHeader>
    <UserForm
      mode="create"
      onSubmit={handleCreate}
      onCancel={() => setOpenCreate(false)}
    />
  </DialogContent>
</Dialog>

{/* Edit Dialog - per row */}
<Dialog open={openEdit && editing?.id === u.id} onOpenChange={(o) => !o && setOpenEdit(false)}>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Edit User</DialogTitle>
    </DialogHeader>
    <UserForm
      mode="edit"
      initial={editing}
      onSubmit={handleUpdate}
      onCancel={() => setOpenEdit(false)}
    />
  </DialogContent>
</Dialog>
```

### 4. Actions Menu (per row)
```tsx
<DropdownMenu>
  <DropdownMenuTrigger asChild>
    <Button variant="ghost" size="icon">
      <MoreHorizontal />
    </Button>
  </DropdownMenuTrigger>
  <DropdownMenuContent align="end">
    <DropdownMenuItem onClick={() => openEditDialog(u.id)}>
      <Pencil /> Edit
    </DropdownMenuItem>
    <DropdownMenuItem onClick={() => handleDelete(u.id)}>
      <Trash2 /> Delete
    </DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>
```

### 5. Pagination (limit 5)
```tsx
const limit = 5;

// Fetch with pagination
const { rows, pagination: pg } = await listUsers(page, limit);

// Pagination UI
<div className="flex items-center justify-between mt-4">
  <div>Showing {start} to {end} of {total}</div>
  <div className="flex gap-2">
    <Button disabled={!hasPrev} onClick={() => setPage(p => p - 1)}>
      <ChevronLeft /> Previous
    </Button>
    {Array.from({ length: totalPages }, (_, i) => i + 1).map(pg => (
      <Button
        key={pg}
        variant={pg === page ? "default" : "outline"}
        onClick={() => setPage(pg)}
      >
        {pg}
      </Button>
    ))}
    <Button disabled={!hasNext} onClick={() => setPage(p => p + 1)}>
      Next <ChevronRight />
    </Button>
  </div>
</div>
```

## 📝 Pages to Update

All 4 pages need complete rewrite with:
1. ✅ Pagination (limit 5 per page)
2. ✅ Create dialog with form
3. ✅ Edit dialog with form (opens per row)
4. ✅ Delete functionality
5. ✅ Actions dropdown menu
6. ✅ Loading states
7. ✅ Error handling

### Files to Update
- `src/app/dashboard/users/page.tsx`
- `src/app/dashboard/roles/page.tsx`
- `src/app/dashboard/permissions/page.tsx`
- `src/app/dashboard/modules/page.tsx`

## 🚀 Next Steps

Due to file size (700+ lines each), these pages need to be completely rewritten.
The implementation will follow the exact pattern from `d:\parent\frontend\src\app\dashboard\users\page.tsx`.
