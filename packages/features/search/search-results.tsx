"use client";

import { LockBadge } from "@tringplay/components/common";
import { ContentCard } from "@tringplay/components/content-card";
import { detailsHref } from "@tringplay/helpers";
import { cn } from "@tringplay/utilities";
import { Search } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState } from "react";

import type { ContentSummary } from "@tringplay/types";

import type { FormEvent } from "react";

const KIND_FILTERS = [
  { value: "all", label: "All" },
  { value: "video", label: "Videos" },
  { value: "live", label: "Live" },
  { value: "podcast", label: "Podcasts" },
] as const;
type KindFilter = (typeof KIND_FILTERS)[number]["value"];

/** Every word the viewer typed has to appear somewhere in the item's text. */
function matches(item: ContentSummary, words: string[]): boolean {
  const text = item.text ?? item.title.toLowerCase();
  return words.every((w) => text.includes(w));
}

function Results({ items }: Readonly<{ items: ContentSummary[] }>) {
  const router = useRouter();
  const query = useSearchParams().get("q") ?? "";
  const [draft, setDraft] = useState(query);
  const [kind, setKind] = useState<KindFilter>("all");

  const words = useMemo(() => query.toLowerCase().split(/\s+/).filter(Boolean), [query]);
  const results = useMemo(
    () =>
      words.length === 0
        ? []
        : items.filter((item) => (kind === "all" || item.kind === kind) && matches(item, words)),
    [items, words, kind],
  );

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const q = draft.trim();
    router.replace(q ? `/search?q=${encodeURIComponent(q)}` : "/search");
  };

  return (
    <div className="mx-auto max-w-[1440px] px-[clamp(16px,3vw,44px)] py-8 pb-16">
      <h1 className="text-[clamp(24px,3vw,32px)] font-extrabold tracking-tight">Search</h1>
      <form
        role="search"
        onSubmit={onSubmit}
        className="mt-4 flex max-w-xl items-center gap-2 rounded-full border border-border bg-card px-4 py-2.5"
      >
        <Search className="size-4 shrink-0 text-muted-foreground" />
        <input
          type="search"
          autoFocus={!query}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Search titles, shows, channels"
          aria-label="Search"
          className="w-full border-0 bg-transparent text-sm outline-0"
        />
      </form>

      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Filter by type">
        {KIND_FILTERS.map((f) => (
          <button
            key={f.value}
            type="button"
            aria-pressed={kind === f.value}
            onClick={() => setKind(f.value)}
            className={cn(
              "tp-btn cursor-pointer rounded-full px-3.5 py-1.5 text-[13px] font-semibold transition-colors",
              kind === f.value
                ? "bg-foreground text-background"
                : "bg-foreground/10 hover:bg-foreground/20",
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="mt-6" aria-live="polite">
        {words.length === 0 ? (
          <p className="text-sm text-muted-foreground">Type a title, show or channel to search.</p>
        ) : results.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No results for &ldquo;{query}&rdquo;. Try a different word.
          </p>
        ) : (
          <>
            <p className="mb-4 text-sm text-muted-foreground">
              {results.length} {results.length === 1 ? "result" : "results"} for &ldquo;{query}
              &rdquo;
            </p>
            <div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {results.map((item) => (
                <ContentCard
                  key={`${item.kind}/${item.slug}`}
                  href={detailsHref(item.kind, item.slug)}
                  image={item.image}
                  preview={item.preview}
                  sizes="(min-width: 1024px) 20vw, 50vw"
                  title={item.title}
                  meta={
                    item.subtitle && (
                      <div className="mt-0.5 line-clamp-1 text-[11px] text-muted-foreground">
                        {item.subtitle}
                      </div>
                    )
                  }
                  overlay={item.locked && <LockBadge />}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

/** The /search page body. Pass `toContentSummaries(catalog, { text: true })`; matching runs in the browser. */
export function SearchResults({ items }: Readonly<{ items: ContentSummary[] }>) {
  return (
    <Suspense fallback={<div className="min-h-[60vh]" aria-hidden="true" />}>
      <Results items={items} />
    </Suspense>
  );
}
