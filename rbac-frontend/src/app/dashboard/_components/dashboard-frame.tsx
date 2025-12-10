"use client";

import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import Sidebar from "@/components/sidebar";
import Topbar from "@/components/topbar";
import { Spinner } from "@/components/ui/spinner";
import { GlobalNavigationGuard } from "@/components/GlobalNavigationGuard";
import { cn } from "@/lib/utils";

export default function DashboardFrame({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [routeLoading, setRouteLoading] = useState(false);
  const [prevPath, setPrevPath] = useState(pathname);

  // Route change detection
  useEffect(() => {
    if (pathname !== prevPath) {
      setRouteLoading(true);
      setPrevPath(pathname);
      const timer = setTimeout(() => setRouteLoading(false), 300);
      return () => clearTimeout(timer);
    }
  }, [pathname, prevPath]);

  // Close mobile drawer on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  return (
    <div className="flex h-screen overflow-hidden">
      <GlobalNavigationGuard />

      {/* Desktop sidebar */}
      <aside
        className={cn(
          "hidden lg:flex flex-col transition-all duration-300",
          collapsed ? "w-20" : "w-72"
        )}
      >
        <Sidebar collapsed={collapsed} />
      </aside>

      {/* Mobile drawer backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Mobile drawer */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-72 transform transition-transform duration-300 lg:hidden",
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <Sidebar collapsed={false} />
      </aside>

      {/* Main content area */}
      <div className="flex flex-1 flex-col min-w-0 overflow-hidden">
        <Topbar
          onMenuClick={() => setMobileOpen(true)}
          onToggleSidebar={() => setCollapsed(!collapsed)}
          collapsed={collapsed}
        />

        <main className="flex-1 overflow-y-auto p-4 md:p-6 relative">
          {children}
        </main>
      </div>
    </div>
  );
}
