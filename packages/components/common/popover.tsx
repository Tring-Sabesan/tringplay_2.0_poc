"use client";

import { cn } from "@tringplay/utilities";
import { useEffect, useRef, useState } from "react";

import type { ReactNode } from "react";

/**
 * A small dropdown built on `<details>`: opens on click, closes on outside click, Escape or when
 * `children` calls `close`. The trigger is the visible button; `label` is its accessible name.
 */
export function Popover({
  label,
  trigger,
  children,
  className,
  triggerClassName,
}: Readonly<{
  label: string;
  trigger: ReactNode;
  children: (close: () => void) => ReactNode;
  className?: string;
  triggerClassName?: string;
}>) {
  const ref = useRef<HTMLDetailsElement>(null);
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  useEffect(() => {
    const onPointerDown = (e: PointerEvent) => {
      const el = ref.current;
      if (el && e.target instanceof Node && !el.contains(e.target)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <details
      ref={ref}
      open={open}
      onToggle={(e) => setOpen(e.currentTarget.open)}
      className="relative"
    >
      <summary
        aria-label={label}
        className={cn(
          "grid cursor-pointer list-none place-items-center [&::-webkit-details-marker]:hidden",
          triggerClassName,
        )}
      >
        {trigger}
      </summary>
      <div
        className={cn(
          "absolute top-full right-0 z-30 mt-2 w-72 rounded-xl border border-border bg-popover p-1.5 text-popover-foreground shadow-lg",
          className,
        )}
      >
        {children(close)}
      </div>
    </details>
  );
}
