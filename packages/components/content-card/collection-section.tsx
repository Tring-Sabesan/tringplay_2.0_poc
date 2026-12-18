"use client";

import { COLLECTION_TYPE_LABEL } from "@tringplay/constants";
import { useScrollRail } from "@tringplay/hooks";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";

import type { CollectionEntry } from "@tringplay/types";

import { ContentCard } from "./content-card";

type CollectionSectionProps = {
  title: string;
  description?: string;
  image?: string;
  imagePosition?: string;
  entries: CollectionEntry[];
};

const ARROW =
  "tp-btn grid size-9 cursor-pointer place-items-center rounded-full bg-foreground/10 backdrop-blur-sm transition-colors hover:bg-foreground/20";

/**
 * A collection on the home page: a cinematic banner (image, title, description) and the carousel
 * of its items sitting on the same backdrop, so the two read as one block.
 */
export function CollectionSection({
  title,
  description,
  image,
  imagePosition,
  entries,
}: Readonly<CollectionSectionProps>) {
  const { ref, prev, next } = useScrollRail();
  return (
    <section className="relative isolate my-7 overflow-hidden bg-linear-to-br from-secondary to-card">
      {image && (
        <Image
          src={image}
          alt=""
          fill
          sizes="100vw"
          className="-z-20 object-cover"
          style={{ objectPosition: imagePosition }}
        />
      )}
      {/* Readability: darken the left for text, fade the bottom into the page for the carousel. */}
      <div className="absolute inset-0 -z-10 bg-linear-to-r from-background/90 via-background/50 to-transparent" />
      <div className="absolute inset-0 -z-10 bg-linear-to-t from-background via-background/60 to-transparent" />

      <div className="mx-auto max-w-[1440px] px-[clamp(16px,3vw,44px)] pt-16 pb-8 sm:pt-28">
        <h2 className="text-4xl font-extrabold tracking-tight sm:text-6xl">{title}</h2>
        {description && (
          <p className="mt-3 max-w-[56ch] text-sm leading-relaxed text-foreground/80 sm:text-base">
            {description}
          </p>
        )}

        <div className="mt-8 flex justify-end gap-2">
          <button type="button" onClick={prev} aria-label="Previous" className={ARROW}>
            <ChevronLeft className="size-4" />
          </button>
          <button type="button" onClick={next} aria-label="Next" className={ARROW}>
            <ChevronRight className="size-4" />
          </button>
        </div>
        <div
          ref={ref}
          className="mt-3 grid snap-x snap-mandatory auto-cols-[62%] grid-flow-col gap-3 overflow-x-auto pb-1 [scrollbar-width:none] sm:auto-cols-[minmax(200px,calc((100%-48px)/5.2))] [&::-webkit-scrollbar]:hidden [&>*]:snap-start"
        >
          {entries.map((e) => (
            <ContentCard
              key={`${e.type}/${e.href}`}
              href={e.href}
              image={e.image}
              preview={e.preview}
              title={e.title}
              eyebrow={
                e.subtitle && (
                  <div className="mt-2 text-[10px] font-bold tracking-wider text-muted-foreground uppercase">
                    {e.subtitle}
                  </div>
                )
              }
              overlay={
                <span className="absolute top-2 left-2 rounded-sm bg-background/75 px-1.5 py-0.5 text-[9px] font-extrabold tracking-wider uppercase backdrop-blur-sm">
                  {COLLECTION_TYPE_LABEL[e.type]}
                </span>
              }
            />
          ))}
        </div>
      </div>
    </section>
  );
}
