"use client";

import { cn } from "@tringplay/utilities";
import { createContext, useContext, useEffect, useRef, useState } from "react";

import {
  MESSAGE_HEIGHT,
  MESSAGE_SETTINGS,
  PRESET_WIDTH,
  type PreviewSpec,
  type ShowcaseSettings,
  type WidthPreset,
} from "./types";

/** Where a preview lives. The web app serves it at /design-showcase/preview/<kind>/<variant>; a host that embeds the showcase (TringPlay Studio) provides its own. */
export type PreviewUrl = (spec: PreviewSpec, query: string) => string;

export const PreviewUrlContext = createContext<PreviewUrl>(
  (spec, query) => `/design-showcase/preview/${spec.kind}/${spec.variant}?${query}`,
);

function queryOf(s: ShowcaseSettings): string {
  return new URLSearchParams({ theme: s.theme, font: s.font, radius: s.radius }).toString();
}

/**
 * One live preview: an iframe of the real component. The iframe has its own viewport, so media
 * queries behave exactly as on a device. It renders at a virtual width and is scaled down to fit
 * its cell, which keeps a desktop layout readable in a small tile. Loads when scrolled near.
 */
export function PreviewFrame({
  spec,
  settings,
  preset,
  fill = false,
}: Readonly<{
  spec: PreviewSpec;
  settings: ShowcaseSettings;
  preset: WidthPreset;
  /** Fill the parent's height (expanded and compare views) instead of using the preview's own. */
  fill?: boolean;
}>) {
  const cell = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const [box, setBox] = useState({ w: 0, h: 0 });
  const [near, setNear] = useState(false);
  const [autoHeight, setAutoHeight] = useState(spec.height);
  // The address is fixed when the frame first loads; later changes arrive as messages, with no reload.
  const previewUrl = useContext(PreviewUrlContext);
  const [src] = useState(() => previewUrl(spec, queryOf(settings)));
  const latest = useRef(settings);
  useEffect(() => {
    latest.current = settings;
  }, [settings]);

  useEffect(() => {
    const el = cell.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      if (entry) setBox({ w: entry.contentRect.width, h: entry.contentRect.height });
    });
    ro.observe(el);
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: "800px 0px" },
    );
    io.observe(el);
    return () => {
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  const send = () =>
    frame.current?.contentWindow?.postMessage(
      { type: MESSAGE_SETTINGS, settings: latest.current },
      window.location.origin,
    );

  useEffect(send, [settings]);

  useEffect(() => {
    if (!spec.auto) return;
    const onMessage = (e: MessageEvent) => {
      if (e.source !== frame.current?.contentWindow) return;
      const data = e.data as { type?: string; height?: number } | null;
      if (data?.type === MESSAGE_HEIGHT && typeof data.height === "number" && data.height > 0) {
        setAutoHeight(Math.ceil(data.height));
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [spec.auto]);

  const available = box.w || spec.width;
  const virtualW = preset === "fluid" ? Math.max(spec.width, available) : PRESET_WIDTH[preset];
  const scale = Math.min(1, available / virtualW);
  const virtualH = fill ? Math.max(240, box.h / scale) : spec.auto ? autoHeight : spec.height;

  return (
    <div ref={cell} className={cn("w-full", fill && "h-full")}>
      <div
        className="mx-auto overflow-hidden bg-black"
        style={{ width: virtualW * scale, height: fill ? "100%" : virtualH * scale }}
      >
        {near ? (
          <iframe
            ref={frame}
            src={src}
            title={spec.title}
            onLoad={send}
            className="block origin-top-left border-0"
            style={{ width: virtualW, height: virtualH, transform: `scale(${scale})` }}
          />
        ) : (
          <div
            role="status"
            aria-label="Loading preview"
            className="grid size-full place-items-center bg-zinc-900"
          >
            <div className="size-6 animate-spin rounded-full border-2 border-zinc-700 border-t-zinc-200" />
          </div>
        )}
      </div>
    </div>
  );
}
