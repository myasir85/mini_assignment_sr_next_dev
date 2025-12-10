// src/rbac/permissions-map.ts

/** CRUD + extras for each admin entity */
export const ENTITY_PERMS = {
  modules: {
    list:   "modules/getAll",
    create: "modules/create",
    read:   "modules/getById",
    update: "modules/update",
    delete: "modules/delete",
  },
  permissions: {
    list:   "permissions/getAll",
    create: "permissions/create",
    read:   "permissions/getById",
    update: "permissions/update",
    delete: "permissions/delete",
  },
  roles: {
    list:   "roles/getAll",
    create: "roles/create",
    read:   "roles/getById",
    update: "roles/update",
    delete: "roles/delete",
    extras: {
      getRolePerms:   "roles/getAllPermissionsByRoleId",
      updateRolePerms:"roles/updatePermissionsAccessByRoleId",
    },
  },
  users: {
    list:   "users/getAll",
    create: "users/create",
    read:   "users/getById",
    update: "users/update",
    delete: "users/delete",
  },
} as const;

/** Page-level required permissions (guards for pages/routes) */
export const SCREEN_PERM: Record<string, string> = {
  // Modules
  "/dashboard/modules":                 ENTITY_PERMS.modules.list,
  "/dashboard/modules/create":          ENTITY_PERMS.modules.create,
  "/dashboard/modules/[id]":            ENTITY_PERMS.modules.read,
  "/dashboard/modules/[id]/edit":       ENTITY_PERMS.modules.update,

  // Permissions
  "/dashboard/permissions":             ENTITY_PERMS.permissions.list,
  "/dashboard/permissions/create":      ENTITY_PERMS.permissions.create,
  "/dashboard/permissions/[id]":        ENTITY_PERMS.permissions.read,
  "/dashboard/permissions/[id]/edit":   ENTITY_PERMS.permissions.update,

  // Roles
  "/dashboard/roles":                   ENTITY_PERMS.roles.list,
  "/dashboard/roles/create":            ENTITY_PERMS.roles.create,
  "/dashboard/roles/[id]":              ENTITY_PERMS.roles.read,
  "/dashboard/roles/[id]/edit":         ENTITY_PERMS.roles.update,
  "/dashboard/roles/[id]/permissions":  ENTITY_PERMS.roles.extras.getRolePerms,
  "/dashboard/roles/[id]/permissions/edit": ENTITY_PERMS.roles.extras.updateRolePerms,

  // Users
  "/dashboard/users":                   ENTITY_PERMS.users.list,
  "/dashboard/users/create":            ENTITY_PERMS.users.create,
  "/dashboard/users/[id]":              ENTITY_PERMS.users.read,
  "/dashboard/users/[id]/edit":         ENTITY_PERMS.users.update,
};
