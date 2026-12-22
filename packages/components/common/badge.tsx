import { cn } from "@tringplay/utilities";

const KINDS = {
  breaking: { label: "Breaking", className: "bg-destructive text-destructive-foreground" },
  live: { label: "Live", className: "bg-destructive text-destructive-foreground" },
  developing: { label: "Developing", className: "bg-warning text-warning-foreground" },
  event: { label: "Live event", className: "bg-foreground/15 text-foreground backdrop-blur-sm" },
} as const;

export type BadgeKind = keyof typeof KINDS;

export function Badge({ kind }: Readonly<{ kind?: BadgeKind }>) {
  if (!kind) return null;
  const { label, className } = KINDS[kind];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-sm px-[7px] py-[3px] text-[9px] leading-tight font-extrabold tracking-wider uppercase",
        className,
      )}
    >
      {kind !== "event" && <span className="size-[5px] rounded-full bg-current" />}
      {label}
    </span>
  );
}
