"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Users,
  Boxes,
  ShieldCheck,
  Shield,
  ChevronRight,
} from "lucide-react";

import PermissionGate from "@/components/permission-gate";
import { ADMIN_LINK_PERM } from "@/rbac/link-permissions";
import { useUnsavedChanges } from "@/contexts/UnsavedChangesContext";

const ICONS = {
  LayoutDashboard,
  Users,
  Boxes,
  ShieldCheck,
  Shield,
} as const;

type IconName = keyof typeof ICONS;

export const nav = [
  { href: "/dashboard/dashboard", label: "Dashboard", icon: "LayoutDashboard" as IconName },
];

export const nav_admin = [
  { href: "/dashboard/modules", label: "Modules", icon: "Boxes" as IconName },
  { href: "/dashboard/permissions", label: "Permissions", icon: "ShieldCheck" as IconName },
  { href: "/dashboard/roles", label: "Roles", icon: "Shield" as IconName },
  { href: "/dashboard/users", label: "Users", icon: "Users" as IconName },
];

function IconByName({ name, className }: { name: IconName; className?: string }) {
  const I = ICONS[name] ?? ICONS.LayoutDashboard;
  return <I className={className} />;
}

type Props = { collapsed?: boolean };

export default function Sidebar({ collapsed = false }: Props) {
  const pathname = usePathname();
  const { hasUnsavedChanges } = useUnsavedChanges();

  const handleNavigation = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (hasUnsavedChanges) {
      e.preventDefault();
      const shouldLeave = window.confirm(
        "You have unsaved changes, do you really want to leave?"
      );
      if (shouldLeave) {
        window.location.href = href;
      }
    }
  };

  const NavLink = ({ href, label, icon, active }: { href: string; label: string; icon: IconName; active: boolean }) => (
    <Link
      href={href}
      onClick={(e) => handleNavigation(e, href)}
      className={cn(
        "group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200",
        active 
          ? "bg-white/20 text-white shadow-sm" 
          : "text-white/70 hover:bg-white/10 hover:text-white",
        collapsed && "justify-center px-2"
      )}
    >
      <IconByName 
        name={icon} 
        className={cn(
          "h-5 w-5 shrink-0 transition-colors",
          active ? "text-white" : "text-white/70 group-hover:text-white"
        )} 
      />
      {!collapsed && (
        <>
          <span className="flex-1 truncate">{label}</span>
          {active && <ChevronRight className="h-4 w-4 text-white/70" />}
        </>
      )}
    </Link>
  );

  return (
    <div
      className={cn(
        "flex h-full min-h-0 flex-col bg-gradient-to-b from-violet-900 via-purple-900 to-fuchsia-900",
        collapsed ? "w-20" : "w-72"
      )}
    >
      {/* Header */}
      <div className={cn("px-4 py-6 border-b border-white/10", collapsed && "px-2")}>
        <div className={cn("flex items-center gap-3", collapsed && "justify-center")}>
          <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-violet-500 via-purple-500 to-fuchsia-500 flex items-center justify-center shadow-lg shadow-purple-500/50">
            <Shield className="h-6 w-6 text-white" />
          </div>
          {!collapsed && (
            <div>
              <h1 className="text-lg font-bold bg-gradient-to-r from-white to-purple-200 bg-clip-text text-transparent">RBAC Panel</h1>
              <p className="text-xs text-purple-300">Admin Dashboard</p>
            </div>
          )}
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 overflow-y-auto">
        {/* Main Navigation */}
        <div className="mb-6">
          <p className={cn(
            "text-xs font-semibold text-white/40 uppercase tracking-wider mb-3",
            collapsed ? "text-center" : "px-3"
          )}>
            {collapsed ? "•" : "Main"}
          </p>
          <ul className="space-y-1">
            {nav.map(({ href, label, icon }) => {
              const active = pathname?.startsWith(href);
              const perm = ADMIN_LINK_PERM[href];

              if (perm) {
                return (
                  <li key={href}>
                    <PermissionGate route={perm} fallback={null}>
                      <NavLink href={href} label={label} icon={icon} active={active} />
                    </PermissionGate>
                  </li>
                );
              }
              return (
                <li key={href}>
                  <NavLink href={href} label={label} icon={icon} active={active} />
                </li>
              );
            })}
          </ul>
        </div>

        {/* Admin Navigation */}
        <div>
          <p className={cn(
            "text-xs font-semibold text-white/40 uppercase tracking-wider mb-3",
            collapsed ? "text-center" : "px-3"
          )}>
            {collapsed ? "•" : "Administration"}
          </p>
          <ul className="space-y-1">
            {nav_admin.map(({ href, label, icon }) => {
              const active = pathname?.startsWith(href);
              const perm = ADMIN_LINK_PERM[href];

              if (perm) {
                return (
                  <li key={href}>
                    <PermissionGate route={perm} fallback={null}>
                      <NavLink href={href} label={label} icon={icon} active={active} />
                    </PermissionGate>
                  </li>
                );
              }
              return (
                <li key={href}>
                  <NavLink href={href} label={label} icon={icon} active={active} />
                </li>
              );
            })}
          </ul>
        </div>
      </nav>

      {/* Footer */}
      <div className={cn(
        "px-4 py-4 border-t border-white/10 text-xs text-white/40",
        collapsed && "text-center px-2"
      )}>
        {collapsed ? "©" : "© 2025 RBAC System"}
      </div>
    </div>
  );
}
