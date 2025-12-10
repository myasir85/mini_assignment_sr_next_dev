// src/hooks/use-auth-session.ts
"use client";

import { useSession } from "next-auth/react";
import type { Module } from "@/types/auth.types";

export function useAuthSession() {
  const { data: session, status } = useSession();

  const hasPermission = (route: string): boolean => {
    if (!session?.permissions) return false;
    
    return session.permissions.some((mod: Module) =>
      mod.permissions?.some(
        (p) => p.is_allowed && (p.route === route || route.startsWith(p.route))
      )
    );
  };

  const getMenuPermissions = () => {
    if (!session?.permissions) return [];
    
    const menuItems: any[] = [];
    session.permissions.forEach((module: Module) => {
      const allowed = module.permissions?.filter(
        (p) => p.is_Show_in_menu && p.is_allowed
      );
      if (allowed?.length) {
        menuItems.push({
          module_name: module.module_name,
          module_slug: module.module_slug,
          permissions: allowed,
        });
      }
    });

    return menuItems;
  };

  return {
    user: session?.user ?? null,
    permissions: session?.permissions ?? [],
    loading: status === "loading",
    hasPermission,
    getMenuPermissions,
  };
}
