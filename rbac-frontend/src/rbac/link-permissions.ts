// src/rbac/link-permissions.ts
import { ENTITY_PERMS } from "./permissions-map";

/** Sidebar links -> required LIST permission */
export const ADMIN_LINK_PERM: Record<string, string> = {
  // Admin navigation items
  "/dashboard/modules":    ENTITY_PERMS.modules.list,
  "/dashboard/permissions": ENTITY_PERMS.permissions.list,
  "/dashboard/roles":      ENTITY_PERMS.roles.list,
  "/dashboard/users":      ENTITY_PERMS.users.list,
};
