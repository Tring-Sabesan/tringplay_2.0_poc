"use client";

import { useLayoutEffect } from "react";

import { MESSAGE_HEIGHT, MESSAGE_SETTINGS, type ShowcaseSettings } from "./types";

type Props = {
  /** `data-ui-*` attributes written on <html> so the real CSS variants match. */
  attrs: Record<string, string>;
  /** The CSS the production theme builder emits for each client. */
  themes: { id: string; css: string }[];
  defaultTheme: string;
  /** A preview that owns its theme (theme and client previews). */
  lockedTheme?: string;
  /** Report the content height to the parent so the iframe can fit it. */
  autoHeight: boolean;
};

const font = (key: string) => `var(--font-${key}),system-ui,sans-serif`;

function fromQuery(defaultTheme: string): ShowcaseSettings {
  const q = new URLSearchParams(window.location.search);
  return {
    theme: q.get("theme") ?? defaultTheme,
    font: (q.get("font") as ShowcaseSettings["font"] | null) ?? "theme",
    radius: q.get("radius") ?? "theme",
  };
}

/**
 * Turns the normal app shell into a variant preview. It sets the keyword attributes on <html>, swaps
 * in a client's theme CSS, lets the parent change theme/font/radius live, keeps links from leaving
 * the page and reports the content height. It runs after hydration; the page stays hidden until then.
 */
export function PreviewBoot({
  attrs,
  themes,
  defaultTheme,
  lockedTheme,
  autoHeight,
}: Readonly<Props>) {
  useLayoutEffect(() => {
    const root = document.documentElement;
    for (const [key, value] of Object.entries(attrs)) root.setAttribute(key, value);

    let style = document.getElementById("showcase-theme") as HTMLStyleElement | null;
    if (!style) {
      style = document.createElement("style");
      style.id = "showcase-theme";
      document.head.appendChild(style);
    }
    const themeStyle = style;

    const apply = (s: ShowcaseSettings) => {
      const id = lockedTheme ?? s.theme;
      themeStyle.textContent = themes.find((t) => t.id === id)?.css ?? "";
      const overrides = lockedTheme === undefined;
      if (overrides && s.font !== "theme") {
        root.style.setProperty("--font-family-sans", font(s.font));
        root.style.setProperty("--font-family-heading", font(s.font));
      } else {
        root.style.removeProperty("--font-family-sans");
        root.style.removeProperty("--font-family-heading");
      }
      if (overrides && s.radius !== "theme") root.style.setProperty("--radius", s.radius);
      else root.style.removeProperty("--radius");
    };

    apply(fromQuery(defaultTheme));

    const onMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin) return;
      const data = e.data as { type?: string; settings?: ShowcaseSettings } | null;
      if (data?.type === MESSAGE_SETTINGS && data.settings) apply(data.settings);
    };
    // Previews are for looking, not navigating: swallow link clicks before React sees them.
    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element | null)?.closest?.("a");
      if (link) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    window.addEventListener("message", onMessage);
    document.addEventListener("click", onClick, true);

    let observer: ResizeObserver | undefined;
    const content = document.getElementById("showcase-root");
    if (autoHeight && content) {
      const report = () =>
        window.parent.postMessage(
          { type: MESSAGE_HEIGHT, height: content.getBoundingClientRect().height },
          window.location.origin,
        );
      observer = new ResizeObserver(report);
      observer.observe(content);
      report();
    }

    root.setAttribute("data-showcase-ready", "");
    return () => {
      window.removeEventListener("message", onMessage);
      document.removeEventListener("click", onClick, true);
      observer?.disconnect();
    };
  }, [attrs, themes, defaultTheme, lockedTheme, autoHeight]);

  return null;
}
