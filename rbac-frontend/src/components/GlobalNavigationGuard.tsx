// src/components/GlobalNavigationGuard.tsx
"use client";

import * as React from "react";
import { usePathname, useRouter } from "next/navigation";
import { useUnsavedChanges } from "@/contexts/UnsavedChangesContext";

let isNavigationConfirmed = false;

export function GlobalNavigationGuard() {
  const pathname = usePathname();
  const router = useRouter();
  const { hasUnsavedChanges } = useUnsavedChanges();

  React.useEffect(() => {
    const handlePopState = (e: PopStateEvent) => {
      if (hasUnsavedChanges && !isNavigationConfirmed) {
        e.preventDefault();
        
        const shouldLeave = window.confirm('You have unsaved changes, do you really want to leave?');
        if (shouldLeave) {
          isNavigationConfirmed = true;
          window.history.back();
        } else {
          window.history.pushState(null, '', pathname);
        }
      }
    };

    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasUnsavedChanges) {
        e.preventDefault();
        e.returnValue = '';
        return '';
      }
    };

    window.addEventListener('popstate', handlePopState);
    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [hasUnsavedChanges, pathname]);

  React.useEffect(() => {
    const originalPush = router.push;
    
    router.push = function(url: string, options?: any) {
      if (hasUnsavedChanges && !isNavigationConfirmed) {
        const shouldLeave = window.confirm('You have unsaved changes, do you really want to leave?');
        if (shouldLeave) {
          isNavigationConfirmed = true;
          return originalPush.call(this, url, options);
        }
        return Promise.resolve();
      }
      return originalPush.call(this, url, options);
    };

    return () => {
      router.push = originalPush;
    };
  }, [hasUnsavedChanges, router]);

  return null;
}
