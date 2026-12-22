"use client";

import { useFavouritesStore, useHydrated, useNotificationsStore } from "@tringplay/hooks";
import { cn } from "@tringplay/utilities";
import { Bell, BellRing, Check, Heart, Share2 } from "lucide-react";
import { useState } from "react";

import type { ContentDetail } from "@tringplay/types";

import { DETAIL_BUTTON } from "./detail-styles";

/**
 * Secondary actions: Favourite, Share, and Remind me for upcoming live events. Share uses the
 * device's share sheet, or copies the page link; reminders and favourites are saved in this browser.
 * Playing is not here: the `watch` block links to the player page.
 */
export function DetailActions({ content }: Readonly<{ content: ContentDetail }>) {
  // Reminders are saved in this browser (the notifications feature lists them).
  const hydrated = useHydrated(useNotificationsStore);
  const reminderKey = `${content.kind}/${content.slug}`;
  const reminded = useNotificationsStore((s) => hydrated && s.reminders.includes(reminderKey));
  const toggleReminder = useNotificationsStore((s) => s.toggleReminder);
  // Favourites are saved in this browser too.
  const favHydrated = useHydrated(useFavouritesStore);
  const favourite = useFavouritesStore((s) => favHydrated && s.favourites.includes(reminderKey));
  const toggleFavourite = useFavouritesStore((s) => s.toggleFavourite);
  const upcoming = content.kind === "live" && content.status === "upcoming";
  const [copied, setCopied] = useState(false);

  const share = async () => {
    const url = window.location.href;
    try {
      if (typeof navigator.share === "function") {
        await navigator.share({ title: content.title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      // Dismissing the share sheet is not an error.
      if (!(error instanceof DOMException && error.name === "AbortError")) {
        console.warn("Could not share this page", error);
      }
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      {upcoming && (
        <button
          type="button"
          aria-pressed={reminded}
          onClick={() => toggleReminder(reminderKey)}
          className={cn(
            DETAIL_BUTTON,
            reminded
              ? "border border-primary text-primary"
              : "bg-primary text-primary-foreground hover:bg-primary/85",
          )}
        >
          {reminded ? <BellRing className="size-4" /> : <Bell className="size-4" />}
          {reminded ? "Reminder set" : "Remind me"}
        </button>
      )}
      <button
        type="button"
        aria-pressed={favourite}
        onClick={() => toggleFavourite(reminderKey)}
        className={cn(
          DETAIL_BUTTON,
          "border",
          favourite
            ? "border-transparent bg-primary/15 text-primary hover:bg-primary/25"
            : "border-foreground/15 bg-foreground/5 hover:bg-foreground/10",
        )}
      >
        <Heart className={cn("size-4", favourite && "fill-current")} />
        {favourite ? "Favourited" : "Favourite"}
      </button>
      <button
        type="button"
        onClick={share}
        className={cn(
          DETAIL_BUTTON,
          "border border-foreground/15 bg-foreground/5 hover:bg-foreground/10",
        )}
      >
        {copied ? <Check className="size-4" /> : <Share2 className="size-4" />}
        {copied ? "Link copied" : "Share"}
      </button>
    </div>
  );
}
