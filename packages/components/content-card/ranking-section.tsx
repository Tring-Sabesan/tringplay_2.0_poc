import Link from "next/link";

import type { SectionOf } from "@tringplay/schemas";
import type { CollectionEntry } from "@tringplay/types";

import { DisplayHeading } from "./display-heading";

/** "+3" up, "-2" down, "new", anything else (or "same") a dash. Nothing when there is no trend. */
function Trend({ value }: Readonly<{ value?: string }>) {
  if (!value) return null;
  const v = value.trim().toLowerCase();
  if (v === "new") return <span className="text-[11px] text-muted-foreground">New</span>;
  const n = /^([+-])\s*(\d+)$/.exec(v);
  if (!n) return <span className="text-muted-foreground">—</span>;
  const up = n[1] === "+";
  return (
    <span className="text-[11px] text-muted-foreground tabular-nums">
      <span aria-hidden="true">{up ? "▲" : "▼"}</span>
      <span className="sr-only">{up ? "Up" : "Down"}</span> {n[2]}
    </span>
  );
}

/** `display: "list"` on a top10: a two-column ranked list with large rank numbers and a trend. */
export function RankingSection({
  section,
  entries,
}: Readonly<{ section: SectionOf<"top10">; entries: CollectionEntry[] }>) {
  return (
    <section className="py-8">
      <div className="mx-auto max-w-[1440px] px-[clamp(16px,3vw,44px)]">
        <DisplayHeading title={section.title} subtitle={section.subtitle} />
        <ol className="grid grid-cols-1 gap-x-12 sm:grid-cols-2">
          {entries.map((e, i) => (
            <li key={`${e.type}/${e.href}`} className="border-t border-border">
              <Link href={e.href} className="group flex items-center gap-4 py-4">
                <span className="w-14 shrink-0 text-4xl leading-none font-black tracking-tighter text-primary tabular-nums">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-bold group-hover:text-primary">
                    {e.title}
                  </span>
                  {e.subtitle && (
                    <span className="block truncate text-xs text-muted-foreground">
                      {e.subtitle}
                    </span>
                  )}
                </span>
                <Trend value={e.trend} />
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
