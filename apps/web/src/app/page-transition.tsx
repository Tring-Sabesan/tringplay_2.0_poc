import { ViewTransition } from "react";

import { NAV_TRANSITION } from "@/app/nav-transition";

/**
 * Animates a page in and out. Used by each route group's `template.tsx` (templates remount on every
 * navigation, layouts do not), so every page transitions without wrapping pages one by one.
 */
export function PageTransition({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <ViewTransition enter={NAV_TRANSITION} exit={NAV_TRANSITION} default="none">
      <div>{children}</div>
    </ViewTransition>
  );
}
