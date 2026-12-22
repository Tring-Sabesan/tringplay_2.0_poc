"use client";

import { slugify } from "@tringplay/helpers";
import { useHydrated, useNotificationsStore } from "@tringplay/hooks";
import { cn } from "@tringplay/utilities";
import { Bell } from "lucide-react";

import { Badge } from "@tringplay/components/common";

import { ContentCard } from "./content-card";

type EventCardProps = {
  href?: string;
  image?: string;
  month: string;
  day: string;
  title: string;
  when: string;
};

export function EventCard({ href, image, month, day, title, when }: Readonly<EventCardProps>) {
  // Same saved reminders as the details page and the notifications bell (live content slug = slugified title).
  const hydrated = useHydrated(useNotificationsStore);
  const key = `live/${slugify(title)}`;
  const reminded = useNotificationsStore((s) => hydrated && s.reminders.includes(key));
  const toggleReminder = useNotificationsStore((s) => s.toggleReminder);
  return (
    <ContentCard
      href={href}
      image={image}
      aspect="wide"
      title={title}
      meta={<div className="mt-[3px] text-[10px] text-muted-foreground">{when}</div>}
      overlay={
        <>
          <span className="absolute top-2.5 left-2.5 flex w-[38px] flex-col items-center overflow-hidden rounded-md bg-background/60">
            <span className="w-full bg-primary py-0.5 text-center text-[9px] font-extrabold text-primary-foreground uppercase">
              {month}
            </span>
            <span className="pt-[3px] pb-1 text-lg font-extrabold">{day}</span>
          </span>
          <span className="absolute bottom-2.5 left-2.5">
            <Badge kind="event" />
          </span>
        </>
      }
      footer={
        <button
          type="button"
          aria-pressed={reminded}
          onClick={() => toggleReminder(key)}
          className={cn(
            "tp-btn mt-2 inline-flex cursor-pointer items-center gap-[5px] rounded-md border border-border px-[9px] py-1.5 text-[11px] font-semibold hover:bg-foreground/5",
            reminded && "border-primary text-primary",
          )}
        >
          <Bell className="size-3" />
          {reminded ? "Reminder set" : "Remind me"}
        </button>
      }
    />
  );
}
