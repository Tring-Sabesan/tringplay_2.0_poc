"use client";

import { QueryClientProvider } from "@tanstack/react-query";
import Link from "next/link";

import { getQueryClient } from "./query-client";
import { useCurrentUser } from "./use-current-user";
import { initialsOf } from "./user-initials";

function Account({
  signInHref,
  profileHref,
}: Readonly<{ signInHref: string; profileHref: string }>) {
  const { data, isPending } = useCurrentUser();

  if (isPending) {
    return (
      <span aria-hidden="true" className="h-7 w-[72px] animate-pulse rounded-full bg-secondary" />
    );
  }
  if (!data) {
    return (
      <Link
        href={signInHref}
        className="tp-btn rounded-full bg-primary px-4 py-1.5 text-xs font-bold text-primary-foreground hover:opacity-90"
      >
        Sign in
      </Link>
    );
  }
  return (
    <Link
      href={profileHref}
      aria-label={`Profile: ${data.name ?? data.email}`}
      className="grid size-7 place-items-center rounded-full bg-primary text-[11px] font-bold text-primary-foreground hover:opacity-90"
    >
      {initialsOf(data)}
    </Link>
  );
}

/** Header slot: a Sign in button when signed out, the user's initials (linking to the profile) when signed in. */
export function HeaderAccount({
  signInHref = "/login",
  profileHref = "/profile",
}: Readonly<{
  signInHref?: string;
  profileHref?: string;
}>) {
  return (
    <QueryClientProvider client={getQueryClient()}>
      <Account signInHref={signInHref} profileHref={profileHref} />
    </QueryClientProvider>
  );
}
