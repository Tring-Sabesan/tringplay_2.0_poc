import { Lock } from "lucide-react";

/** Corner marker on a thumbnail for a title behind the paywall. Place it inside a `Thumb`. */
export function LockBadge() {
  return (
    <span
      role="img"
      aria-label="Locked"
      className="absolute top-2 right-2 grid size-6 place-items-center rounded-full bg-background/75 backdrop-blur-sm"
    >
      <Lock className="size-3" />
    </span>
  );
}
