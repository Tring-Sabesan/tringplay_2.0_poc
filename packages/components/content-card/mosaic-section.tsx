import { contentHref } from "@tringplay/helpers";
import { cn } from "@tringplay/utilities";
import Image from "next/image";
import Link from "next/link";

import { LockBadge } from "@tringplay/components/common";
import type { SectionOf } from "@tringplay/schemas";

import { DisplayHeading } from "./display-heading";

type Item = SectionOf<"rail">["items"][number];

/** Tile colours for items without artwork. Tokens only, so every theme gets its own tints. */
const TINTS = ["bg-primary/15", "bg-secondary", "bg-sky/20", "bg-coral/20", "bg-sun/20"] as const;

function Tile({
  item,
  index,
  featured,
}: Readonly<{ item: Item; index: number; featured: boolean }>) {
  return (
    <Link
      href={contentHref("video", item.title)}
      className={cn(
        "group relative flex min-h-[150px] flex-col justify-between overflow-hidden rounded-3xl border border-border p-4 transition-colors sm:p-5",
        TINTS[index % TINTS.length],
        featured && "min-h-[280px] p-5 sm:col-span-2 sm:row-span-2 sm:min-h-[380px] sm:p-7",
      )}
    >
      {item.image && (
        <>
          <Image
            src={item.image}
            alt=""
            fill
            sizes={featured ? "(min-width: 640px) 50vw, 100vw" : "(min-width: 640px) 25vw, 100vw"}
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04] motion-reduce:transition-none"
          />
          <span className="absolute inset-0 bg-linear-to-t from-background/90 via-background/30 to-background/10" />
        </>
      )}
      {item.locked && <LockBadge />}
      {featured ? (
        <span />
      ) : (
        <span className="relative text-[10px] font-semibold tracking-[0.18em] text-foreground/70 uppercase">
          {item.category}
        </span>
      )}
      <span className="relative">
        {featured && item.label && (
          <span className="mb-2 block text-[10px] font-bold tracking-[0.2em] text-primary uppercase">
            {item.label}
          </span>
        )}
        <span
          className={cn(
            "block leading-tight font-extrabold tracking-tight",
            featured ? "text-3xl sm:text-5xl" : "text-lg sm:text-xl",
          )}
        >
          {item.title}
        </span>
        {featured && (
          <span className="mt-2 block text-xs text-foreground/70">
            {[item.category, item.duration].filter(Boolean).join(" · ")}
          </span>
        )}
      </span>
    </Link>
  );
}

/** `display: "mosaic"` on a rail: the first item as a big tile beside up to four small ones. */
export function MosaicSection({ section }: Readonly<{ section: SectionOf<"rail"> }>) {
  const [feature, ...rest] = section.items;
  if (!feature) return null;
  return (
    <section className="py-8">
      <div className="mx-auto max-w-[1440px] px-[clamp(16px,3vw,44px)]">
        <DisplayHeading title={section.title} subtitle={section.subtitle} />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-4 sm:grid-rows-2">
          <Tile item={feature} index={0} featured />
          {rest.slice(0, 4).map((item, k) => (
            <Tile key={item.title} item={item} index={k + 1} featured={false} />
          ))}
        </div>
      </div>
    </section>
  );
}
