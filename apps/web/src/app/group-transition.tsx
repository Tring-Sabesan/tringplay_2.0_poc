"use client";

import { useSelectedLayoutSegment } from "next/navigation";
import { ViewTransition } from "react";

import { NAV_TRANSITION } from "@/app/nav-transition";

/**
 * Animates moves between route groups ((main), (auth), (player)). The root layout never remounts,
 * so the active group is the key: when it changes, the old group animates out and the new one in.
 * Moves inside a group are animated by that group's `template.tsx` (see page-transition.tsx).
 */
export function GroupTransition({ children }: Readonly<{ children: React.ReactNode }>) {
  const group = useSelectedLayoutSegment() ?? "root";
  return (
    <ViewTransition key={group} enter={NAV_TRANSITION} exit={NAV_TRANSITION} default="none">
      <div>{children}</div>
    </ViewTransition>
  );
}
