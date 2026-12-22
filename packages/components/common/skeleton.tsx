import { cn } from "@tringplay/utilities";

/**
 * Loading placeholders. Content that has a known shape (rails, hero, details) loads as a skeleton of
 * that shape, so the page does not jump when the data arrives. The player, which has no shape to
 * preview, uses `Spinner`. Both announce "Loading" to screen readers; the pulse and spin stop under
 * reduced motion (the shapes stay).
 */
export function Skeleton({ className }: Readonly<{ className?: string }>) {
  return (
    <div
      aria-hidden="true"
      className={cn("rounded-md bg-secondary/70 motion-safe:animate-pulse", className)}
    />
  );
}

/** A rail: heading bar and a row of poster-shaped cards, matching `ScrollRail`'s columns. */
export function RailSkeleton({
  label,
  portrait = false,
}: Readonly<{ label: string; portrait?: boolean }>) {
  return (
    <section role="status" aria-busy="true" aria-label={`Loading ${label}`} className="py-7">
      <div className="mx-auto max-w-[1440px] px-[clamp(16px,3vw,44px)]">
        <Skeleton className="mb-4 h-6 w-48" />
        <div
          className={cn(
            "grid grid-flow-col gap-1.5 overflow-hidden",
            portrait
              ? "auto-cols-[calc(42%+8px)] sm:auto-cols-[minmax(158px,calc((100%-36px)/7.2+8px))]"
              : "auto-cols-[72%] sm:auto-cols-[minmax(200px,calc((100%-24px)/5.2))]",
          )}
        >
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i}>
              <Skeleton className={portrait ? "aspect-2/3" : "aspect-video"} />
              <Skeleton className="mt-3 h-3 w-4/5" />
              <Skeleton className="mt-2 h-3 w-2/5" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/** The home hero: a full-width block with title and button bars at the bottom left. */
export function HeroSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading featured"
      className="relative h-[clamp(480px,calc(100svh-113px),600px)] overflow-hidden bg-secondary/40"
    >
      <div className="absolute inset-x-0 bottom-0 mx-auto grid max-w-[1440px] gap-3 px-[clamp(16px,3vw,44px)] pb-10">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-10 w-3/5 max-w-xl" />
        <Skeleton className="h-3 w-2/5 max-w-md" />
        <Skeleton className="mt-2 h-11 w-36" />
      </div>
    </div>
  );
}

/** A details page header: the cinematic block with title, facts, description and the Watch button. */
export function DetailsSkeleton({ className }: Readonly<{ className?: string }>) {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading"
      className={cn(
        "mx-auto grid max-w-[1440px] content-center gap-4 px-[clamp(16px,3vw,44px)]",
        className,
      )}
    >
      <Skeleton className="h-4 w-24" />
      <Skeleton className="h-12 w-3/5 max-w-2xl" />
      <Skeleton className="h-3 w-48" />
      <Skeleton className="h-3 w-full max-w-xl" />
      <Skeleton className="h-3 w-4/5 max-w-lg" />
      <Skeleton className="mt-2 h-11 w-40" />
    </div>
  );
}

/** For the player: nothing to preview, so a centred spinner on black. */
export function Spinner({ label }: Readonly<{ label: string }>) {
  return (
    <div role="status" aria-label={label} className="grid size-full place-items-center bg-black">
      <span
        aria-hidden="true"
        className="size-10 rounded-full border-[3px] border-white/20 border-t-white motion-safe:animate-spin"
      />
      <span className="sr-only">{label}</span>
    </div>
  );
}
