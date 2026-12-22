"use client";

import { Popover } from "@tringplay/components/common";
import { detailsHref } from "@tringplay/helpers";
import { useHydrated, useNotificationsStore } from "@tringplay/hooks";
import { Bell, BellRing, Radio } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";

import type { ContentSummary } from "@tringplay/types";

type Notice = { id: string; icon: "live" | "reminder"; text: string; title: string; href: string };

/**
 * Header bell. Lists what is on air now and the upcoming events the viewer set a reminder for,
 * with an unread dot. Everything is derived in the browser from the catalog and this device's
 * reminders: nothing is pushed to the device. Pass only the live and upcoming items.
 */
export function NotificationBell({ items }: Readonly<{ items: ContentSummary[] }>) {
  const hydrated = useHydrated(useNotificationsStore);
  const reminders = useNotificationsStore((s) => s.reminders);
  const read = useNotificationsStore((s) => s.read);

  const notices = useMemo<Notice[]>(() => {
    if (!hydrated) return [];
    return items.flatMap((item): Notice[] => {
      const key = `${item.kind}/${item.slug}`;
      const href = detailsHref(item.kind, item.slug);
      if (item.live === "live") {
        return [{ id: `live:${key}`, icon: "live", text: "Live now", title: item.title, href }];
      }
      if (item.live === "upcoming" && reminders.includes(key)) {
        return [
          {
            id: `reminder:${key}`,
            icon: "reminder",
            text: item.startsAt ? `Reminder · ${item.startsAt}` : "Reminder set",
            title: item.title,
            href,
          },
        ];
      }
      return [];
    });
  }, [hydrated, items, reminders]);

  const unread = notices.filter((n) => !read.includes(n.id));

  return (
    <Popover
      label={unread.length > 0 ? `Notifications, ${unread.length} unread` : "Notifications"}
      triggerClassName="relative p-1.5 text-muted-foreground hover:text-foreground"
      trigger={
        <>
          <Bell className="size-4" />
          {unread.length > 0 && (
            <span
              aria-hidden="true"
              className="absolute top-1 right-1 size-2 rounded-full bg-destructive"
            />
          )}
        </>
      }
    >
      {(close) => (
        <>
          <div className="flex items-center justify-between px-2.5 py-1.5">
            <p className="text-[11px] font-bold tracking-widest text-muted-foreground uppercase">
              Notifications
            </p>
            {unread.length > 0 && (
              <button
                type="button"
                onClick={() => useNotificationsStore.getState().markRead(notices.map((n) => n.id))}
                className="cursor-pointer text-[12px] font-semibold text-primary hover:underline"
              >
                Mark all as read
              </button>
            )}
          </div>
          {notices.length === 0 ? (
            <p className="px-2.5 py-6 text-center text-[13px] text-muted-foreground">
              You&apos;re all caught up. Set a reminder on an upcoming event to see it here.
            </p>
          ) : (
            <ul className="max-h-80 overflow-y-auto">
              {notices.map((n) => (
                <li key={n.id}>
                  <Link
                    href={n.href}
                    onClick={() => {
                      useNotificationsStore.getState().markRead([n.id]);
                      close();
                    }}
                    className="flex items-start gap-3 rounded-lg px-2.5 py-2.5 hover:bg-foreground/10"
                  >
                    <span className="mt-0.5 text-primary">
                      {n.icon === "live" ? (
                        <Radio className="size-4" />
                      ) : (
                        <BellRing className="size-4" />
                      )}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="line-clamp-2 text-[13px] leading-snug font-semibold">
                        {n.title}
                      </span>
                      <span className="mt-0.5 block text-[11px] text-muted-foreground">
                        {n.text}
                      </span>
                    </span>
                    {!read.includes(n.id) && (
                      <span
                        aria-label="Unread"
                        className="mt-1.5 size-2 shrink-0 rounded-full bg-primary"
                      />
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </Popover>
  );
}
