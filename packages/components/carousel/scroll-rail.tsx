"use client";

import { useScrollRail } from "@tringplay/hooks";
import { cn } from "@tringplay/utilities";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { SectionHeader } from "@tringplay/components/common";

import type { ReactNode } from "react";

type ScrollRailProps = {
  title: string;
  subtitle?: string;
  live?: boolean;
  /** Tailwind classes that size the grid columns of the rail. */
  columns: string;
  children: ReactNode;
};

export function ScrollRail({
  title,
  subtitle,
  live,
  columns,
  children,
}: Readonly<ScrollRailProps>) {
  const { ref, prev, next } = useScrollRail();
  return (
    <section className="py-7 rail-edge:py-4 rail-roomy:py-5">
      <div className="mx-auto max-w-[1440px] px-[clamp(16px,3vw,44px)]">
        <SectionHeader title={title} subtitle={subtitle} live={live} onPrev={prev} onNext={next} />
        <div className="group/rail relative">
          <div
            ref={ref}
            className={cn(
              "grid snap-x snap-mandatory auto-cols-[72%] grid-flow-col gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none] sm:auto-cols-auto rail-edge:gap-2.5 rail-roomy:-my-3 rail-roomy:gap-3 rail-roomy:py-3 [&::-webkit-scrollbar]:hidden [&>*]:snap-start",
              columns,
            )}
          >
            {children}
          </div>
          {/* Prime style: tall arrows on the rail edges, shown while the rail is hovered. */}
          <button
            type="button"
            onClick={prev}
            aria-label={`Scroll ${title} left`}
            className="absolute top-0 -left-[clamp(16px,3vw,44px)] z-10 hidden h-[calc(100%-2.5rem)] w-10 cursor-pointer place-items-center bg-linear-to-r from-background/90 to-transparent opacity-0 transition-opacity group-hover/rail:opacity-100 focus-visible:opacity-100 sm:rail-edge:grid"
          >
            <ChevronLeft className="size-7" />
          </button>
          <button
            type="button"
            onClick={next}
            aria-label={`Scroll ${title} right`}
            className="absolute top-0 -right-[clamp(16px,3vw,44px)] z-10 hidden h-[calc(100%-2.5rem)] w-10 cursor-pointer place-items-center bg-linear-to-l from-background/90 to-transparent opacity-0 transition-opacity group-hover/rail:opacity-100 focus-visible:opacity-100 sm:rail-edge:grid"
          >
            <ChevronRight className="size-7" />
          </button>
        </div>
      </div>
    </section>
  );
}
