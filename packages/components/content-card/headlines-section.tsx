import { contentHref } from "@tringplay/helpers";
import Image from "next/image";
import Link from "next/link";

import { Badge, LockBadge } from "@tringplay/components/common";
import type { SectionOf } from "@tringplay/schemas";

/** A rail item; `href` overrides the title-based details link (titles that come from a provider). */
type Item = SectionOf<"rail">["items"][number] & { href?: string };

/** Badge, category and age in one line. Same facts as `Meta`, without its card spacing. */
function Facts({ item }: Readonly<{ item: Item }>) {
  return (
    <span className="flex flex-wrap items-center gap-2 text-[10px] font-bold tracking-wider uppercase">
      <Badge kind={item.badge} />
      <span className="text-primary">{item.category}</span>
      <span className="font-medium tracking-normal text-muted-foreground normal-case">
        {item.time}
      </span>
    </span>
  );
}

function Lead({ item }: Readonly<{ item: Item }>) {
  return (
    <Link
      href={item.href ?? contentHref("video", item.title)}
      className="group relative isolate flex min-h-[320px] flex-col justify-end overflow-hidden rounded-2xl border border-border bg-card p-5 sm:min-h-[400px] sm:p-6"
    >
      {item.image && (
        <>
          <Image
            src={item.image}
            alt=""
            fill
            priority
            sizes="(min-width: 1024px) 60vw, 100vw"
            className="-z-10 object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03] motion-reduce:transition-none"
          />
          <span className="absolute inset-0 -z-10 bg-linear-to-t from-background/95 via-background/50 to-transparent" />
        </>
      )}
      {item.locked && <LockBadge />}
      <Facts item={item} />
      <span className="mt-3 block max-w-3xl text-2xl leading-tight font-extrabold tracking-tight sm:text-4xl">
        {item.title}
      </span>
      {item.description && (
        <span className="mt-3 line-clamp-2 block max-w-3xl text-sm text-foreground/75">
          {item.description}
        </span>
      )}
    </Link>
  );
}

function Row({ item }: Readonly<{ item: Item }>) {
  return (
    <Link
      href={item.href ?? contentHref("video", item.title)}
      className="group flex items-center gap-4 border-b border-border py-3 first:pt-0 last:border-b-0"
    >
      <span className="relative aspect-video w-28 shrink-0 overflow-hidden rounded-md bg-secondary sm:w-32">
        {item.image && (
          <Image
            src={item.image}
            alt=""
            fill
            sizes="128px"
            className="object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none"
          />
        )}
        {item.locked && <LockBadge />}
      </span>
      <span className="grid min-w-0 gap-1.5">
        <Facts item={item} />
        <span className="line-clamp-2 text-sm leading-snug font-semibold group-hover:underline">
          {item.title}
        </span>
      </span>
    </Link>
  );
}

/** `display: "headlines"` on a rail: the first item as a large lead story beside a list of the next four. */
export function HeadlinesSection({
  section,
}: Readonly<{ section: { title: string; subtitle?: string; items: Item[] } }>) {
  const [lead, ...rest] = section.items;
  if (!lead) return null;
  return (
    <section className="py-8">
      <div className="mx-auto max-w-[1440px] px-[clamp(16px,3vw,44px)]">
        <div className="mb-5">
          <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{section.title}</h2>
          {section.subtitle && (
            <p className="mt-1 text-xs text-muted-foreground">{section.subtitle}</p>
          )}
        </div>
        <div className="grid gap-6 lg:grid-cols-[1.35fr_1fr] lg:items-stretch">
          <Lead item={lead} />
          <div className="flex flex-col justify-between">
            {rest.slice(0, 4).map((item) => (
              <Row key={item.title} item={item} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
