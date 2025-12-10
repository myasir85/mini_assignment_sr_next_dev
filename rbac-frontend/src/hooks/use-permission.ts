// src/hooks/use-permission.ts
import { useAuthSession } from "./use-auth-session";

/** Return true/false for a given route permission */
export function useHasPermission(route: string) {
  const { hasPermission } = useAuthSession();
  return hasPermission(route);
}
