import { contentHref } from "@tringplay/helpers";
import { Play } from "lucide-react";
import Link from "next/link";

import { LockBadge } from "@tringplay/components/common";
import type { SectionOf } from "@tringplay/schemas";

import { DisplayHeading } from "./display-heading";

/** A decorative waveform. The bar heights come from the title, so a card looks the same every visit. */
function Wave({ seed }: Readonly<{ seed: string }>) {
  let h = 7;
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const bars: number[] = [];
  for (let k = 0; k < 30; k++) {
    h = (h * 1103515245 + 12345) >>> 0;
    bars.push(18 + ((h >>> 8) % 82) * (0.5 + 0.5 * Math.sin((k / 30) * Math.PI)));
  }
  return (
    <span aria-hidden="true" className="my-5 flex h-9 items-center gap-[3px]">
      {bars.map((height, k) => (
        <span
          key={k}
          className="w-[3px] rounded-full bg-muted-foreground/40 transition-colors group-hover:bg-primary/60"
          style={{ height: `${height}%` }}
        />
      ))}
    </span>
  );
}

/** `display: "wave"` on a podcast-square: audio cards with a waveform and a play button. */
export function PodcastWaveSection({
  section,
}: Readonly<{ section: SectionOf<"podcast-square"> }>) {
  return (
    <section className="py-8">
      <div className="mx-auto max-w-[1440px] px-[clamp(16px,3vw,44px)]">
        <DisplayHeading title={section.title} subtitle={section.subtitle} />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {section.items.map((it) => (
            <Link
              key={it.title}
              href={contentHref("podcast", it.title)}
              className="group relative flex flex-col rounded-3xl border border-border bg-card p-5 transition-colors hover:border-primary/50"
            >
              {it.locked && <LockBadge />}
              <span className="text-[10px] font-extrabold tracking-[0.2em] text-primary uppercase">
                {it.category}
              </span>
              <span className="mt-1 text-xl font-bold tracking-tight">{it.title}</span>
              <Wave seed={it.title} />
              <span className="flex items-center justify-between gap-3">
                <span className="text-xs text-muted-foreground">
                  {it.episode.split("·")[0]?.trim()} · {it.duration}
                </span>
                <span className="grid size-10 place-items-center rounded-full bg-foreground text-background transition-transform group-hover:scale-105">
                  <Play className="size-4 fill-current" />
                </span>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
