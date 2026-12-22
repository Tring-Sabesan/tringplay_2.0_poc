"use client";

import { PLACEHOLDER_IMAGE } from "@tringplay/constants";
import { cn } from "@tringplay/utilities";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useSyncExternalStore } from "react";

import type { Epg, EpgProgram } from "@tringplay/types";

const PX_PER_MIN = 4;
const DAY_MIN = 24 * 60;
const ROW_H = 84;
const LABEL_W = 148;
const HEADER_H = 40;

/** Ticks every 30s. `null` on the server, so the "now" marker never causes a hydration mismatch. */
const subscribe = (onTick: () => void) => {
  const timer = setInterval(onTick, 30_000);
  return () => clearInterval(timer);
};
const getTick = () => Math.floor(Date.now() / 30_000);

function clock(min: number): string {
  const h24 = Math.floor(min / 60) % 24;
  const m = min % 60;
  const h = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h}${m ? `:${String(m).padStart(2, "0")}` : ""} ${h24 < 12 ? "AM" : "PM"}`;
}

function Block({ program, nowMin }: Readonly<{ program: EpgProgram; nowMin: number | null }>) {
  const live = nowMin !== null && nowMin >= program.startMin && nowMin < program.endMin;
  const past = nowMin !== null && nowMin >= program.endMin;
  /** Thumbnail size by block width: full (70+ min), compact (40+ min), none below that. */
  const px = (program.endMin - program.startMin) * PX_PER_MIN;
  const thumb = px >= 280 ? "full" : px >= 160 ? "compact" : null;
  const className = cn(
    "absolute top-1 bottom-1 block overflow-clip rounded-md px-3 py-2 text-left transition-colors",
    live ? "bg-primary/25 ring-1 ring-primary/60" : "bg-secondary/70 hover:bg-secondary",
    past && "opacity-55",
  );
  const style = {
    left: program.startMin * PX_PER_MIN + 1,
    width: (program.endMin - program.startMin) * PX_PER_MIN - 2,
  };
  // The text sticks to the visible left edge, so a show that began off-screen still shows its title.
  const body = (
    <span className="sticky left-3 flex w-fit max-w-full items-center gap-3">
      {thumb && (
        <span
          className={cn(
            "relative block h-[58px] shrink-0 overflow-hidden rounded-sm bg-card",
            thumb === "full" ? "w-[104px]" : "w-[42px]",
          )}
        >
          <Image
            src={program.image ?? PLACEHOLDER_IMAGE}
            alt=""
            fill
            sizes={thumb === "full" ? "104px" : "42px"}
            className="object-cover"
          />
        </span>
      )}
      <span className="min-w-0">
        <span className="flex items-center gap-1.5">
          {live && (
            <span className="rounded-sm bg-primary px-1 py-px text-[9px] font-extrabold tracking-wider text-primary-foreground uppercase">
              Live
            </span>
          )}
          <span className="line-clamp-1 text-[13px] font-semibold">{program.title}</span>
        </span>
        <span className="mt-0.5 line-clamp-1 block text-[11px] text-muted-foreground">
          {clock(program.startMin)} – {clock(program.endMin % DAY_MIN)}
          {program.category ? ` · ${program.category}` : ""}
        </span>
      </span>
    </span>
  );
  return program.href ? (
    <Link href={program.href} transitionTypes={["nav-forward"]} className={className} style={style}>
      {body}
    </Link>
  ) : (
    <div className={className} style={style}>
      {body}
    </div>
  );
}

/**
 * TV guide: channel names on the left, a 24-hour timeline that scrolls sideways, a marker for the
 * current time (viewer's local clock) and the program on air highlighted.
 */
export function EpgGrid({
  epg,
  embedded = false,
  focusCode,
}: Readonly<{
  epg: Epg;
  /** Inside another page (e.g. details): a section heading instead of the page title. */
  embedded?: boolean;
  /** Channel code to list first, e.g. the channel of the live item being viewed. */
  focusCode?: string;
}>) {
  const channels = focusCode
    ? [...epg.channels].sort((a, b) => Number(b.code === focusCode) - Number(a.code === focusCode))
    : epg.channels;
  const tick = useSyncExternalStore(subscribe, getTick, () => null);
  const now = tick === null ? null : new Date();
  const nowMin = now ? now.getHours() * 60 + now.getMinutes() : null;
  const scroller = useRef<HTMLDivElement>(null);
  const hasNow = nowMin !== null;

  const jumpToNow = (behavior: ScrollBehavior) => {
    const el = scroller.current;
    if (!el || nowMin === null) return;
    el.scrollTo({ left: Math.max(0, nowMin * PX_PER_MIN - 220), behavior });
  };
  useEffect(() => {
    // Open the guide at the current time, once the clock is known.
    if (hasNow) jumpToNow("auto");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasNow]);

  const slots = Array.from({ length: DAY_MIN / 30 }, (_, k) => k * 30);
  return (
    <div
      className={cn("mx-auto max-w-[1440px] px-[clamp(16px,3vw,44px)]", embedded ? "py-7" : "py-8")}
    >
      <div className="flex items-end justify-between gap-4">
        <div>
          {embedded ? (
            <h2 className="text-[19px] font-extrabold tracking-tight">{epg.title}</h2>
          ) : (
            <h1 className="text-2xl font-extrabold tracking-tight">{epg.title}</h1>
          )}
          {epg.subtitle && <p className="mt-1 text-sm text-muted-foreground">{epg.subtitle}</p>}
        </div>
        <button
          type="button"
          onClick={() => jumpToNow("smooth")}
          disabled={!hasNow}
          className="tp-btn cursor-pointer rounded-full bg-foreground/10 px-4 py-1.5 text-[13px] font-semibold transition-colors hover:bg-foreground/20 disabled:opacity-50"
        >
          Now
        </button>
      </div>

      <div className="mt-6 flex">
        <div className="shrink-0" style={{ width: LABEL_W }}>
          <div style={{ height: HEADER_H }} />
          {channels.map((c) => (
            <div key={c.code} className="flex items-center gap-2.5 pr-3" style={{ height: ROW_H }}>
              <span className="grid size-9 shrink-0 place-items-center rounded-md bg-secondary text-[11px] font-extrabold">
                {c.code}
              </span>
              <span className="line-clamp-2 text-[13px] leading-tight font-semibold">{c.name}</span>
            </div>
          ))}
        </div>

        <div ref={scroller} className="min-w-0 flex-1 overflow-x-auto pb-2">
          <div className="relative" style={{ width: DAY_MIN * PX_PER_MIN }}>
            <div className="relative" style={{ height: HEADER_H }}>
              {slots.map((m) => (
                <span
                  key={m}
                  className="absolute top-0 flex h-full items-center border-l border-border pl-2 text-[11px] font-semibold text-muted-foreground"
                  style={{ left: m * PX_PER_MIN }}
                >
                  {clock(m)}
                </span>
              ))}
            </div>
            {channels.map((c) => (
              <div key={c.code} className="relative" style={{ height: ROW_H }}>
                {c.programs.map((p) => (
                  <Block key={`${p.startMin}-${p.title}`} program={p} nowMin={nowMin} />
                ))}
              </div>
            ))}
            {nowMin !== null && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-0 bottom-0 z-10 w-px bg-primary"
                style={{ left: nowMin * PX_PER_MIN }}
              >
                <span className="absolute -top-0 -left-1 size-2 rounded-full bg-primary" />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
