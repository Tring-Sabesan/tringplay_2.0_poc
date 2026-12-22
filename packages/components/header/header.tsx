"use client";

import { cn } from "@tringplay/utilities";
import { Bell, Play, Search, Settings } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

import type { NavItem } from "@tringplay/schemas";

import { FavouritesMenu, type FavouriteItem } from "./favourites-menu";

import type { ReactNode } from "react";

type HeaderProps = {
  brandName: string;
  /** Logo image. Replaces the default mark and name. */
  logo?: string;
  nav: NavItem[];
  userInitials: string;
  /** Replaces the avatar when the client has authentication (sign in button or signed-in user). */
  accountSlot?: ReactNode;
  /** Replaces the static search field when the client has the search feature. */
  searchSlot?: ReactNode;
  /** Replaces the static bell when the client has the notifications feature. */
  notificationsSlot?: ReactNode;
  /** Purchases icon, shown before Settings when the client has the purchases feature. */
  purchasesSlot?: ReactNode;
  /** Titles the favourites heart can list (it shows only the ones the viewer saved). Without it there is no heart. */
  favourites?: FavouriteItem[];
};

export function Header({
  brandName,
  logo,
  nav,
  userInitials,
  accountSlot,
  searchSlot,
  notificationsSlot,
  purchasesSlot,
  favourites,
}: Readonly<HeaderProps>) {
  const pathname = usePathname();
  return (
    <header
      // A view-transition-name makes the header a "backdrop root": backdrop-filter inside it only
      // sees the header's own contents, so the floating bar (which blurs the page behind it) drops it.
      className="sticky top-0 z-20 border-b border-border bg-background/85 backdrop-blur-md [view-transition-name:site-header] header-tabs:border-transparent header-tabs:bg-background/95 header-pills:border-transparent header-pills:bg-linear-to-b header-pills:from-background header-pills:to-background/70 header-bold:border-border header-bold:bg-background header-bold:backdrop-blur-none header-floating:border-transparent header-floating:bg-transparent header-floating:px-[clamp(12px,3vw,44px)] header-floating:pt-3 header-floating:backdrop-blur-none header-floating:[view-transition-name:none]"
    >
      <div className="mx-auto flex h-14 max-w-[1440px] items-center gap-8 px-[clamp(16px,3vw,44px)] header-tabs:gap-5 xl:header-tabs:gap-8 header-bold:h-16 max-xl:header-bold:gap-4 header-floating:max-w-[1180px] header-floating:gap-4 header-floating:rounded-full header-floating:border header-floating:border-border header-floating:bg-card/40 header-floating:px-5 header-floating:backdrop-blur-xl header-floating:backdrop-saturate-150 max-sm:header-floating:gap-2 max-sm:header-floating:px-3">
        <Link
          href="/home"
          aria-label={logo ? brandName : undefined}
          className="inline-flex shrink-0 items-center gap-2 text-[17px] font-extrabold tracking-tight"
        >
          {logo ? (
            <Image src={logo} alt="" width={164} height={40} priority className="h-8 w-auto" />
          ) : (
            <>
              <span className="grid size-[22px] place-items-center rounded-[5px] bg-primary text-primary-foreground">
                <Play className="size-3.5 fill-current" />
              </span>
              {brandName}
            </>
          )}
        </Link>
        <nav
          aria-label="Primary"
          className="flex gap-[22px] max-lg:hidden header-tabs:gap-4 xl:header-tabs:gap-[22px] header-pills:gap-1 header-bold:ml-2 header-bold:gap-7 header-bold:border-l header-bold:border-border header-bold:pl-8 max-xl:header-bold:gap-4 max-xl:header-bold:pl-4 header-floating:mx-auto header-floating:gap-1"
        >
          {nav.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.id}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "border-b-2 border-transparent py-[18px] text-[13px] font-medium text-muted-foreground hover:text-foreground header-tabs:border-b-[3px] header-tabs:text-[13px] header-tabs:font-bold header-tabs:whitespace-nowrap xl:header-tabs:text-sm header-pills:rounded-full header-pills:border-transparent header-pills:px-3.5 header-pills:py-1.5 header-pills:text-sm header-pills:font-semibold header-pills:whitespace-nowrap header-bold:py-[23px] header-bold:text-xs header-bold:font-extrabold header-bold:tracking-[0.12em] header-bold:whitespace-nowrap header-bold:uppercase max-xl:header-bold:text-[11px] max-xl:header-bold:tracking-wider header-floating:rounded-full header-floating:border-transparent header-floating:px-3.5 header-floating:py-1.5 header-floating:text-sm header-floating:font-semibold header-floating:whitespace-nowrap",
                  active &&
                    "border-foreground text-foreground header-tabs:border-primary header-pills:bg-foreground/15 header-bold:border-primary header-bold:text-primary header-floating:bg-foreground/15 header-floating:text-foreground",
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="ml-auto flex shrink-0 items-center gap-3 max-sm:header-floating:gap-1.5 max-sm:header-floating:[&>*:not(:last-child):not([aria-label=Search])]:hidden">
          {searchSlot ?? (
            <label className="flex w-[230px] items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 text-muted-foreground max-sm:hidden header-tabs:rounded-md header-tabs:border-transparent header-tabs:bg-secondary lg:max-xl:header-tabs:w-36 header-pills:border-transparent header-pills:bg-secondary header-bold:w-48 header-bold:border-transparent header-bold:bg-secondary max-xl:header-bold:w-28">
              <Search className="size-3.5" />
              <input
                type="search"
                placeholder="Search stories, topics, channels"
                aria-label="Search"
                className="w-full border-0 bg-transparent text-xs text-foreground outline-0"
              />
            </label>
          )}
          {favourites && <FavouritesMenu items={favourites} />}
          {notificationsSlot ?? (
            <button
              type="button"
              aria-label="Notifications"
              className="grid cursor-pointer place-items-center p-1.5 text-muted-foreground hover:text-foreground"
            >
              <Bell className="size-4" />
            </button>
          )}
          {purchasesSlot}
          <Link
            href="/settings"
            aria-label="Settings"
            className="grid place-items-center p-1.5 text-muted-foreground hover:text-foreground"
          >
            <Settings className="size-4" />
          </Link>
          {accountSlot ?? (
            <span className="grid size-7 place-items-center rounded-full border border-border bg-secondary text-[11px] font-bold">
              {userInitials}
            </span>
          )}
        </div>
      </div>
    </header>
  );
}
